import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/api-proxy", () => import("../../lib/api-proxy"));
vi.mock("@/lib/api-key-scope", () => import("../../lib/api-key-scope"));

import { PATCH as patchKey, DELETE as deleteKey } from "../../app/api/keys/[id]/route";
import { GET as listKeys, POST as createKey } from "../../app/api/keys/route";
import { GET as getLogs } from "../../app/api/logs/route";
import { GET as getCandidates } from "../../app/api/repo/[org]/[repo]/consolidation/candidates/route";
import { POST as executeConsolidation } from "../../app/api/repo/[org]/[repo]/consolidation/execute/route";
import { GET as getHistory } from "../../app/api/repo/[org]/[repo]/consolidation/history/route";
import { GET as getGraph } from "../../app/api/repo/[org]/[repo]/graph/route";
import { GET as listRepoKeys, POST as createRepoKey } from "../../app/api/repo/[org]/[repo]/keys/route";
import { GET as getLinks } from "../../app/api/repo/[org]/[repo]/links/route";
import { GET as getRepoLogs } from "../../app/api/repo/[org]/[repo]/logs/route";
import { GET as getMemories } from "../../app/api/repo/[org]/[repo]/memories/route";
import { GET as getActivity } from "../../app/api/repo/[org]/[repo]/stats/activity/route";
import { GET as getStats } from "../../app/api/repo/[org]/[repo]/stats/route";
import { GET as getStatsTags } from "../../app/api/repo/[org]/[repo]/stats/tags/route";
import { GET as getTimeline } from "../../app/api/repo/[org]/[repo]/timeline/route";
import { GET as listRepos } from "../../app/api/repos/route";
import { DELETE as deleteAccount } from "../../app/api/settings/delete/route";
import { PATCH as toggleAdmin } from "../../app/api/users/[id]/admin/route";
import { POST as createUserKey } from "../../app/api/users/[id]/api-keys/route";
import { GET as getUser, DELETE as deleteUser } from "../../app/api/users/[id]/route";
import { GET as listUsers } from "../../app/api/users/route";

type Handler = (request: NextRequest, context: never) => Promise<Response>;

function req(method = "GET", body?: unknown) {
  return new NextRequest("http://localhost/api/x", {
    method,
    headers: { Authorization: "Bearer test-token", "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const repoCtx = () => ({ params: Promise.resolve({ org: "acme", repo: "app" }) });
const idCtx = () => ({ params: Promise.resolve({ id: "key-1" }) });
const noCtx = () => ({});

const handlers: Array<[string, Handler, () => NextRequest, () => unknown]> = [
  ["PATCH /api/keys/:id", patchKey as Handler, () => req("PATCH", {}), idCtx],
  ["DELETE /api/keys/:id", deleteKey as Handler, () => req("DELETE"), idCtx],
  ["GET /api/keys", listKeys as Handler, () => req(), noCtx],
  ["POST /api/keys", createKey as Handler, () => req("POST", { name: "k" }), noCtx],
  ["GET /api/logs", getLogs as Handler, () => req(), noCtx],
  ["GET consolidation/candidates", getCandidates as Handler, () => req(), repoCtx],
  ["POST consolidation/execute", executeConsolidation as Handler, () => req("POST", { sourceIds: ["a", "b"] }), repoCtx],
  ["GET consolidation/history", getHistory as Handler, () => req(), repoCtx],
  ["GET graph", getGraph as Handler, () => req(), repoCtx],
  ["GET repo keys", listRepoKeys as Handler, () => req(), repoCtx],
  ["POST repo keys", createRepoKey as Handler, () => req("POST", { name: "k" }), repoCtx],
  ["GET links", getLinks as Handler, () => req(), repoCtx],
  ["GET repo logs", getRepoLogs as Handler, () => req(), repoCtx],
  ["GET memories", getMemories as Handler, () => req(), repoCtx],
  ["GET stats/activity", getActivity as Handler, () => req(), repoCtx],
  ["GET stats", getStats as Handler, () => req(), repoCtx],
  ["GET stats/tags", getStatsTags as Handler, () => req(), repoCtx],
  ["GET timeline", getTimeline as Handler, () => req(), repoCtx],
  ["GET /api/repos", listRepos as Handler, () => req(), noCtx],
  ["DELETE /api/settings/delete", deleteAccount as Handler, () => req("DELETE"), noCtx],
  ["PATCH /api/users/:id/admin", toggleAdmin as Handler, () => req("PATCH"), idCtx],
  ["POST /api/users/:id/api-keys", createUserKey as Handler, () => req("POST", { name: "k" }), idCtx],
  ["GET /api/users/:id", getUser as Handler, () => req(), idCtx],
  ["DELETE /api/users/:id", deleteUser as Handler, () => req("DELETE"), idCtx],
  ["GET /api/users", listUsers as Handler, () => req(), noCtx],
];

let fetchMock: ReturnType<typeof vi.fn>;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("admin server routes bound every upstream API call", () => {
  beforeEach(() => {
    fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({ memories: [], links: [], repos: [], keys: [], users: [], logs: [], dailyCounts: [], hourlyCounts: [], weeklyTrend: [] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
  });

  it.each(handlers)("%s passes an abort signal to fetch", async (_name, handler, makeReq, makeCtx) => {
    await handler(makeReq(), makeCtx() as never);
    expect(fetchMock).toHaveBeenCalled();
    for (const call of fetchMock.mock.calls) {
      const init = call[1] as RequestInit | undefined;
      expect(init?.signal).toBeInstanceOf(AbortSignal);
    }
  });
});

describe("admin proxy against a stalled API", () => {
  it("returns 504 instead of hanging when the upstream never answers", async () => {
    const realTimeout = AbortSignal.timeout.bind(AbortSignal);
    vi.spyOn(AbortSignal, "timeout").mockImplementation(() => realTimeout(20));
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => reject(init.signal!.reason));
          }),
      ),
    );

    const started = Date.now();
    const res = await getMemories(req(), repoCtx());
    expect(Date.now() - started).toBeLessThan(2000);
    expect(res.status).toBe(504);
  });
});
