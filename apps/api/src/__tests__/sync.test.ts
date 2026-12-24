import Fastify from "fastify";
import { describe, expect, it, vi } from "vitest";
import type { RemoteStore } from "unforgit-db";
import { createAuthMiddleware } from "../middleware/auth.js";
import { syncRoutes } from "../routes/sync.js";

function buildStore() {
  return {
    applyTombstone: vi.fn(),
    getAllLinks: vi.fn(),
    getById: vi.fn(),
    getModifiedSince: vi.fn(),
    getTombstones: vi.fn(),
    getUnsyncedTombstones: vi.fn(),
    hardDelete: vi.fn(),
    list: vi.fn(),
    restore: vi.fn(),
    softDelete: vi.fn(),
    upsertFromLocal: vi.fn(),
    validateApiKey: vi.fn(),
  } as unknown as RemoteStore & {
    applyTombstone: ReturnType<typeof vi.fn>;
    getAllLinks: ReturnType<typeof vi.fn>;
    getById: ReturnType<typeof vi.fn>;
    getModifiedSince: ReturnType<typeof vi.fn>;
    getTombstones: ReturnType<typeof vi.fn>;
    getUnsyncedTombstones: ReturnType<typeof vi.fn>;
    hardDelete: ReturnType<typeof vi.fn>;
    list: ReturnType<typeof vi.fn>;
    restore: ReturnType<typeof vi.fn>;
    softDelete: ReturnType<typeof vi.fn>;
    upsertFromLocal: ReturnType<typeof vi.fn>;
    validateApiKey: ReturnType<typeof vi.fn>;
  };
}

async function buildSyncApp(store: RemoteStore) {
  const app = Fastify();
  await app.register(syncRoutes, { store });
  return app;
}

describe("sync routes", () => {
  it("rejects a missing push body before calling the store", async () => {
    const store = buildStore();
    const app = await buildSyncApp(store);

    const response = await app.inject({
      method: "POST",
      url: "/v1/sync/push",
    });

    expect(response.statusCode).toBe(400);
    expect(store.upsertFromLocal).not.toHaveBeenCalled();

    await app.close();
  });

  // Local stores enforce these values with CHECK constraints, so one invalid
  // row accepted here would abort every later pull of the repository.
  it.each([
    ["memoryType", "note"],
    ["visibility", "auto"],
    ["status", "archived"],
  ])("rejects a push with an unsupported %s before calling the store", async (field, value) => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.upsertFromLocal.mockResolvedValue({ action: "created", conflict: false });
    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "POST",
      url: "/v1/sync/push",
      headers: { authorization: "Bearer valid-token" },
      payload: {
        id: "memory-id",
        orgId: "org-a",
        repoId: "repo-a",
        memoryType: "semantic",
        visibility: "repo",
        status: "active",
        text: "memory",
        version: 1,
        createdAt: "2026-12-24T00:00:00.000Z",
        updatedAt: "2026-12-24T00:00:00.000Z",
        [field]: value,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toContain(field);
    expect(store.getById).not.toHaveBeenCalled();
    expect(store.upsertFromLocal).not.toHaveBeenCalled();

    await app.close();
  });

  it.each([
    ["memoryType", ["episodic", "semantic", "procedural"]],
    ["visibility", ["private", "repo"]],
    ["status", ["active", "deprecated", "superseded", "deleted"]],
  ])("accepts every supported %s on push", async (field, values) => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.upsertFromLocal.mockResolvedValue({ action: "created", conflict: false });
    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    for (const value of values) {
      const response = await app.inject({
        method: "POST",
        url: "/v1/sync/push",
        headers: { authorization: "Bearer valid-token" },
        payload: {
          id: "memory-id",
          orgId: "org-a",
          repoId: "repo-a",
          memoryType: "semantic",
          visibility: "repo",
          status: "active",
          text: "memory",
          version: 1,
          createdAt: "2026-12-24T00:00:00.000Z",
          updatedAt: "2026-12-24T00:00:00.000Z",
          [field]: value,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(store.upsertFromLocal).toHaveBeenLastCalledWith(
        expect.objectContaining({ [field]: value }),
        { orgId: "org-a", repoId: "repo-a" },
      );
    }

    await app.close();
  });

  it("rejects a missing tombstone body before calling the store", async () => {
    const store = buildStore();
    const app = await buildSyncApp(store);

    const response = await app.inject({
      method: "POST",
      url: "/v1/sync/tombstones",
    });

    expect(response.statusCode).toBe(400);
    expect(store.applyTombstone).not.toHaveBeenCalled();

    await app.close();
  });

  it("returns the full repository snapshot on a pull without since", async () => {
    const store = buildStore();
    const now = new Date("2026-10-17T12:00:00.000Z");
    const memories = Array.from({ length: 1500 }, (_, index) => ({
      id: `memory-${index}`,
      orgId: "org-a",
      repoId: "repo-a",
      scopeType: "repo",
      memoryType: "semantic",
      visibility: "repo",
      status: "active",
      text: `memory ${index}`,
      tags: [],
      version: 1,
      createdAt: now,
      updatedAt: now,
    }));
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.list.mockImplementation(
      async (query: { offset?: number; limit?: number }) => {
        const offset = query.offset ?? 0;
        return memories.slice(offset, offset + (query.limit ?? 50));
      },
    );
    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "GET",
      url: "/v1/sync/pull?orgId=org-a&repoId=repo-a",
      headers: { authorization: "Bearer valid-token" },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json() as Array<{ id: string }>;
    expect(body).toHaveLength(1500);
    expect(new Set(body.map((memory) => memory.id)).size).toBe(1500);

    await app.close();
  });

  it.each([
    [
      "/v1/sync/pull?orgId=org-a&repoId=repo-a&since=invalid",
      "getModifiedSince",
    ],
    [
      "/v1/sync/tombstones?orgId=org-a&repoId=repo-a&since=invalid",
      "getTombstones",
    ],
  ] as const)("rejects an invalid sync date in %s", async (url, storeMethod) => {
    const store = buildStore();
    const app = await buildSyncApp(store);

    const response = await app.inject({ method: "GET", url });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "since must be a valid date" });
    expect(store[storeMethod]).not.toHaveBeenCalled();

    await app.close();
  });

  it.each([
    ["/v1/sync/push", "upsertFromLocal", { id: "memory-id" }],
    ["/v1/sync/tombstones", "applyTombstone", { memoryId: "memory-id" }],
  ] as const)(
    "rejects an incomplete body for %s",
    async (url, storeMethod, payload) => {
      const store = buildStore();
      const app = await buildSyncApp(store);

      const response = await app.inject({ method: "POST", url, payload });

      expect(response.statusCode).toBe(400);
      expect(store[storeMethod]).not.toHaveBeenCalled();

      await app.close();
    },
  );

  it.each([
    [
      "/v1/sync/push",
      "upsertFromLocal",
      {
        id: "memory-id",
        orgId: "org-a",
        repoId: "repo-a",
        memoryType: "semantic",
        visibility: "private",
        status: "active",
        text: "memory",
        createdAt: "invalid",
        updatedAt: "2026-08-24T00:00:00.000Z",
      },
    ],
    [
      "/v1/sync/tombstones",
      "applyTombstone",
      {
        memoryId: "memory-id",
        orgId: "org-a",
        repoId: "repo-a",
        deletedAt: "invalid",
      },
    ],
  ] as const)(
    "rejects an invalid body date for %s",
    async (url, storeMethod, payload) => {
      const store = buildStore();
      store.validateApiKey.mockResolvedValue({
        id: "key-id",
        orgId: "org-a",
        repoId: "repo-a",
        name: "test-key",
      });
      const app = Fastify();
      app.addHook("onRequest", createAuthMiddleware(store));
      await app.register(syncRoutes, { store });

      const response = await app.inject({
        method: "POST",
        url,
        headers: { authorization: "Bearer valid-token" },
        payload,
      });

      expect(response.statusCode).toBe(400);
      expect(store[storeMethod]).not.toHaveBeenCalled();

      await app.close();
    },
  );

  it("does not let a repository-scoped API key hard-delete another repository's memory", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-b",
    });
    store.hardDelete.mockResolvedValue(true);

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "DELETE",
      url: "/v1/memory/memory-id",
      headers: { authorization: "Bearer valid-token" },
      payload: { hardDelete: true },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual({ error: "Forbidden" });
    expect(store.hardDelete).not.toHaveBeenCalled();

    await app.close();
  });

  it("fails closed when a hard-delete target moves outside the API key scope during deletion", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-a",
    });
    store.hardDelete.mockResolvedValue(false);

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "DELETE",
      url: "/v1/memory/memory-id",
      headers: { authorization: "Bearer valid-token" },
      payload: { hardDelete: true },
    });

    expect(response.statusCode).toBe(404);
    expect(store.hardDelete).toHaveBeenCalledWith("memory-id", {
      orgId: "org-a",
      repoId: "repo-a",
    });

    await app.close();
  });

  it("fails closed when a soft-delete target moves outside the API key scope during deletion", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-a",
    });
    store.softDelete.mockResolvedValue(false);

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "DELETE",
      url: "/v1/memory/memory-id",
      headers: { authorization: "Bearer valid-token" },
      payload: { deletedBy: "api-key" },
    });

    expect(response.statusCode).toBe(404);
    expect(store.softDelete).toHaveBeenCalledWith(
      { id: "memory-id", deletedBy: "api-key" },
      { orgId: "org-a", repoId: "repo-a" },
    );

    await app.close();
  });

  it("fails closed when a restore target moves outside the API key scope during restoration", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-a",
    });
    store.restore.mockResolvedValue(false);

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "POST",
      url: "/v1/memory/memory-id/restore",
      headers: { authorization: "Bearer valid-token" },
    });

    expect(response.statusCode).toBe(404);
    expect(store.restore).toHaveBeenCalledWith("memory-id", {
      orgId: "org-a",
      repoId: "repo-a",
    });

    await app.close();
  });

  it("rejects a non-boolean hard-delete flag before calling the store", async () => {
    const store = buildStore();
    const app = await buildSyncApp(store);

    const response = await app.inject({
      method: "DELETE",
      url: "/v1/memory/memory-id",
      payload: { hardDelete: "false" },
    });

    expect(response.statusCode).toBe(400);
    expect(store.getById).not.toHaveBeenCalled();
    expect(store.hardDelete).not.toHaveBeenCalled();
    expect(store.softDelete).not.toHaveBeenCalled();

    await app.close();
  });

  it("does not let a repository-scoped API key overwrite another repository's memory via sync push", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-b",
    });
    store.upsertFromLocal.mockResolvedValue({ action: "updated", conflict: false });

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "POST",
      url: "/v1/sync/push",
      headers: { authorization: "Bearer valid-token" },
      payload: {
        id: "memory-id",
        orgId: "org-a",
        repoId: "repo-a",
        memoryType: "semantic",
        visibility: "private",
        status: "active",
        text: "overwritten",
        version: 100,
        createdAt: "2026-08-23T00:00:00.000Z",
        updatedAt: "2026-08-23T00:00:00.000Z",
      },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual({ error: "Forbidden" });
    expect(store.upsertFromLocal).not.toHaveBeenCalled();

    await app.close();
  });

  it("fails closed when a sync-push target moves outside the API key scope during the write", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue(undefined);
    store.upsertFromLocal.mockResolvedValue({
      action: "skipped",
      conflict: false,
      forbidden: true,
    });

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "POST",
      url: "/v1/sync/push",
      headers: { authorization: "Bearer valid-token" },
      payload: {
        id: "memory-id",
        orgId: "org-a",
        repoId: "repo-a",
        memoryType: "semantic",
        visibility: "private",
        status: "active",
        text: "overwritten",
        version: 100,
        createdAt: "2026-09-11T09:00:00.000Z",
        updatedAt: "2026-09-11T10:00:00.000Z",
      },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual({ error: "Forbidden" });
    expect(store.upsertFromLocal).toHaveBeenCalledWith(
      expect.objectContaining({ id: "memory-id" }),
      { orgId: "org-a", repoId: "repo-a" },
    );

    await app.close();
  });

  it("fails closed when a tombstone target moves outside the API key scope while applying it", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-a",
    });
    store.applyTombstone.mockResolvedValue(false);

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "POST",
      url: "/v1/sync/tombstones",
      headers: { authorization: "Bearer valid-token" },
      payload: {
        memoryId: "memory-id",
        orgId: "org-a",
        repoId: "repo-a",
        deletedAt: "2026-09-18T12:00:00.000Z",
      },
    });

    expect(response.statusCode).toBe(409);
    expect(store.applyTombstone).toHaveBeenCalledWith(
      expect.objectContaining({ memoryId: "memory-id" }),
      { orgId: "org-a", repoId: "repo-a" },
    );

    await app.close();
  });

  it("does not let a repository-scoped API key tombstone another repository's memory", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-b",
    });

    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "POST",
      url: "/v1/sync/tombstones",
      headers: { authorization: "Bearer valid-token" },
      payload: {
        memoryId: "memory-id",
        orgId: "org-a",
        repoId: "repo-a",
        deletedAt: new Date().toISOString(),
      },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual({ error: "Forbidden" });
    expect(store.applyTombstone).not.toHaveBeenCalled();

    await app.close();
  });

  it.each([
    ["/v1/sync/pull?orgId=org-a&repoId=repo-b", "list"],
    ["/v1/sync/tombstones?orgId=org-a&repoId=repo-b", "getUnsyncedTombstones"],
    ["/v1/sync/links?orgId=org-a&repoId=repo-b", "getAllLinks"],
  ] as const)(
    "does not let a repository-scoped API key read another repository via %s",
    async (url, storeMethod) => {
      const store = buildStore();
      store.validateApiKey.mockResolvedValue({
        id: "key-id",
        orgId: "org-a",
        repoId: "repo-a",
        name: "test-key",
      });
      const app = Fastify();
      app.addHook("onRequest", createAuthMiddleware(store));
      await app.register(syncRoutes, { store });

      const response = await app.inject({
        method: "GET",
        url,
        headers: { authorization: "Bearer valid-token" },
      });

      expect(response.statusCode).toBe(403);
      expect(response.json()).toEqual({ error: "Forbidden" });
      expect(store[storeMethod]).not.toHaveBeenCalled();

      await app.close();
    },
  );

  it.each([
    ["/v1/sync/push", "upsertFromLocal", { orgId: "org-a", repoId: "repo-b" }],
    [
      "/v1/sync/tombstones",
      "applyTombstone",
      { orgId: "org-a", repoId: "repo-b" },
    ],
  ] as const)(
    "does not let a repository-scoped API key write another repository via %s",
    async (url, storeMethod, payload) => {
      const store = buildStore();
      store.validateApiKey.mockResolvedValue({
        id: "key-id",
        orgId: "org-a",
        repoId: "repo-a",
        name: "test-key",
      });
      const app = Fastify();
      app.addHook("onRequest", createAuthMiddleware(store));
      await app.register(syncRoutes, { store });

      const response = await app.inject({
        method: "POST",
        url,
        headers: { authorization: "Bearer valid-token" },
        payload,
      });

      expect(response.statusCode).toBe(403);
      expect(response.json()).toEqual({ error: "Forbidden" });
      expect(store[storeMethod]).not.toHaveBeenCalled();

      await app.close();
    },
  );

  it("does not let a repository-scoped API key restore another repository's memory", async () => {
    const store = buildStore();
    store.validateApiKey.mockResolvedValue({
      id: "key-id",
      orgId: "org-a",
      repoId: "repo-a",
      name: "test-key",
    });
    store.getById.mockResolvedValue({
      id: "memory-id",
      orgId: "org-a",
      repoId: "repo-b",
    });
    const app = Fastify();
    app.addHook("onRequest", createAuthMiddleware(store));
    await app.register(syncRoutes, { store });

    const response = await app.inject({
      method: "POST",
      url: "/v1/memory/memory-id/restore",
      headers: { authorization: "Bearer valid-token" },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual({ error: "Forbidden" });
    expect(store.restore).not.toHaveBeenCalled();

    await app.close();
  });
});
