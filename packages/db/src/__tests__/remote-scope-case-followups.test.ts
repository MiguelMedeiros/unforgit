import { describe, expect, it, vi } from "vitest";
import { RemoteStore } from "../remote.js";

// Follow-up to remote-scope-case.test.ts: RemoteStore persists org/repo ids
// lowercased (memories, tombstones, repo access, API key logs), so every
// scope-filtered read, analytics query, and repo reset must lowercase the
// caller's ids too. Otherwise mixed-case remotes (e.g. "MiguelMedeiros/Unforgit")
// see empty links, embedding/usage stats, analytics, and a reset that silently
// deletes nothing.

const ORG = "MiguelMedeiros";
const REPO = "Unforgit";
const SCOPE = { orgId: "miguelmedeiros", repoId: "unforgit" };

function buildStore() {
  const store = new RemoteStore("postgresql://user:pass@localhost:5432/test");
  const deleteMany = () => vi.fn().mockReturnValue({ count: 0 });
  const prisma = {
    memory: { findMany: vi.fn().mockResolvedValue([]), deleteMany: deleteMany() },
    memoryLink: { findMany: vi.fn().mockResolvedValue([]), deleteMany: deleteMany() },
    memoryEmbedding: { deleteMany: deleteMany() },
    memoryUsage: { deleteMany: deleteMany() },
    tombstone: { deleteMany: deleteMany() },
    userRepoAccess: { findMany: vi.fn().mockResolvedValue([]) },
    apiKeyLog: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    },
    $transaction: vi.fn().mockResolvedValue([
      { count: 0 },
      { count: 0 },
      { count: 0 },
      { count: 0 },
      { count: 0 },
    ]),
    $queryRaw: vi.fn().mockResolvedValue([]),
    $queryRawUnsafe: vi.fn().mockResolvedValue([]),
    $disconnect: vi.fn(),
  };
  (store as unknown as { prisma: typeof prisma }).prisma = prisma;
  return { store, prisma };
}

/** Values interpolated into a `$queryRaw` tagged template call. */
function rawValues(call: unknown[]): unknown[] {
  return call.slice(1);
}

function expectRawScope(call: unknown[]) {
  const values = rawValues(call);
  expect(values).toContain(SCOPE.orgId);
  expect(values).toContain(SCOPE.repoId);
  expect(values).not.toContain(ORG);
  expect(values).not.toContain(REPO);
}

describe("RemoteStore scope normalization follow-ups", () => {
  it("lists all repo links with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.getAllLinks(ORG, REPO);

    const [args] = prisma.memoryLink.findMany.mock.calls[0];
    expect(args.where.source).toEqual(SCOPE);
  });

  it("reads embedding and usage stats with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.getEmbeddingStats(ORG, REPO);
    await store.getUsageStats(ORG, REPO);
    await store.getMemoriesWithoutEmbeddings(ORG, REPO);

    expect(prisma.$queryRaw).toHaveBeenCalledTimes(3);
    for (const call of prisma.$queryRaw.mock.calls) {
      expectRawScope(call);
    }
  });

  it("finds similar memories with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();
    const internals = store as unknown as {
      getById: ReturnType<typeof vi.fn>;
      getEmbedding: ReturnType<typeof vi.fn>;
    };
    internals.getById = vi.fn().mockResolvedValue({ id: "m1", text: "sync" });
    internals.getEmbedding = vi.fn().mockResolvedValue([0.1, 0.2, 0.3]);

    await store.findSimilar({ orgId: ORG, repoId: REPO, memoryId: "m1" });

    expectRawScope(prisma.$queryRaw.mock.calls[0]);
  });

  it("runs hybrid semantic recall with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();
    const internals = store as unknown as {
      recall: ReturnType<typeof vi.fn>;
      getUsageStats: ReturnType<typeof vi.fn>;
    };
    internals.recall = vi.fn().mockResolvedValue([]);
    internals.getUsageStats = vi.fn().mockResolvedValue([]);

    await store.recallWithEmbeddings(
      { orgId: ORG, repoId: REPO, query: "sync", k: 5 },
      [0.1, 0.2, 0.3],
    );

    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
    expectRawScope(prisma.$queryRaw.mock.calls[0]);
  });

  it("computes analytics with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.dailyCounts(ORG, REPO, 30);
    await store.hourlyCounts(ORG, REPO);
    await store.weeklyTrend(ORG, REPO, 52);
    await store.topTags(ORG, REPO, 10);
    await store.topTags(ORG, REPO, 10, new Date("2026-12-01T00:00:00.000Z"));

    expect(prisma.$queryRaw).toHaveBeenCalledTimes(5);
    for (const call of prisma.$queryRaw.mock.calls) {
      expectRawScope(call);
    }
  });

  it("resets a repo using lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.resetAll(ORG, REPO);

    expect(prisma.memory.deleteMany.mock.calls[0][0].where).toEqual(SCOPE);
    expect(prisma.tombstone.deleteMany.mock.calls[0][0].where).toEqual(SCOPE);
    expect(prisma.memoryEmbedding.deleteMany.mock.calls[0][0].where).toEqual({
      memory: { is: SCOPE },
    });
    expect(prisma.memoryUsage.deleteMany.mock.calls[0][0].where).toEqual({
      memory: { is: SCOPE },
    });
    expect(prisma.memoryLink.deleteMany.mock.calls[0][0].where).toEqual({
      OR: [{ source: { is: SCOPE } }, { target: { is: SCOPE } }],
    });
  });

  it("lists repo users with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.getRepoUsers(ORG, REPO);

    const [args] = prisma.userRepoAccess.findMany.mock.calls[0];
    expect(args.where).toEqual(SCOPE);
  });

  it("filters API key logs with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.getApiKeyLogs({ orgId: ORG, repoId: REPO });
    await store.countApiKeyLogs({ orgId: ORG, repoId: REPO });

    expect(prisma.apiKeyLog.findMany.mock.calls[0][0].where).toMatchObject(SCOPE);
    expect(prisma.apiKeyLog.count.mock.calls[0][0].where).toMatchObject(SCOPE);
  });
  it("expires TTL memories using lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.expireExpiredMemories(ORG, REPO);

    const [args] = prisma.memory.findMany.mock.calls[0];
    expect(args.where).toEqual({ status: "active", ...SCOPE });
  });
});
