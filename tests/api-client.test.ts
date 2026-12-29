import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, createApiClient } from "../src/lib/auth/api-client.ts";

type Call = { url: string; auth: string | null; method: string };

function mockFetch(handler: (call: Call) => Response) {
  const calls: Call[] = [];
  const impl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    const call = {
      url: String(input),
      auth: headers.get("Authorization"),
      method: init?.method ?? "GET",
    };
    calls.push(call);
    return handler(call);
  }) as typeof fetch;
  return { impl, calls };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

test("sends the bearer token", async () => {
  const { impl, calls } = mockFetch(() => json({ ok: true }));
  const api = createApiClient({ baseUrl: "http://x/api", fetchImpl: impl });
  api.setAccessToken("t1");
  await api.get("/me/dashboard/");
  assert.equal(calls[0].auth, "Bearer t1");
  assert.equal(calls[0].url, "http://x/api/me/dashboard/");
});

test("refreshes once on 401 and retries", async () => {
  let n = 0;
  const { impl, calls } = mockFetch((c) => {
    if (c.url.endsWith("/auth/refresh/")) return json({ access: "fresh" });
    return n++ === 0 ? json({ detail: "expired" }, 401) : json({ ok: 1 });
  });
  const api = createApiClient({ baseUrl: "http://x/api", fetchImpl: impl });
  api.setAccessToken("old");
  assert.deepEqual(await api.get("/me/dashboard/"), { ok: 1 });
  assert.equal(calls.at(-1)?.auth, "Bearer fresh");
  assert.equal(calls.filter((c) => c.url.endsWith("/refresh/")).length, 1);
});

test("concurrent 401s share one refresh", async () => {
  const { impl, calls } = mockFetch((c) => {
    if (c.url.endsWith("/auth/refresh/")) return json({ access: "fresh" });
    return c.auth === "Bearer fresh" ? json({ ok: 1 }) : json({}, 401);
  });
  const api = createApiClient({ baseUrl: "http://x/api", fetchImpl: impl });
  api.setAccessToken("old");
  await Promise.all([api.get("/a/"), api.get("/b/"), api.get("/c/")]);
  assert.equal(calls.filter((c) => c.url.endsWith("/refresh/")).length, 1);
});

test("expired session fires callback and throws", async () => {
  let expired = 0;
  const { impl } = mockFetch((c) =>
    c.url.endsWith("/auth/refresh/")
      ? json({ detail: "no" }, 401)
      : json({ detail: "nope" }, 401),
  );
  const api = createApiClient({
    baseUrl: "http://x/api",
    fetchImpl: impl,
    onSessionExpired: () => expired++,
  });
  await assert.rejects(api.get("/me/dashboard/"), (e: unknown) => {
    return e instanceof ApiError && e.status === 401;
  });
  assert.equal(expired, 1);
  assert.equal(api.getAccessToken(), null);
});

test("auth endpoints never trigger a refresh loop", async () => {
  const { impl, calls } = mockFetch(() => json({ detail: "bad" }, 401));
  const api = createApiClient({ baseUrl: "http://x/api", fetchImpl: impl });
  await assert.rejects(api.post("/auth/login/", { email: "a", password: "b" }));
  assert.equal(calls.length, 1);
});
