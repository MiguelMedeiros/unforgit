import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "unforgit-db";
import { createTempDataDir, runCommand } from "../helpers.js";

let tmp: ReturnType<typeof createTempDataDir>;

beforeEach(() => {
  tmp = createTempDataDir();
});

afterEach(() => {
  tmp.cleanup();
});

function withStore<T>(run: (store: LocalStore) => T): T {
  const store = new LocalStore(tmp.dbPath);
  try {
    return run(store);
  } finally {
    store.close();
  }
}

describe("merge command", () => {
  it.each([
    {
      name: "supersedes the source memories by default",
      flags: [],
      expectedStatus: "superseded",
      expectedMessage: "marked as 'superseded'",
    },
    {
      name: "keeps the source memories active with --no-supersede",
      flags: ["--no-supersede"],
      expectedStatus: "active",
      expectedMessage: "remain active",
    },
  ])("$name", async ({ flags, expectedStatus, expectedMessage }) => {
    const sourceIds = withStore((store) =>
      ["Run make release", "Wait for the health check"].map(
        (text) =>
          store.store({
            orgId: "test-org",
            repoId: "test-repo",
            memoryType: "procedural",
            text,
          }).id,
      ),
    );

    const result = await runCommand(
      ["merge", ...sourceIds, "-t", "Unified release guide", ...flags],
      { cwd: tmp.dir },
    );

    expect(result.exitCode).toBe(0);
    expect(
      withStore((store) => sourceIds.map((id) => store.getById(id)?.status)),
    ).toEqual([expectedStatus, expectedStatus]);
    expect(result.stdout + result.stderr).toContain(expectedMessage);
  });
});
