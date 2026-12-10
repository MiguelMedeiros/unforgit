import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { WebLocalStore } from "../../lib/local-store";

const testState = vi.hoisted(() => ({
  store: null as WebLocalStore | null,
}));

vi.mock("@/lib/stores", () => ({
  getConfig: () => ({
    remote: { url: "https://stalled-remote.test", orgId: "test-org", repoId: "test-repo" },
  }),
  getLocalStore: () => testState.store,
}));

// Shrink the shared remote timeout so a stalled remote is detected quickly.
vi.mock("@/lib/remote-headers", () => ({
  getRemoteHeaders: (headers: Record<string, string> = {}) => headers,
  REMOTE_REQUEST_TIMEOUT_MS: 50,
}));

import { POST as sync } from "../../app/api/sync/route";
import { POST as promote } from "../../app/api/memories/[id]/promote/route";

/** A remote that accepts the connection but never answers unless aborted. */
function stalledFetch(): ReturnType<typeof vi.fn> {
  return vi.fn(
    (_url: string | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;
        signal?.addEventListener("abort", () => {
          reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
        });
      }),
  );
}

async function settlesWithin<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`did not settle within ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

const DELETED_ID = "11111111-1111-4111-8111-111111111111";

describe("dashboard sync and promote against a stalled remote", () => {
  let tmpDir: string;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "unforgit-web-sync-timeout-"));
    testState.store = new WebLocalStore(path.join(tmpDir, "local.db"));
    fetchMock = stalledFetch();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    testState.store = null;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function seedEveryPhase(): { privateId: string } {
    const store = testState.store!;
    const now = new Date();
    store.upsertFromRemote({
      id: DELETED_ID,
      orgId: "test-org",
      repoId: "test-repo",
      scopeType: "repo",
      memoryType: "semantic",
      visibility: "repo",
      status: "active",
      text: "to delete",
      tags: [],
      version: 1,
      createdAt: now,
      updatedAt: now,
    });
    store.softDelete({ id: DELETED_ID, deletedBy: "tester" });

    const a = store.store({
      orgId: "test-org",
      repoId: "test-repo",
      memoryType: "semantic",
      visibility: "private",
      text: "pending push one",
      tags: [],
    });
    const b = store.store({
      orgId: "test-org",
      repoId: "test-repo",
      memoryType: "semantic",
      visibility: "private",
      text: "pending push two",
      tags: [],
    });
    store.link({ sourceId: a.id, targetId: b.id, linkType: "related_to" });
    return { privateId: a.id };
  }

  it("POST /api/sync reports every stalled phase as an error instead of hanging", async () => {
    const { privateId } = seedEveryPhase();

    const res = await settlesWithin(
      sync(
        new NextRequest("http://localhost/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }),
      ),
      5_000,
    );
    const body = await res.json();

    for (const [, init] of fetchMock.mock.calls) {
      expect((init as RequestInit | undefined)?.signal).toBeInstanceOf(AbortSignal);
    }
    const ids = body.errors.map((e: { id: string }) => e.id);
    expect(ids).toEqual(
      expect.arrayContaining(["tombstones-pull", "memories-pull", DELETED_ID, privateId, "links-pull"]),
    );
    expect(body.pushed).toBe(0);
    expect(body.linksFailed).toBeGreaterThan(0);
    // Nothing was confirmed by the remote, so local work stays pending.
    expect(testState.store!.getUnsyncedTombstones("test-org", "test-repo")).toHaveLength(1);
    expect(testState.store!.getById(privateId)?.visibility).toBe("private");
  }, 10_000);

  it("POST /api/memories/:id/promote fails instead of hanging and keeps the memory private", async () => {
    const id = testState.store!.store({
      orgId: "test-org",
      repoId: "test-repo",
      memoryType: "semantic",
      visibility: "private",
      text: "promote me",
      tags: [],
    }).id;

    const res = await settlesWithin(
      promote(new NextRequest(`http://localhost/api/memories/${id}/promote`, { method: "POST" }), {
        params: Promise.resolve({ id }),
      }),
      5_000,
    );

    expect(res.status).toBeGreaterThanOrEqual(500);
    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
    expect(testState.store!.getById(id)?.visibility).toBe("private");
  }, 10_000);
});
