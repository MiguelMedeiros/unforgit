import type { FastifyPluginAsync } from "fastify";
import { timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { RemoteStore } from "unforgit-db";

interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string;
}

interface GitHubRepo {
  id: number;
  full_name: string;
  owner: {
    login: string;
  };
  name: string;
  permissions?: {
    admin: boolean;
    push: boolean;
    pull: boolean;
  };
}

interface CallbackQuery {
  code: string;
  state?: string;
}

const LOGIN_BINDING_COOKIE = "unforgit_login_binding";
const LOGIN_BINDING_COOKIE_PATH = "/v1/auth/github/callback";

function useSecureOAuthCookie(): boolean {
  const callbackUrl = process.env.GITHUB_CALLBACK_URL;
  if (callbackUrl) {
    try {
      return new URL(callbackUrl).protocol === "https:";
    } catch {
      return process.env.NODE_ENV === "production";
    }
  }

  return process.env.NODE_ENV === "production";
}

function loginBindingCookie(value: string, maxAge: number): string {
  const secure = useSecureOAuthCookie() ? "; Secure" : "";
  return `${LOGIN_BINDING_COOKIE}=${value}; Max-Age=${maxAge}; Path=${LOGIN_BINDING_COOKIE_PATH}; HttpOnly; SameSite=Lax${secure}`;
}

function readLoginBindingCookie(cookieHeader: string | undefined): string | undefined {
  if (!cookieHeader) return undefined;

  for (const part of cookieHeader.split(";")) {
    const cookie = part.trim();
    if (cookie.startsWith(`${LOGIN_BINDING_COOKIE}=`)) {
      return cookie.slice(LOGIN_BINDING_COOKIE.length + 1);
    }
  }

  return undefined;
}

function getOAuthStateSecret(): Uint8Array {
  const secret = process.env.GITHUB_CLIENT_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("GITHUB_CLIENT_SECRET or JWT_SECRET environment variable is required");
  }
  return new TextEncoder().encode(secret);
}

async function createOAuthState(nonce: string): Promise<string> {
  return new SignJWT({ nonce })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getOAuthStateSecret());
}

async function verifyOAuthState(
  state: string | undefined,
  loginBinding: string | undefined,
): Promise<boolean> {
  if (!state || !loginBinding) return false;

  try {
    const { payload } = await jwtVerify(state, getOAuthStateSecret());
    if (typeof payload.nonce !== "string" || payload.nonce.length !== loginBinding.length) {
      return false;
    }
    return timingSafeEqual(
      new TextEncoder().encode(loginBinding),
      new TextEncoder().encode(payload.nonce),
    );
  } catch {
    return false;
  }
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is required");
  }
  return new TextEncoder().encode(secret);
}

async function createUserToken(user: {
  id: string;
  githubId: number;
  githubLogin: string;
  isAdmin: boolean;
}): Promise<string> {
  const secret = getJwtSecret();
  return new SignJWT({
    sub: user.id,
    githubId: user.githubId,
    githubLogin: user.githubLogin,
    isAdmin: user.isAdmin,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

function parsePositiveInteger(value: string | undefined): number | undefined {
  if (value === undefined || !/^\d+$/.test(value)) return undefined;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseNonNegativeInteger(value: string | undefined): number | undefined {
  if (value === undefined || !/^\d+$/.test(value)) return undefined;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

function parseOptionalDate(value: string | undefined): Date | null | undefined {
  if (value === undefined) return undefined;

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

interface LogQuery {
  operation?: string;
  since?: string;
  until?: string;
  limit?: string;
  offset?: string;
}

function parseLogQuery(query: LogQuery): {
  operation?: string;
  since?: Date;
  until?: Date;
  limit: number;
  offset: number;
} | null {
  const since = parseOptionalDate(query.since);
  const until = parseOptionalDate(query.until);
  const limit = query.limit ? parsePositiveInteger(query.limit) : 100;
  const offset = query.offset ? parseNonNegativeInteger(query.offset) : 0;

  if (since === null || until === null || limit === undefined || offset === undefined) {
    return null;
  }

  return { operation: query.operation, since, until, limit, offset };
}

export async function verifyUserToken(
  token: string
): Promise<{ id: string; githubId: number; githubLogin: string; isAdmin: boolean } | null> {
  try {
    const secret = getJwtSecret();
    const { payload } = await jwtVerify(token, secret);
    return {
      id: payload.sub as string,
      githubId: payload.githubId as number,
      githubLogin: payload.githubLogin as string,
      isAdmin: payload.isAdmin as boolean,
    };
  } catch {
    return null;
  }
}

// Bound outbound GitHub OAuth/API calls so a stalled upstream cannot hang the callback.
const GITHUB_REQUEST_TIMEOUT_MS = 10_000;

async function exchangeCodeForToken(code: string): Promise<string> {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("GitHub OAuth not configured");
  }

  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
    signal: AbortSignal.timeout(GITHUB_REQUEST_TIMEOUT_MS),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error_description || data.error);
  }

  return data.access_token;
}

async function getGitHubUser(accessToken: string): Promise<GitHubUser> {
  const response = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github.v3+json",
    },
    signal: AbortSignal.timeout(GITHUB_REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub user");
  }

  return response.json();
}

async function getGitHubUserRepos(accessToken: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const response = await fetch(
      `https://api.github.com/user/repos?per_page=${perPage}&page=${page}&affiliation=owner,collaborator,organization_member`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github.v3+json",
        },
        signal: AbortSignal.timeout(GITHUB_REQUEST_TIMEOUT_MS),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch GitHub repositories");
    }

    const pageRepos: GitHubRepo[] = await response.json();
    if (pageRepos.length === 0) break;

    repos.push(...pageRepos);

    if (pageRepos.length < perPage) break;
    page++;
  }

  return repos;
}

function getPermissionLevel(
  permissions?: GitHubRepo["permissions"]
): "admin" | "write" | "read" {
  if (!permissions) return "read";
  if (permissions.admin) return "admin";
  if (permissions.push) return "write";
  return "read";
}

export const authRoutes: FastifyPluginAsync<{ store: RemoteStore }> = async (
  app,
  { store }
) => {
  app.get(
    "/v1/auth/github",
    { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } },
    async (_request, reply) => {
      const clientId = process.env.GITHUB_CLIENT_ID;
      const clientSecret = process.env.GITHUB_CLIENT_SECRET || process.env.JWT_SECRET;
      const callbackUrl = process.env.GITHUB_CALLBACK_URL;

      if (!clientId || !clientSecret) {
        return reply.status(503).send({
          error: "Service Unavailable",
          message: "GitHub OAuth is not configured",
        });
      }

      const loginBinding = crypto.randomUUID();
      const state = await createOAuthState(loginBinding);
      const scope = "read:user,user:email,repo";

      const authUrl = new URL("https://github.com/login/oauth/authorize");
      authUrl.searchParams.set("client_id", clientId);
      authUrl.searchParams.set("scope", scope);
      authUrl.searchParams.set("state", state);
      if (callbackUrl) {
        authUrl.searchParams.set("redirect_uri", callbackUrl);
      }

      reply.header("Set-Cookie", loginBindingCookie(loginBinding, 600));
      return reply.redirect(authUrl.toString());
    }
  );

  app.get<{ Querystring: CallbackQuery }>(
    "/v1/auth/github/callback",
    { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const { code, state } = request.query;
      const loginBinding = readLoginBindingCookie(request.headers.cookie);
      reply.header("Set-Cookie", loginBindingCookie("", 0));

      if (!code) {
        return reply.status(400).send({
          error: "Bad Request",
          message: "Missing code parameter",
        });
      }

      if (!(await verifyOAuthState(state, loginBinding))) {
        return reply.status(400).send({
          error: "Bad Request",
          message: "Invalid OAuth state",
        });
      }

      try {
        const accessToken = await exchangeCodeForToken(code);
        const githubUser = await getGitHubUser(accessToken);
        const githubRepos = await getGitHubUserRepos(accessToken);

        const user = await store.upsertUser({
          githubId: githubUser.id,
          githubLogin: githubUser.login,
          name: githubUser.name,
          email: githubUser.email,
          avatarUrl: githubUser.avatar_url,
        });

        await store.syncUserRepoAccess(
          user.id,
          githubRepos.map((repo) => ({
            orgId: repo.owner.login,
            repoId: repo.name,
            permission: getPermissionLevel(repo.permissions),
          })),
        );

        const token = await createUserToken({
          id: user.id,
          githubId: user.githubId,
          githubLogin: user.githubLogin,
          isAdmin: user.isAdmin,
        });

        const adminUrl = process.env.ADMIN_DASHBOARD_URL || "http://localhost:3939";
        return reply.redirect(`${adminUrl}/auth/callback#token=${encodeURIComponent(token)}`);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        app.log.error(`GitHub OAuth error: ${message}`);

        const adminUrl = process.env.ADMIN_DASHBOARD_URL || "http://localhost:3939";
        return reply.redirect(`${adminUrl}/auth/callback?error=${encodeURIComponent(message)}`);
      }
    }
  );

  app.get(
    "/v1/auth/me",
    { config: { rateLimit: { max: 60, timeWindow: "1 minute" } } },
    async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Missing Authorization header",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Authorization header format",
      });
    }

    const payload = await verifyUserToken(token);

    if (!payload) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid or expired token",
      });
    }

    const user = await store.getUserById(payload.id);

    if (!user) {
      return reply.status(404).send({
        error: "Not Found",
        message: "User not found",
      });
    }

    const repoAccess = await store.getUserRepoAccess(user.id);

    return reply.send({
      id: user.id,
      githubId: user.githubId,
      githubLogin: user.githubLogin,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt.toISOString(),
      repos: repoAccess.map((r) => ({
        orgId: r.orgId,
        repoId: r.repoId,
        permission: r.permission,
      })),
    });
  });

  app.post("/v1/auth/logout", async (_request, reply) => {
    return reply.send({ success: true });
  });

  app.get(
    "/v1/auth/me/keys",
    { config: { rateLimit: { max: 60, timeWindow: "1 minute" } } },
    async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Missing Authorization header",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Authorization header format",
      });
    }

    const payload = await verifyUserToken(token);

    if (!payload) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid or expired token",
      });
    }

    const apiKeys = await store.getUserApiKeys(payload.id);

    return reply.send({
      keys: apiKeys.map((k) => ({
        id: k.id,
        key: `${k.key.slice(0, 7)}${"*".repeat(8)}${k.key.slice(-8)}`,
        name: k.name,
        label: k.label,
        orgId: k.orgId,
        repoId: k.repoId,
        isActive: k.isActive,
        createdAt: k.createdAt.toISOString(),
        lastUsedAt: k.lastUsedAt?.toISOString() ?? null,
      })),
    });
  });

  app.post<{
    Body: {
      name: string;
      orgId: string;
      repoId?: string;
      label?: string;
    };
  }>(
    "/v1/auth/me/keys",
    { config: { rateLimit: { max: 30, timeWindow: "1 minute" } } },
    async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Missing Authorization header",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Authorization header format",
      });
    }

    const payload = await verifyUserToken(token);

    if (!payload) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid or expired token",
      });
    }

    const { name, orgId, repoId, label } = request.body ?? {};

    if (!name || !orgId) {
      return reply.status(400).send({
        error: "Bad Request",
        message: "name and orgId are required",
      });
    }

    if (!repoId) {
      return reply.status(400).send({
        error: "Bad Request",
        message: "repoId is required for user API keys",
      });
    }

    const repoAccess = await store.getUserRepoAccess(payload.id);
    const normalizedOrgId = orgId.toLowerCase();
    const normalizedRepoId = repoId.toLowerCase();
    const matchingRepoAccess = repoAccess.find(
      (access) =>
        access.orgId.toLowerCase() === normalizedOrgId &&
        access.repoId.toLowerCase() === normalizedRepoId
    );

    if (!matchingRepoAccess) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "Repository access required",
      });
    }

    if (!["write", "admin"].includes(matchingRepoAccess.permission.toLowerCase())) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "Repository write access required",
      });
    }

    const apiKey = await store.createApiKeyForUserWithWriteAccess(
      name,
      orgId,
      repoId,
      payload.id,
      payload.id,
      label
    );

    if (!apiKey) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "Repository write access required",
      });
    }

    return reply.status(201).send({
      id: apiKey.id,
      key: apiKey.key,
      name: apiKey.name,
      label: apiKey.label,
      orgId: apiKey.orgId,
      repoId: apiKey.repoId,
    });
  });

  app.get<{
    Querystring: {
      operation?: string;
      since?: string;
      until?: string;
      limit?: string;
      offset?: string;
    };
  }>(
    "/v1/auth/me/logs",
    { config: { rateLimit: { max: 60, timeWindow: "1 minute" } } },
    async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Missing Authorization header",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Authorization header format",
      });
    }

    const payload = await verifyUserToken(token);

    if (!payload) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid or expired token",
      });
    }

    const query = request.query;
    const parsedQuery = parseLogQuery(query);

    if (!parsedQuery) {
      return reply.status(400).send({
        error: "Bad Request",
        message:
          "since and until must be valid dates, limit must be a positive integer, and offset must be a non-negative integer",
      });
    }

    const userApiKeys = await store.getUserApiKeys(payload.id);
    const apiKeyIds = userApiKeys.map((k) => k.id);

    if (apiKeyIds.length === 0) {
      return reply.send({ logs: [], total: 0 });
    }

    const filters = {
      apiKeyIds,
      ...parsedQuery,
    };

    try {
      const [logs, total] = await Promise.all([
        store.getApiKeyLogs(filters),
        store.countApiKeyLogs(filters),
      ]);

      return reply.send({ logs, total });
    } catch (error) {
      return reply.status(500).send({
        error: "Failed to fetch logs",
        details: error instanceof Error ? error.message : String(error),
      });
    }
  });

  app.get<{
    Params: { orgId: string; repoId: string };
    Querystring: {
      operation?: string;
      since?: string;
      until?: string;
      limit?: string;
      offset?: string;
    };
  }>(
    "/v1/auth/me/logs/repo/:orgId/:repoId",
    { config: { rateLimit: { max: 60, timeWindow: "1 minute" } } },
    async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Missing Authorization header",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Authorization header format",
      });
    }

    const payload = await verifyUserToken(token);

    if (!payload) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid or expired token",
      });
    }

    const query = request.query;
    const parsedQuery = parseLogQuery(query);

    if (!parsedQuery) {
      return reply.status(400).send({
        error: "Bad Request",
        message:
          "since and until must be valid dates, limit must be a positive integer, and offset must be a non-negative integer",
      });
    }

    const { orgId, repoId } = request.params;
    const userApiKeys = await store.getUserApiKeys(payload.id);
    const apiKeyIds = userApiKeys
      .filter((k) => k.orgId === orgId && k.repoId === repoId)
      .map((k) => k.id);

    if (apiKeyIds.length === 0) {
      return reply.send({ logs: [], total: 0 });
    }

    const filters = {
      apiKeyIds,
      orgId,
      repoId,
      ...parsedQuery,
    };

    try {
      const [logs, total] = await Promise.all([
        store.getApiKeyLogs(filters),
        store.countApiKeyLogs(filters),
      ]);

      return reply.send({ logs, total });
    } catch (error) {
      return reply.status(500).send({
        error: "Failed to fetch logs",
        details: error instanceof Error ? error.message : String(error),
      });
    }
  });

  app.delete(
    "/v1/auth/delete-account",
    { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } },
    async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Missing Authorization header",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Authorization header format",
      });
    }

    const payload = await verifyUserToken(token);

    if (!payload) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid or expired token",
      });
    }

    const user = await store.getUserById(payload.id);

    if (!user) {
      return reply.status(404).send({
        error: "Not Found",
        message: "User not found",
      });
    }

    const deleted = await store.deleteUser(user.id);

    if (!deleted) {
      return reply.status(500).send({
        success: false,
        error: "Internal Server Error",
        message: "Failed to delete account",
      });
    }

    return reply.send({ success: true, message: "Account deleted successfully" });
  });
};
