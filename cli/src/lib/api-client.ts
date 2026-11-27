import { readCredentials } from "./config-dir";
import { envConfig } from "./env";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly issues?: Array<{ path: string; message: string }>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class NotLoggedInError extends Error {
  constructor() {
    super("Not logged in. Run `nvault login` first.");
    this.name = "NotLoggedInError";
  }
}

/** Site origin (no path) derived from an API base URL such as `https://host/api/v1`. */
export function siteOriginFromApiBaseUrl(apiBaseUrl: string): string {
  return new URL(apiBaseUrl).origin;
}

function isLoopbackOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  } catch {
    return false;
  }
}

/**
 * Older deployments returned localhost device links when NEXT_PUBLIC_APP_URL was unset.
 * Rewrite using the API URL the user actually passed to `nvault login`.
 */
export function fixDeviceVerificationUris<T extends {
  verification_uri: string;
  verification_uri_complete: string;
  user_code: string;
}>(started: T, apiBaseUrl: string): T {
  const serverOrigin = (() => {
    try {
      return new URL(started.verification_uri).origin;
    } catch {
      return "";
    }
  })();
  if (!isLoopbackOrigin(serverOrigin)) return started;
  const siteOrigin = siteOriginFromApiBaseUrl(apiBaseUrl);
  const verificationUri = `${siteOrigin}/device`;
  return {
    ...started,
    verification_uri: verificationUri,
    verification_uri_complete: `${verificationUri}?code=${encodeURIComponent(started.user_code)}`,
  };
}

/** Trailing-slash-trimmed base URL, with `/api/v1` appended if the user passed a bare origin. */
export function normalizeApiBaseUrl(raw: string): string {
  const trimmed = raw.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    const path = parsed.pathname.replace(/\/+$/, "");
    if (/\/api\/v\d+$/i.test(path)) {
      return `${parsed.origin}${path}`;
    }
    return `${parsed.origin}/api/v1`;
  } catch {
    let url = withScheme.replace(/\/+$/, "");
    if (!/\/api\/v\d+$/i.test(url)) url = `${url}/api/v1`;
    return url;
  }
}

interface Resolved {
  baseUrl: string;
  token: string;
}

/** Env vars win over the stored file (the CI / ephemeral-shell path). */
function resolveAuth(): Resolved {
  const creds = readCredentials();
  const envToken = envConfig.token();
  const envApiUrl = envConfig.apiUrl();
  const token = envToken ?? creds?.token;
  const rawBase = envApiUrl ?? creds?.apiBaseUrl;
  if (!token || !rawBase) throw new NotLoggedInError();
  return {
    token,
    baseUrl: envApiUrl ? normalizeApiBaseUrl(rawBase) : rawBase,
  };
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

async function rawRequest<T>(
  baseUrl: string,
  path: string,
  options: RequestOptions,
  token?: string,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    throw new ApiError(0, `Could not reach ${baseUrl} — ${(err as Error).message}`);
  }

  if (res.status === 204) return undefined as T;
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson
    ? ((await res.json().catch(() => undefined)) as Record<string, unknown> | undefined)
    : undefined;

  if (!res.ok) {
    const message = (data?.message as string) ?? `${res.status} ${res.statusText}`;
    const method = options.method ?? "GET";
    throw new ApiError(
      res.status,
      `${message} (${method} ${path})`,
      data?.issues as Array<{ path: string; message: string }> | undefined,
    );
  }
  return data as T;
}

/** Authenticated request using the stored token. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { baseUrl, token } = resolveAuth();
  return rawRequest<T>(baseUrl, path, options, token);
}

/** One-off authenticated request with an explicit base URL + token (used by `login`). */
export async function apiRequestWith<T>(
  baseUrl: string,
  token: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  return rawRequest<T>(baseUrl, path, options, token);
}
