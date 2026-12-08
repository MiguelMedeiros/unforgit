import { describe, expect, it, vi } from "vitest";
import { RemoteStore } from "../remote.js";

// RemoteStore writes always lowercase orgId/repoId (store, storeWithinScope,
// upsertFromLocal). Reads must use the same normalization, otherwise a client
// whose git remote owner is mixed case (e.g. "MiguelMedeiros/Unforgit") gets
// empty sync pulls, recalls, and stats while authorization still succeeds.

function buildStore() {
  const store = new RemoteStore("postgresql://user:***@localhost:5432/test");
  const prisma = {
    memory: { findMany: vi.fn().mockResolvedValue([]) },
    tombstone: { findMany: vi.fn().mockResolvedValue([]) },
    $queryRawUnsafe: vi.fn().mockResolvedValue([]),
    $queryRaw: vi.fn().mockResolvedValue([]),
    $disconnect: vi.fn(),
  };
  (store as unknown as { prisma: typeof prisma }).prisma = prisma;
  return { store, prisma };
}

describe("RemoteStore read scope normalization", () => {
  it("lists memories with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.list({ orgId: "MiguelMedeiros", repoId: "Unforgit" });

    const [args] = prisma.memory.findMany.mock.calls[0];
    expect(args.where).toMatchObject({
      orgId: "miguelmedeiros",
      repoId: "unforgit",
    });
  });

  it("counts memories with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.count({ orgId: "MiguelMedeiros", repoId: "Unforgit" });

    const [args] = prisma.memory.findMany.mock.calls[0];
    expect(args.where).toMatchObject({
      orgId: "miguelmedeiros",
      repoId: "unforgit",
    });
  });

  it("pulls modified memories with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.getModifiedSince(
      "MiguelMedeiros",
      "Unforgit",
      new Date("2026-12-01T00:00:00.000Z"),
    );

    const [args] = prisma.memory.findMany.mock.calls[0];
    expect(args.where).toMatchObject({
      orgId: "miguelmedeiros",
      repoId: "unforgit",
    });
  });

  it("pulls tombstones with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.getTombstones(
      "MiguelMedeiros",
      "Unforgit",
      new Date("2026-12-01T00:00:00.000Z"),
    );
    await store.getUnsyncedTombstones("MiguelMedeiros", "Unforgit");

    for (const [args] of prisma.tombstone.findMany.mock.calls) {
      expect(args.where).toMatchObject({
        orgId: "miguelmedeiros",
        repoId: "unforgit",
      });
    }
    expect(prisma.tombstone.findMany).toHaveBeenCalledTimes(2);
  });

  it("recalls with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();
    const getUsageStats = vi.fn().mockResolvedValue([]);
    (store as unknown as { getUsageStats: typeof getUsageStats }).getUsageStats =
      getUsageStats;

    await store.recall({
      orgId: "MiguelMedeiros",
      repoId: "Unforgit",
      query: "sync",
    });

    const [, ...params] = prisma.$queryRawUnsafe.mock.calls[0];
    expect(params.slice(1, 3)).toEqual(["miguelmedeiros", "unforgit"]);
    expect(getUsageStats).toHaveBeenCalledWith("miguelmedeiros", "unforgit");
  });

  it("computes stats with lowercased org and repo ids", async () => {
    const { store, prisma } = buildStore();

    await store.stats("MiguelMedeiros", "Unforgit");

    const [, orgId, repoId] = prisma.$queryRawUnsafe.mock.calls[0];
    expect([orgId, repoId]).toEqual(["miguelmedeiros", "unforgit"]);
  });
});
