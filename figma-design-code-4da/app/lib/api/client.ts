import { API_BASE, API_ROUTES } from "./routes";

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
  ok?: boolean;
  code?: string;
}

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

const HTTP_ERROR_MESSAGES: Record<number, string> = {
  400: "Dữ liệu gửi lên không hợp lệ. Vui lòng kiểm tra lại thông tin.",
  401: "Phiên đăng nhập đã hết hạn hoặc chưa đăng nhập. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền truy cập hoặc thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu hoặc tài nguyên yêu cầu.",
  409: "Dữ liệu bị trùng lặp hoặc xung đột với dữ liệu hiện có.",
};

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return (
    window.localStorage.getItem("access_token") ||
    window.localStorage.getItem("token") ||
    null
  );
}

async function parseApiError(response: Response): Promise<ApiError> {
  let serverMessage: string | undefined;
  let code: string | undefined;

  try {
    const body = await response.json();
    if (typeof body?.message === "string" && body.message.trim()) {
      serverMessage = body.message.trim();
    } else if (typeof body?.detail === "string" && body.detail.trim()) {
      serverMessage = body.detail.trim();
    } else if (typeof body?.title === "string" && body.title.trim()) {
      serverMessage = body.title.trim();
    }
    if (typeof body?.code === "string") {
      code = body.code;
    }
  } catch {
    // Phản hồi không phải JSON hợp lệ
  }

  const mappedMessage = HTTP_ERROR_MESSAGES[response.status];
  const message =
    serverMessage && response.status !== 401
      ? serverMessage
      : mappedMessage ||
        serverMessage ||
        `Đã xảy ra lỗi từ máy chủ (mã lỗi ${response.status}).`;

  return new ApiError(message, response.status, code);
}

function unwrapApiResponse<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "data" in payload
  ) {
    const envelope = payload as ApiResponse<T>;
    const hasEnvelopeMeta =
      "message" in payload ||
      "success" in payload ||
      "ok" in payload ||
      "code" in payload;

    if (envelope.success === false || envelope.ok === false) {
      throw new ApiError(
        envelope.message?.trim() || "Thao tác không thành công.",
        400,
        envelope.code,
      );
    }

    if (envelope.data !== undefined && (hasEnvelopeMeta || Object.keys(payload).length <= 3)) {
      return envelope.data;
    }
  }

  return payload as T;
}

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function readCsrfCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

async function refreshCsrfToken(): Promise<string | null> {
  try {
    await fetch(`${API_BASE}${API_ROUTES.auth.csrf}`, { credentials: "include" });
  } catch {
    return null;
  }
  return readCsrfCookie();
}

async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCsrfCookie();
  if (existing) return existing;
  return refreshCsrfToken();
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

  const token = getStoredToken();
  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (UNSAFE_METHODS.has(method)) {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken && !headers["X-XSRF-TOKEN"]) {
      headers["X-XSRF-TOKEN"] = csrfToken;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng hoặc trạng thái server.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (response.status === 403 && UNSAFE_METHODS.has(method) && !retried) {
    const err = await parseApiError(response.clone());
    if (err.code === "CSRF_INVALID") {
      await refreshCsrfToken();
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
  const json = await response.json();
  return unwrapApiResponse<T>(json);
}

export async function apiForm<T>(path: string, form: FormData): Promise<T> {
  const response = await sendRequest(path, { method: "POST", body: form });
  if (response.status === 204) return undefined as T;
  const json = await response.json();
  return unwrapApiResponse<T>(json);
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