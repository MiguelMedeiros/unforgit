import { describe, expect, it, vi } from "vitest";
import { RemoteStore } from "../remote.js";
import type { ListQuery } from "unforgit-shared";

function buildStore() {
  const prisma = {
    memory: {
      findMany: vi.fn().mockResolvedValue([]),
    },
  };
  const store = new RemoteStore("postgresql://localhost/unforgit", {
    autoEmbeddingEnabled: false,
  });
  Object.defineProperty(store, "prisma", { value: prisma });
  return { prisma, store };
}

describe("RemoteStore.list sort order", () => {
  it("falls back to descending order for an unsupported sortOrder instead of passing it to Prisma", async () => {
    const { prisma, store } = buildStore();

    await store.list({
      orgId: "org-a",
      repoId: "repo-a",
      sortOrder: "sideways" as ListQuery["sortOrder"],
    });

    expect(prisma.memory.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { createdAt: "desc" } }),
    );
  });

  it("keeps an explicit ascending sortOrder", async () => {
    const { prisma, store } = buildStore();

    await store.list({ orgId: "org-a", repoId: "repo-a", sortBy: "updatedAt", sortOrder: "asc" });

    expect(prisma.memory.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { updatedAt: "asc" } }),
    );
  });
});
