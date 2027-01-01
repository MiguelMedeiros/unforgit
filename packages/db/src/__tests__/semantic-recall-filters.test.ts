import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocalStore } from "../local.js";
import { Prisma } from "../generated/prisma/client.js";
import { RemoteStore } from "../remote.js";

// Semantic-only hits never pass through the FTS query, so hybrid recall has to
// apply the caller's type, tag, and time filters to them separately.

const SCOPE = { orgId: "test-org", repoId: "test-repo" };
const QUERY_EMBEDDING = [1, 0, 0];

describe("LocalStore.recallWithEmbeddings filters", () => {
  let tmpDir: string;
  let store: LocalStore;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "unforgit-semantic-filters-"));
    store = new LocalStore(path.join(tmpDir, "local.db"));
  });

  afterEach(() => {
    store.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function addMemory(
    text: string,
    memoryType: "episodic" | "semantic" | "procedural",
    tags: string[],
    embedding: number[],
  ): void {
    const memory = store.store({ ...SCOPE, memoryType, visibility: "repo", text, tags });
    store.storeEmbedding(memory.id, embedding, "test-model");
  }

  async function recallTexts(filters: Record<string, unknown>): Promise<string[]> {
    const results = await store.recallWithEmbeddings(
      { ...SCOPE, query: "zzzunmatched", ...filters },
      QUERY_EMBEDDING,
    );
    return results.map((r) => r.text);
  }

  it("excludes semantic matches of other memory types", async () => {
    addMemory("wanted", "procedural", [], [0.9, 0.1, 0]);
    addMemory("other", "episodic", [], [1, 0, 0]);

    expect(await recallTexts({ types: ["procedural"] })).toEqual(["wanted"]);
  });

  it("excludes semantic matches without any requested tag", async () => {
    addMemory("wanted", "semantic", ["deploy"], [0.9, 0.1, 0]);
    addMemory("other", "semantic", ["billing"], [1, 0, 0]);

    expect(await recallTexts({ tags: ["deploy", "ci"] })).toEqual(["wanted"]);
  });

  it("excludes semantic matches outside the time range", async () => {
    addMemory("recent", "semantic", [], [1, 0, 0]);
    const hour = 60 * 60 * 1000;

    expect(await recallTexts({ timeRange: { to: new Date(Date.now() - hour) } })).toEqual([]);
    expect(await recallTexts({ timeRange: { from: new Date(Date.now() + hour) } })).toEqual([]);
    expect(
      await recallTexts({
        timeRange: { from: new Date(Date.now() - hour), to: new Date(Date.now() + hour) },
      }),
    ).toEqual(["recent"]);
  });

  it("does not let closer filtered-out memories use up the result limit", async () => {
    addMemory("other 1", "episodic", [], [1, 0, 0]);
    addMemory("other 2", "episodic", [], [1, 0.01, 0]);
    addMemory("wanted", "procedural", [], [0.8, 0.2, 0]);

    expect(await recallTexts({ types: ["procedural"], k: 1 })).toEqual(["wanted"]);
  });

  it("returns every semantic match when no filter is given", async () => {
    addMemory("first", "episodic", ["a"], [1, 0, 0]);
    addMemory("second", "procedural", ["b"], [0.8, 0.2, 0]);

    expect(await recallTexts({ types: [], tags: [] })).toHaveLength(2);
  });
});

describe("RemoteStore.recallWithEmbeddings filters", () => {
  async function semanticQuery(filters: Record<string, unknown>): Promise<Prisma.Sql> {
    const store = new RemoteStore("postgresql://localhost:5432/test");
    const $queryRaw = vi.fn().mockResolvedValue([]);
    Object.assign(store, {
      prisma: { $queryRaw },
      recall: vi.fn().mockResolvedValue([]),
      getUsageStats: vi.fn().mockResolvedValue([]),
    });

    await store.recallWithEmbeddings({ ...SCOPE, query: "sync", k: 5, ...filters }, QUERY_EMBEDDING);

    const [strings, ...values] = $queryRaw.mock.calls[0];
    return Prisma.sql(strings, ...values);
  }

  it("applies type, tag, and time filters to the pgvector query", async () => {
    const from = new Date("2026-01-01T00:00:00.000Z");
    const to = new Date("2026-01-31T00:00:00.000Z");
    const { sql, values } = await semanticQuery({
      types: ["episodic", "semantic"],
      tags: ["security", "api"],
      timeRange: { from, to },
    });

    expect(sql).toContain("m.memory_type IN (?,?)");
    expect(sql).toContain("m.tags && ARRAY[?,?]::text[]");
    expect(sql).toContain("m.created_at >= ?");
    expect(sql).toContain("m.created_at <= ?");
    expect(values).toEqual(
      expect.arrayContaining(["episodic", "semantic", "security", "api", from, to]),
    );
  });

  it("adds no filter conditions when none are requested", async () => {
    const { sql } = await semanticQuery({ types: [], tags: [] });

    expect(sql).not.toContain("m.memory_type");
    expect(sql).not.toContain("m.tags");
    expect(sql).not.toContain("m.created_at >= ?");
    expect(sql).not.toContain("m.created_at <= ?");
  });
});
