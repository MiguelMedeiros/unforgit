import { NextRequest, NextResponse } from "next/server";
import { getLocalStore, getConfig } from "@/lib/stores";
import type { Memory, Tombstone, SyncResult, SyncConflict, ConflictResolution, LinkType } from "@/lib/types";
import {
  getRemoteHeaders as remoteHeaders,
  REMOTE_REQUEST_TIMEOUT_MS,
} from "@/lib/remote-headers";

const CONFLICT_RESOLUTIONS: readonly ConflictResolution[] = [
  "local_wins",
  "remote_wins",
  "last_write_wins",
  "manual",
];

function isConflictResolution(value: unknown): value is ConflictResolution {
  return typeof value === "string" && (CONFLICT_RESOLUTIONS as readonly string[]).includes(value);
}

function getRemoteHeaders(): Record<string, string> {
  return remoteHeaders({ "Content-Type": "application/json" });
}

/** Remote call bounded by the shared timeout so a stalled remote cannot hang sync. */
function remoteFetch(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(REMOTE_REQUEST_TIMEOUT_MS) });
}

interface RemoteMemory {
  id: string;
  orgId: string;
  repoId: string;
  scopeType: string;
  memoryType: string;
  visibility: string;
  status: string;
  text: string;
  summary?: string;
  tags: string[];
  sourceRefs?: Record<string, unknown>;
  confidence?: number;
  ttlSeconds?: number;
  supersedesId?: string;
  version: number;
  deletedAt?: string;
  deletedBy?: string;
  createdAt: string;
  updatedAt: string;
}

interface RemoteTombstone {
  id: string;
  memoryId: string;
  orgId: string;
  repoId: string;
  deletedAt: string;
  deletedBy?: string;
  syncedAt?: string;
}

interface RemoteLink {
  id: string;
  sourceId: string;
  targetId: string;
  linkType: string;
  metadata?: Record<string, unknown>;
  createdAt?: string;
}

async function remoteError(res: Response, action: string): Promise<string> {
  const data = await res.json().catch(() => ({}));
  const detail = typeof data?.error === "string" ? `: ${data.error}` : "";
  return `${action} failed (HTTP ${res.status})${detail}`;
}

function parseRemoteMemory(rm: RemoteMemory): Memory {
  return {
    ...rm,
    memoryType: rm.memoryType as Memory["memoryType"],
    visibility: rm.visibility as Memory["visibility"],
    status: rm.status as Memory["status"],
    version: rm.version ?? 1,
    deletedAt: rm.deletedAt ? new Date(rm.deletedAt) : undefined,
    deletedBy: rm.deletedBy,
    createdAt: new Date(rm.createdAt),
    updatedAt: new Date(rm.updatedAt),
  };
}

function parseRemoteTombstone(rt: RemoteTombstone): Tombstone {
  return {
    id: rt.id,
    memoryId: rt.memoryId,
    orgId: rt.orgId,
    repoId: rt.repoId,
    deletedAt: new Date(rt.deletedAt),
    deletedBy: rt.deletedBy,
    syncedAt: rt.syncedAt ? new Date(rt.syncedAt) : undefined,
  };
}

export async function POST(request: NextRequest) {
  const config = getConfig();
  const local = getLocalStore();

  if (!local) {
    return NextResponse.json(
      { error: "Local store not available" },
      { status: 503 }
    );
  }

  if (!config?.remote.url) {
    return NextResponse.json(
      { error: "Remote server URL not configured" },
      { status: 503 }
    );
  }

  const parsedBody: unknown = await request.json().catch(() => ({}));
  const body: Record<string, unknown> =
    parsedBody && typeof parsedBody === "object" && !Array.isArray(parsedBody)
      ? (parsedBody as Record<string, unknown>)
      : {};
  const requestedResolution = body.conflictResolution ?? "last_write_wins";
  if (!isConflictResolution(requestedResolution)) {
    // Unknown values would silently fall through to "remote wins" and overwrite local edits.
    return NextResponse.json(
      {
        error: `Invalid conflictResolution; expected one of: ${CONFLICT_RESOLUTIONS.join(", ")}`,
      },
      { status: 400 }
    );
  }
  const conflictResolution: ConflictResolution = requestedResolution;
  const rawLastSyncAt = body.lastSyncAt;
  const parsedLastSyncAt =
    typeof rawLastSyncAt === "string" || typeof rawLastSyncAt === "number"
      ? new Date(rawLastSyncAt)
      : undefined;
  const lastSyncAt =
    parsedLastSyncAt && !Number.isNaN(parsedLastSyncAt.getTime()) ? parsedLastSyncAt : undefined;

  const result: SyncResult = {
    pushed: 0,
    pulled: 0,
    conflicts: [],
    deletionsPropagated: 0,
    errors: [],
  };

  const { orgId, repoId } = config.remote;
  const scopeQuery = new URLSearchParams({ orgId, repoId }).toString();

  // PHASE 1: Pull tombstones from remote and apply locally
  try {
    const tombstonesRes = await remoteFetch(
      `${config.remote.url}/v1/sync/tombstones?${scopeQuery}`,
      { method: "GET", headers: getRemoteHeaders() }
    );

    if (tombstonesRes.ok) {
      const remoteTombstones: RemoteTombstone[] = await tombstonesRes.json();
      for (const rt of remoteTombstones) {
        const tombstone = parseRemoteTombstone(rt);
        const applied = local.applyTombstone(tombstone);
        if (applied) {
          result.deletionsPropagated++;
        }
      }
    } else {
      result.errors.push({
        id: "tombstones-pull",
        error: await remoteError(tombstonesRes, "Pull tombstones"),
      });
    }
  } catch (err) {
    result.errors.push({
      id: "tombstones-pull",
      error: err instanceof Error ? err.message : "Failed to pull tombstones",
    });
  }

  // PHASE 2: Pull memories from remote (modified since last sync)
  try {
    const pullParams = new URLSearchParams({ orgId, repoId });
    if (lastSyncAt) pullParams.set("since", lastSyncAt.toISOString());
    const pullUrl = `${config.remote.url}/v1/sync/pull?${pullParams.toString()}`;

    const pullRes = await remoteFetch(pullUrl, {
      method: "GET",
      headers: getRemoteHeaders(),
    });

    if (pullRes.ok) {
      const remoteMemories: RemoteMemory[] = await pullRes.json();

      for (const rm of remoteMemories) {
        const memory = parseRemoteMemory(rm);
        const { action, conflict } = local.upsertFromRemote(memory, conflictResolution);

        if (action === "created" || action === "updated") {
          result.pulled++;
        }

        if (conflict) {
          const localMem = local.getById(memory.id);
          if (localMem) {
            const syncConflict: SyncConflict = {
              memoryId: memory.id,
              localVersion: localMem.version ?? 1,
              remoteVersion: memory.version ?? 1,
              localUpdatedAt: localMem.updatedAt,
              remoteUpdatedAt: memory.updatedAt,
              resolution: conflictResolution,
            };
            result.conflicts.push(syncConflict);
          }
        }
      }
    } else {
      result.errors.push({
        id: "memories-pull",
        error: await remoteError(pullRes, "Pull memories"),
      });
    }
  } catch (err) {
    result.errors.push({
      id: "memories-pull",
      error: err instanceof Error ? err.message : "Failed to pull memories",
    });
  }

  // PHASE 3: Push local tombstones to remote
  const localTombstones = local.getUnsyncedTombstones(orgId, repoId);
  for (const tombstone of localTombstones) {
    try {
      const res = await remoteFetch(`${config.remote.url}/v1/sync/tombstones`, {
        method: "POST",
        headers: getRemoteHeaders(),
        body: JSON.stringify({
          memoryId: tombstone.memoryId,
          orgId: tombstone.orgId,
          repoId: tombstone.repoId,
          deletedAt: tombstone.deletedAt.toISOString(),
          deletedBy: tombstone.deletedBy,
        }),
      });

      if (res.ok || res.status === 409) {
        local.markTombstoneSynced(tombstone.memoryId);
        result.deletionsPropagated++;
      } else {
        result.errors.push({
          id: tombstone.memoryId,
          error: await remoteError(res, "Push tombstone"),
        });
      }
    } catch (err) {
      result.errors.push({
        id: tombstone.memoryId,
        error: err instanceof Error ? err.message : "Failed to push tombstone",
      });
    }
  }

  // PHASE 4: Push local memories to remote
  // Only push memories that are still private (not yet synced)
  const localMemories = local.list({
    orgId,
    repoId,
    visibility: ["private"],
    status: ["active"],
    limit: 1000,
    offset: 0,
  });

  for (const memory of localMemories) {
    try {
      const res = await remoteFetch(`${config.remote.url}/v1/sync/push`, {
        method: "POST",
        headers: getRemoteHeaders(),
        body: JSON.stringify({
          id: memory.id,
          orgId: memory.orgId,
          repoId: memory.repoId,
          scopeType: memory.scopeType,
          memoryType: memory.memoryType,
          visibility: "repo",
          status: memory.status,
          text: memory.text,
          summary: memory.summary,
          tags: memory.tags,
          sourceRefs: memory.sourceRefs,
          confidence: memory.confidence,
          ttlSeconds: memory.ttlSeconds,
          supersedesId: memory.supersedesId,
          version: memory.version ?? 1,
          deletedAt: memory.deletedAt?.toISOString(),
          deletedBy: memory.deletedBy,
          createdAt: memory.createdAt.toISOString(),
          updatedAt: memory.updatedAt.toISOString(),
        }),
      });

      if (res.ok) {
        local.updateVisibility(memory.id, "repo");
        result.pushed++;
      } else {
        const responseData = await res.json().catch(() => ({}));
        if (responseData.conflict) {
          const syncConflict: SyncConflict = {
            memoryId: memory.id,
            localVersion: memory.version ?? 1,
            remoteVersion: responseData.remoteVersion ?? 1,
            localUpdatedAt: memory.updatedAt,
            remoteUpdatedAt: new Date(responseData.remoteUpdatedAt ?? Date.now()),
            resolution: conflictResolution,
          };
          result.conflicts.push(syncConflict);
        } else {
          result.errors.push({
            id: memory.id,
            error: responseData.error ?? "Unknown error",
          });
        }
      }
    } catch (err) {
      result.errors.push({
        id: memory.id,
        error: err instanceof Error ? err.message : "Connection failed",
      });
    }
  }

  // PHASE 5: Pull links from remote
  let linksPulled = 0;
  try {
    const linksRes = await remoteFetch(
      `${config.remote.url}/v1/sync/links?${scopeQuery}`,
      { method: "GET", headers: getRemoteHeaders() }
    );

    if (linksRes.ok) {
      const remoteLinks: RemoteLink[] = await linksRes.json();
      for (const rl of remoteLinks) {
        const { action } = local.upsertLink({
          id: rl.id,
          sourceId: rl.sourceId,
          targetId: rl.targetId,
          linkType: rl.linkType as LinkType,
          metadata: rl.metadata,
          createdAt: rl.createdAt ? new Date(rl.createdAt) : undefined,
        });
        if (action === "created") {
          linksPulled++;
        }
      }
    } else {
      result.errors.push({
        id: "links-pull",
        error: await remoteError(linksRes, "Pull links"),
      });
    }
  } catch (err) {
    result.errors.push({
      id: "links-pull",
      error: err instanceof Error ? err.message : "Failed to pull links",
    });
  }

  // PHASE 6: Push local links to remote
  const allLinks = local.getAllLinks();
  let linksSynced = 0;
  let linksFailed = 0;

  for (const link of allLinks) {
    try {
      const res = await remoteFetch(`${config.remote.url}/v1/memory/${encodeURIComponent(link.sourceId)}/link`, {
        method: "POST",
        headers: getRemoteHeaders(),
        body: JSON.stringify({
          targetId: link.targetId,
          linkType: link.linkType,
          metadata: link.metadata,
        }),
      });

      if (res.ok || res.status === 409) {
        linksSynced++;
      } else {
        linksFailed++;
      }
    } catch {
      linksFailed++;
    }
  }

  // PHASE 7: Cleanup orphan links
  const orphanLinksRemoved = local.cleanupOrphanLinks();

  return NextResponse.json({
    ...result,
    linksPulled,
    linksSynced,
    linksFailed,
    orphanLinksRemoved,
    syncedAt: new Date().toISOString(),
  });
}

export async function GET() {
  const config = getConfig();
  const local = getLocalStore();

  if (!local) {
    return NextResponse.json(
      { error: "Local store not available" },
      { status: 503 }
    );
  }

  if (!config?.remote.url) {
    return NextResponse.json({
      pendingSync: 0,
      pendingDeletions: 0,
      remoteConfigured: false,
    });
  }

  const { orgId, repoId } = config.remote;

  const pendingCount = local.count({
    orgId,
    repoId,
    visibility: ["private"],
    status: ["active"],
  });

  const pendingDeletions = local.getUnsyncedTombstones(orgId, repoId).length;

  let remoteConnected = false;
  try {
    const res = await fetch(`${config.remote.url}/health`, {
      method: "GET",
      signal: AbortSignal.timeout(3000),
    });
    remoteConnected = res.ok;
  } catch {
    remoteConnected = false;
  }

  return NextResponse.json({
    pendingSync: pendingCount,
    pendingDeletions,
    remoteConfigured: true,
    remoteConnected,
  });
}
