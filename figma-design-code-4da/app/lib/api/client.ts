import { API_BASE, API_ROUTES } from "./routes";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function parseApiError(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status})`;
  let code: string | undefined;
  try {
    const body = await response.json();
    message = body.detail || body.message || body.title || message;
    code = body.code;
  } catch {
    // Non-JSON response body
  }
  return new ApiError(message, response.status, code);
}

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function readCsrfCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCsrfCookie();
  if (existing) return existing;
  await fetch(`${API_BASE}${API_ROUTES.auth.csrf}`, { credentials: "include" });
  return readCsrfCookie();
}

async function sendRequest(
  path: string,
  init: RequestInit = {},
  retried = false,
): Promise<Response> {
  const method = (init.method || "GET").toUpperCase();
  const headers: Record<string, string> = {
    ...((init.headers as Record<string, string>) || {}),
  };

  if (UNSAFE_METHODS.has(method)) {
    const token = await ensureCsrfToken();
    if (token) {
      headers["X-XSRF-TOKEN"] = token;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (response.status === 403 && UNSAFE_METHODS.has(method) && !retried) {
    const err = await parseApiError(response.clone());
    if (err.code === "CSRF_INVALID") {
      await fetch(`${API_BASE}${API_ROUTES.auth.csrf}`, { credentials: "include" });
      return sendRequest(path, init, true);
    }
    throw err;
  }

  if (!response.ok) {
    throw await parseApiError(response);
  }
  return response;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await sendRequest(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  if (response.status === 204) return undefined as T;
  return response.json();
}

export async function apiForm<T>(path: string, form: FormData): Promise<T> {
  const response = await sendRequest(path, { method: "POST", body: form });
  return response.json();
}

export async function apiBlob(path: string): Promise<Blob> {
  const response = await sendRequest(path);
  return response.blob();
}

export function cleanParams(
  params: Record<string, string | number | boolean | undefined>,
): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") search.set(k, String(v));
  });
  return search.toString();
}
