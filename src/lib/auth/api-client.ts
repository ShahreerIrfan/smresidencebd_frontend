/**
 * Browser API client.
 *
 * The short-lived access token lives only in memory (never localStorage).
 * The long-lived refresh token is an HttpOnly cookie the browser sends to
 * /auth/refresh/. On a 401 we refresh once (shared by concurrent calls) and
 * retry the original request a single time.
 */

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, data: unknown) {
    super(messageFrom(data) ?? `Request failed (${status})`);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function messageFrom(data: unknown): string | null {
  if (data && typeof data === "object" && "detail" in data) {
    const detail = (data as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
  }
  return null;
}

export type ApiClientOptions = {
  baseUrl: string;
  fetchImpl?: typeof fetch;
  /** Called when the session can no longer be refreshed. */
  onSessionExpired?: () => void;
};

export function createApiClient(options: ApiClientOptions) {
  const doFetch: typeof fetch = (...args) =>
    (options.fetchImpl ?? fetch)(...args);
  let accessToken: string | null = null;
  let refreshing: Promise<string | null> | null = null;

  const url = (path: string) =>
    `${options.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  async function parse(res: Response): Promise<unknown> {
    if (res.status === 204) return null;
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  async function refresh(): Promise<string | null> {
    refreshing ??= (async () => {
      try {
        const res = await doFetch(url("/auth/refresh/"), {
          method: "POST",
          credentials: "include",
        });
        if (!res.ok) return null;
        const data = (await parse(res)) as { access?: string } | null;
        accessToken = data?.access ?? null;
        return accessToken;
      } catch {
        return null;
      } finally {
        refreshing = null;
      }
    })();
    return refreshing;
  }

  async function send(path: string, init: RequestInit): Promise<Response> {
    const headers = new Headers(init.headers);
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
    if (init.body && !(init.body instanceof FormData)) {
      if (!headers.has("Content-Type"))
        headers.set("Content-Type", "application/json");
    }
    return doFetch(url(path), { ...init, headers, credentials: "include" });
  }

  async function request<T = unknown>(
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    let res = await send(path, init);

    if (res.status === 401 && !path.startsWith("/auth/")) {
      const token = await refresh();
      if (token) {
        res = await send(path, init);
      } else {
        accessToken = null;
        options.onSessionExpired?.();
      }
    }

    const data = await parse(res);
    if (!res.ok) throw new ApiError(res.status, data);
    return data as T;
  }

  const json = (body: unknown) =>
    body === undefined ? undefined : JSON.stringify(body);

  return {
    request,
    get: <T>(path: string) => request<T>(path),
    post: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: "POST", body: json(body) }),
    patch: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: "PATCH", body: json(body) }),
    delete: <T = null>(path: string) => request<T>(path, { method: "DELETE" }),

    setAccessToken(token: string | null) {
      accessToken = token;
    },
    getAccessToken: () => accessToken,
    /** Try to restore a session from the refresh cookie. */
    restoreSession: refresh,
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
