import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { WebLocalStore } from "../../lib/local-store";

const UNICODE_TEXT = "Деплой выполняется через Docker; ação de autenticação exige revisão";
const UNRELATED_TEXT = "Use pnpm workspaces for the monorepo";

describe("WebLocalStore FTS queries with non-ASCII words", () => {
  let tmpDir: string;
  let store: WebLocalStore;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "unforgit-web-fts-unicode-"));
    store = new WebLocalStore(path.join(tmpDir, "local.db"));
    store.store({
      orgId: "test-org",
      repoId: "test-repo",
      memoryType: "procedural",
      visibility: "repo",
      text: UNICODE_TEXT,
      tags: ["deploy"],
    });
    store.store({
      orgId: "test-org",
      repoId: "test-repo",
      memoryType: "semantic",
      visibility: "repo",
      text: UNRELATED_TEXT,
      tags: ["tooling"],
    });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  const unicodeQueries = ["Деплой", "ação", "revisão"];

  it.each(unicodeQueries)("recall matches %j instead of falling back to recent memories", (query) => {
    const results = store.recall({ orgId: "test-org", repoId: "test-repo", query });
    expect(results.map((r) => r.text)).toEqual([UNICODE_TEXT]);
  });

  it.each(unicodeQueries)("list and count apply search %j as a filter", (search) => {
    const query = { orgId: "test-org", repoId: "test-repo", search };
    expect(store.list(query).map((m) => m.text)).toEqual([UNICODE_TEXT]);
    expect(store.count(query)).toBe(1);
  });
});
