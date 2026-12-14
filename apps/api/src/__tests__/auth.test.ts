import Fastify from "fastify";
import { SignJWT } from "jose";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RemoteStore } from "unforgit-db";
import { authRoutes } from "../routes/auth.js";

async function buildApp(store: RemoteStore = {} as RemoteStore) {
  const app = Fastify();
  await app.register(authRoutes, { store });
  return app;
}

async function signUserToken(): Promise<string> {
  return new SignJWT({ githubId: 123, githubLogin: "octocat", isAdmin: false })
    .setSubject("user-id")
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .sign(new TextEncoder().encode(process.env.JWT_SECRET));
}

describe("auth routes", () => {
  afterEach(() => {
    delete process.env.GITHUB_CLIENT_ID;
    delete process.env.GITHUB_CLIENT_SECRET;
    delete process.env.JWT_SECRET;
    vi.restoreAllMocks();
  });

  it("binds the signed OAuth state token to an HttpOnly callback cookie", async () => {
    process.env.GITHUB_CLIENT_ID = "client-id";
    process.env.GITHUB_CLIENT_SECRET = "client-secret";
    const app = await buildApp();

    const response = await app.inject({ method: "GET", url: "/v1/auth/github" });

    expect(response.statusCode).toBe(302);
    const location = response.headers.location;
    expect(location).toEqual(expect.stringContaining("https://github.com/login/oauth/authorize"));

    const state = new URL(location as string).searchParams.get("state");
    expect(state).toMatch(/^eyJ/);
    expect(state?.split(".")).toHaveLength(3);
    const setCookie = String(response.headers["set-cookie"]);
    const cookieValue = setCookie.split(";", 1)[0].split("=", 2)[1];
    expect(setCookie).toEqual(expect.stringContaining("unforgit_login_binding="));
    expect(cookieValue).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(cookieValue).not.toBe(state);
    expect(setCookie).toEqual(
      expect.stringContaining("Path=/v1/auth/github/callback"),
    );
    expect(setCookie).toEqual(expect.stringContaining("HttpOnly"));
    expect(setCookie).toEqual(expect.stringContaining("SameSite=Lax"));

    await app.close();
  });

  it("rejects GitHub OAuth callbacks without a valid signed state", async () => {
    process.env.GITHUB_CLIENT_ID = "client-id";
    process.env.GITHUB_CLIENT_SECRET = "client-secret";
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const app = await buildApp();

    const response = await app.inject({
      method: "GET",
      url: "/v1/auth/github/callback?code=abc&state=tampered-state",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ message: "Invalid OAuth state" });
    expect(response.headers["set-cookie"]).toEqual(
      expect.stringContaining("unforgit_login_binding=; Max-Age=0"),
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    await app.close();
  });

  it("rejects a valid OAuth state token from a browser that did not initiate the flow", async () => {
    process.env.GITHUB_CLIENT_ID = "client-id";
    process.env.GITHUB_CLIENT_SECRET = "client-secret";
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("GitHub token exchange must not run"));
    const app = await buildApp();
    const authResponse = await app.inject({ method: "GET", url: "/v1/auth/github" });
    const state = new URL(authResponse.headers.location as string).searchParams.get("state");

    const response = await app.inject({
      method: "GET",
      url: `/v1/auth/github/callback?code=abc&state=${state}`,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ message: "Invalid OAuth state" });
    expect(fetchSpy).not.toHaveBeenCalled();

    await app.close();
  });

  it("does not mutate repository access after an incomplete GitHub refresh", async () => {
    process.env.GITHUB_CLIENT_ID = "client-id";
    process.env.GITHUB_CLIENT_SECRET = "client-secret";
    process.env.JWT_SECRET = "test-secret";
    const store = {
      upsertUser: vi.fn(),
      syncUserRepoAccess: vi.fn(),
      upsertRepoAccess: vi.fn(),
    } as unknown as RemoteStore & {
      upsertUser: ReturnType<typeof vi.fn>;
      syncUserRepoAccess: ReturnType<typeof vi.fn>;
      upsertRepoAccess: ReturnType<typeof vi.fn>;
    };
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "github-token" })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 123,
            login: "octocat",
            name: "Octo Cat",
            email: "octocat@example.com",
            avatar_url: "https://example.com/avatar.png",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(
            Array.from({ length: 100 }, (_, index) => ({
              id: index + 1,
              full_name: `allowed-org/repo-${index + 1}`,
              owner: { login: "allowed-org" },
              name: `repo-${index + 1}`,
              permissions: { admin: false, push: true, pull: true },
            })),
          ),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response("upstream failure", { status: 503 }));
    const app = await buildApp(store);
    const authResponse = await app.inject({ method: "GET", url: "/v1/auth/github" });
    const state = new URL(authResponse.headers.location as string).searchParams.get("state");
    const cookie = String(authResponse.headers["set-cookie"]).split(";", 1)[0];

    const response = await app.inject({
      method: "GET",
      url: `/v1/auth/github/callback?code=abc&state=${state}`,
      headers: { cookie },
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toContain("error=Failed%20to%20fetch%20GitHub%20repositories");
    expect(store.upsertUser).not.toHaveBeenCalled();
    expect(store.syncUserRepoAccess).not.toHaveBeenCalled();
    expect(store.upsertRepoAccess).not.toHaveBeenCalled();

    await app.close();
  });

  it.each([
    ["token exchange", 0],
    ["user profile", 1],
    ["repository list", 2],
  ])(
    "fails the GitHub OAuth callback instead of hanging when the %s request stalls",
    async (_stage, stallAt) => {
      process.env.GITHUB_CLIENT_ID = "client-id";
      process.env.GITHUB_CLIENT_SECRET = "client-secret";
      process.env.JWT_SECRET = "test-secret";
      const store = {
        upsertUser: vi.fn(),
        syncUserRepoAccess: vi.fn(),
      } as unknown as RemoteStore & {
        upsertUser: ReturnType<typeof vi.fn>;
        syncUserRepoAccess: ReturnType<typeof vi.fn>;
      };
      const timeoutSpy = vi
        .spyOn(AbortSignal, "timeout")
        .mockImplementation(() =>
          AbortSignal.abort(new DOMException("The operation timed out.", "TimeoutError")),
        );
      const responses = [
        () => new Response(JSON.stringify({ access_token: "github-token" })),
        () =>
          new Response(
            JSON.stringify({ id: 123, login: "octocat", name: null, email: null, avatar_url: "" }),
          ),
        () => new Response(JSON.stringify([])),
      ];
      let call = 0;
      vi.spyOn(globalThis, "fetch").mockImplementation((_input, init) => {
        const index = call++;
        if (index !== stallAt) return Promise.resolve(responses[index]());
        // Simulate a GitHub request that never answers: settle only on abort.
        return new Promise<Response>((_resolve, reject) => {
          const signal = init?.signal;
          if (!signal) return;
          if (signal.aborted) return reject(signal.reason);
          signal.addEventListener("abort", () => reject(signal.reason), { once: true });
        });
      });
      const app = await buildApp(store);
      const authResponse = await app.inject({ method: "GET", url: "/v1/auth/github" });
      const state = new URL(authResponse.headers.location as string).searchParams.get("state");
      const cookie = String(authResponse.headers["set-cookie"]).split(";", 1)[0];

      const response = await app.inject({
        method: "GET",
        url: `/v1/auth/github/callback?code=abc&state=${state}`,
        headers: { cookie },
      });

      expect(response.statusCode).toBe(302);
      expect(response.headers.location).toContain("/auth/callback?error=");
      expect(timeoutSpy).toHaveBeenCalledWith(expect.any(Number));
      for (const [ms] of timeoutSpy.mock.calls) {
        expect(ms).toBeGreaterThan(0);
        expect(ms).toBeLessThanOrEqual(30_000);
      }
      expect(store.upsertUser).not.toHaveBeenCalled();
      expect(store.syncUserRepoAccess).not.toHaveBeenCalled();

      await app.close();
    },
    3_000,
  );

  it("replaces stale repository access after a complete GitHub refresh", async () => {
    process.env.GITHUB_CLIENT_ID = "client-id";
    process.env.GITHUB_CLIENT_SECRET = "client-secret";
    process.env.JWT_SECRET = "test-secret";
    const user = {
      id: "user-id",
      githubId: 123,
      githubLogin: "octocat",
      isAdmin: false,
    };
    const store = {
      upsertUser: vi.fn().mockResolvedValue(user),
      syncUserRepoAccess: vi.fn().mockResolvedValue(undefined),
      upsertRepoAccess: vi.fn(),
    } as unknown as RemoteStore & {
      upsertUser: ReturnType<typeof vi.fn>;
      syncUserRepoAccess: ReturnType<typeof vi.fn>;
      upsertRepoAccess: ReturnType<typeof vi.fn>;
    };
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "github-token" })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 123,
            login: "octocat",
            name: "Octo Cat",
            email: "octocat@example.com",
            avatar_url: "https://example.com/avatar.png",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 1,
              full_name: "Allowed-Org/Allowed-Repo",
              owner: { login: "Allowed-Org" },
              name: "Allowed-Repo",
              permissions: { admin: false, push: true, pull: true },
            },
          ]),
          { status: 200 },
        ),
      );
    const app = await buildApp(store);
    const authResponse = await app.inject({ method: "GET", url: "/v1/auth/github" });
    const state = new URL(authResponse.headers.location as string).searchParams.get("state");
    const cookie = String(authResponse.headers["set-cookie"]).split(";", 1)[0];

    const response = await app.inject({
      method: "GET",
      url: `/v1/auth/github/callback?code=abc&state=${state}`,
      headers: { cookie },
    });

    expect(response.statusCode).toBe(302);
    const redirect = new URL(response.headers.location as string);
    expect(redirect.pathname).toBe("/auth/callback");
    expect(redirect.searchParams.get("token")).toBeNull();
    expect(new URLSearchParams(redirect.hash.slice(1)).get("token")).toMatch(/^eyJ/);
    expect(response.headers["set-cookie"]).toEqual(
      expect.stringContaining("unforgit_login_binding=; Max-Age=0"),
    );
    expect(store.syncUserRepoAccess).toHaveBeenCalledWith("user-id", [
      {
        orgId: "Allowed-Org",
        repoId: "Allowed-Repo",
        permission: "write",
      },
    ]);
    expect(store.upsertRepoAccess).not.toHaveBeenCalled();

    await app.close();
  });

  it("returns a bad request instead of crashing when creating a user API key without a body", async () => {
    process.env.JWT_SECRET = "test-secret";
    const store = {
      createApiKeyForUser: vi.fn(),
    } as unknown as RemoteStore & {
      createApiKeyForUser: ReturnType<typeof vi.fn>;
    };
    const token = await signUserToken();
    const app = await buildApp(store);

    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/me/keys",
      headers: {
        authorization: `Bearer ${token}`,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      message: "name and orgId are required",
    });
    expect(store.createApiKeyForUser).not.toHaveBeenCalled();

    await app.close();
  });

  it("rejects user API keys scoped to a repository the user cannot access", async () => {
    process.env.JWT_SECRET = "test-secret";
    const store = {
      getUserRepoAccess: vi.fn().mockResolvedValue([
        { orgId: "allowed-org", repoId: "allowed-repo" },
      ]),
      createApiKeyForUser: vi.fn(),
    } as unknown as RemoteStore & {
      getUserRepoAccess: ReturnType<typeof vi.fn>;
      createApiKeyForUser: ReturnType<typeof vi.fn>;
    };
    const token = await signUserToken();
    const app = await buildApp(store);

    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/me/keys",
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        name: "unauthorized-key",
        orgId: "victim-org",
        repoId: "private-repo",
      },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({
      message: "Repository access required",
    });
    expect(store.createApiKeyForUser).not.toHaveBeenCalled();

    await app.close();
  });

  it("rejects write-capable API keys for read-only repository access", async () => {
    process.env.JWT_SECRET = "test-secret";
    const store = {
      getUserRepoAccess: vi.fn().mockResolvedValue([
        { orgId: "allowed-org", repoId: "allowed-repo", permission: "read" },
      ]),
      createApiKeyForUser: vi.fn(),
    } as unknown as RemoteStore & {
      getUserRepoAccess: ReturnType<typeof vi.fn>;
      createApiKeyForUser: ReturnType<typeof vi.fn>;
    };
    const token = await signUserToken();
    const app = await buildApp(store);

    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/me/keys",
      headers: { authorization: String.fromCharCode(66, 101, 97, 114, 101, 114, 32) + token },
      payload: {
        name: "reader-key",
        orgId: "allowed-org",
        repoId: "allowed-repo",
      },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({
      message: "Repository write access required",
    });
    expect(store.createApiKeyForUser).not.toHaveBeenCalled();

    await app.close();
  });

  it("rejects organization-wide user API keys", async () => {
    process.env.JWT_SECRET = "test-secret";
    const store = {
      getUserRepoAccess: vi.fn(),
      createApiKeyForUser: vi.fn(),
    } as unknown as RemoteStore & {
      getUserRepoAccess: ReturnType<typeof vi.fn>;
      createApiKeyForUser: ReturnType<typeof vi.fn>;
    };
    const token = await signUserToken();
    const app = await buildApp(store);

    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/me/keys",
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: { name: "org-key", orgId: "allowed-org" },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      message: "repoId is required for user API keys",
    });
    expect(store.getUserRepoAccess).not.toHaveBeenCalled();
    expect(store.createApiKeyForUser).not.toHaveBeenCalled();

    await app.close();
  });

  it("creates a user API key for an authorized repository", async () => {
    process.env.JWT_SECRET = "test-secret";
    const store = {
      getUserRepoAccess: vi.fn().mockResolvedValue([
        { orgId: "allowed-org", repoId: "allowed-repo", permission: "write" },
      ]),
      createApiKeyForUserWithWriteAccess: vi.fn().mockResolvedValue({
        id: "key-id",
        key: "hk_secret",
        name: "authorized-key",
        label: null,
        orgId: "allowed-org",
        repoId: "allowed-repo",
      }),
    } as unknown as RemoteStore & {
      getUserRepoAccess: ReturnType<typeof vi.fn>;
      createApiKeyForUserWithWriteAccess: ReturnType<typeof vi.fn>;
    };
    const token = await signUserToken();
    const app = await buildApp(store);

    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/me/keys",
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        name: "authorized-key",
        orgId: "Allowed-Org",
        repoId: "Allowed-Repo",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(store.createApiKeyForUserWithWriteAccess).toHaveBeenCalledWith(
      "authorized-key",
      "Allowed-Org",
      "Allowed-Repo",
      "user-id",
      "user-id",
      undefined
    );

    await app.close();
  });

  it.each([
    "/v1/auth/me/logs?until=not-a-date",
    "/v1/auth/me/logs/repo/allowed-org/allowed-repo?limit=0&offset=-1",
  ])(
    "rejects invalid user log filters before querying logs: %s",
    async (url) => {
      process.env.JWT_SECRET = "test-secret";
      const store = {
        getUserApiKeys: vi.fn().mockResolvedValue([
          { id: "key-id", orgId: "allowed-org", repoId: "allowed-repo" },
        ]),
        getApiKeyLogs: vi.fn(),
        countApiKeyLogs: vi.fn(),
      } as unknown as RemoteStore & {
        getUserApiKeys: ReturnType<typeof vi.fn>;
        getApiKeyLogs: ReturnType<typeof vi.fn>;
        countApiKeyLogs: ReturnType<typeof vi.fn>;
      };
      const token = await signUserToken();
      const app = await buildApp(store);

      const response = await app.inject({
        method: "GET",
        url,
        headers: { authorization: `Bearer ${token}` },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ error: "Bad Request" });
      expect(store.getUserApiKeys).not.toHaveBeenCalled();
      expect(store.getApiKeyLogs).not.toHaveBeenCalled();
      expect(store.countApiKeyLogs).not.toHaveBeenCalled();

      await app.close();
    },
  );

  it("does not report success when account deletion fails", async () => {
    process.env.JWT_SECRET = "test-secret";
    const store = {
      getUserById: vi.fn().mockResolvedValue({ id: "user-id" }),
      deleteUser: vi.fn().mockResolvedValue(false),
    } as unknown as RemoteStore & {
      getUserById: ReturnType<typeof vi.fn>;
      deleteUser: ReturnType<typeof vi.fn>;
    };
    const token = await signUserToken();
    const app = await buildApp(store);

    const response = await app.inject({
      method: "DELETE",
      url: "/v1/auth/delete-account",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toMatchObject({
      success: false,
      message: "Failed to delete account",
    });

    await app.close();
  });
});
