import type { ErrorOut } from "./schema";

/** Typed HTTP error carrying backend `{detail, field?}` payload (architecture.md §3). */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: string;
  readonly field?: string | null;

  constructor(status: number, detail: string, field?: string | null) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.field = field;
  }
}

function getCookie(name: string): string | null {
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const raw of parts) {
    const item = raw.trim();
    if (item.startsWith(prefix)) {
      return decodeURIComponent(item.slice(prefix.length));
    }
  }
  return null;
}

/** Ensure the Django CSRF cookie is set before any unsafe mutation. */
export async function ensureCsrf(): Promise<string> {
  let token = getCookie("csrftoken");
  if (!token) {
    await fetch("/api/v1/auth/csrf", { credentials: "same-origin" });
    token = getCookie("csrftoken") ?? "";
  }
  return token;
}

/**
 * Execute a same-origin `/api/v1` request with automatic CSRF injection and `ApiError` parsing.
 * Components must call resource modules in `src/api/*` rather than calling `fetch` directly.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    const csrf = await ensureCsrf();
    if (csrf) {
      headers.set("X-CSRFToken", csrf);
    }
  }

  const response = await fetch(path, {
    ...init,
    method,
    headers,
    credentials: "same-origin",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let body: unknown = null;
  const contentType = response.headers.get("Content-Type") ?? "";
  if (contentType.includes("application/json")) {
    body = await response.json();
  }

  if (!response.ok) {
    const err = (body ?? {}) as Partial<ErrorOut>;
    throw new ApiError(
      response.status,
      typeof err.detail === "string" && err.detail ? err.detail : `Request failed (${response.status})`,
      err.field ?? null,
    );
  }

  return body as T;
}
