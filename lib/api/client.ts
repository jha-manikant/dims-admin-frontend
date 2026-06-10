import type { ApiErrorBody, ApiValidationIssue } from "./types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";

/**
 * Typed error thrown for any non-2xx response. Carries the backend's stable
 * error `code`, the human message, the `requestId` (for support), and any
 * structured `details` (e.g. Zod `issues`).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;
  readonly details?: ApiErrorBody["details"];

  constructor(status: number, body: Partial<ApiErrorBody>) {
    super(body.message ?? `Request failed (${status})`);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code ?? "UNKNOWN";
    this.requestId = body.requestId;
    this.details = body.details;
  }

  get issues(): ApiValidationIssue[] {
    return this.details?.issues ?? [];
  }
}

/**
 * Subscribers notified when any request returns 401 UNAUTHORIZED, so the auth
 * layer can clear state and redirect to /login. Decoupled from React so the
 * fetch wrapper has no provider dependency.
 */
type UnauthorizedHandler = () => void;
const unauthorizedHandlers = new Set<UnauthorizedHandler>();

export function onUnauthorized(handler: UnauthorizedHandler): () => void {
  unauthorizedHandlers.add(handler);
  return () => unauthorizedHandlers.delete(handler);
}

function notifyUnauthorized() {
  unauthorizedHandlers.forEach((h) => h());
}

interface RequestOptions {
  /** Query-string params; undefined/null values are skipped. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Suppress the global onUnauthorized broadcast (used by the login flow). */
  skipAuthRedirect?: boolean;
  signal?: AbortSignal;
}

function buildUrl(
  path: string,
  query?: RequestOptions["query"]
): string {
  const url = new URL(
    `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`
  );
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options: RequestOptions = {}
): Promise<T> {
  const res = await fetch(buildUrl(path, options.query), {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: options.signal,
  });

  if (res.status === 204) return undefined as T;

  let payload: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const errorBody = (payload ?? {}) as Partial<ApiErrorBody>;
    if (res.status === 401 && !options.skipAuthRedirect) {
      notifyUnauthorized();
    }
    throw new ApiError(res.status, errorBody);
  }

  return payload as T;
}

export const apiGet = <T>(path: string, options?: RequestOptions) =>
  request<T>("GET", path, undefined, options);

export const apiPost = <T>(
  path: string,
  body?: unknown,
  options?: RequestOptions
) => request<T>("POST", path, body, options);

export const apiPatch = <T>(
  path: string,
  body?: unknown,
  options?: RequestOptions
) => request<T>("PATCH", path, body, options);

export const apiPut = <T>(
  path: string,
  body?: unknown,
  options?: RequestOptions
) => request<T>("PUT", path, body, options);

export const apiDelete = <T>(path: string, options?: RequestOptions) =>
  request<T>("DELETE", path, undefined, options);
