import type { ApiResponse } from "@src/types";

export const API_BASE_URL =
  (typeof import.meta !== "undefined" &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_API_BASE_URL) ||
  "";

/**
 * True when a Backend base URL is configured. In that mode the CRUD hooks load
 * data from the API instead of the bundled seed data.
 */
export const isApiConfigured = API_BASE_URL.trim().length > 0;

export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    google: "/api/auth/google",
    logout: "/api/auth/logout",
    currentUser: "/api/users/me",
    changePassword: "/api/users/me/password",
  },
  dashboard: {
    stats: "/api/dashboard/stats",
    overviewTasks: "/api/overview/tasks",
  },
  research: {
    courses: "/api/courses",
    studentResearch: "/api/research/student",
    facultyTopics: "/api/research/lecturer",
    masterTheses: "/api/theses/master",
    bachelorTheses: "/api/theses/bachelor",
    phdCandidates: "/api/phd",
  },
  publications: {
    list: "/api/publications",
    certificates: "/api/certificates",
  },
  workshops: {
    list: "/api/workshops",
  },
  users: {
    lecturers: "/api/lecturers",
    accounts: "/api/accounts",
  },
  notifications: {
    list: "/api/notifications",
    markAllRead: "/api/notifications/read-all",
  },
} as const;

export function buildApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = API_BASE_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit & { token?: string | undefined } = {},
): Promise<ApiResponse<T>> {
  const { token, headers, ...rest } = options;
  const mergedHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string> | undefined),
  };
  if (token) {
    mergedHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildApiUrl(endpoint), {
    ...rest,
    headers: mergedHeaders,
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | { message?: string; error?: string }
    | null;

  if (!response.ok) {
    return {
      success: false,
      message:
        (payload && "message" in payload && payload.message) ||
        (payload && "error" in payload && payload.error) ||
        `HTTP ${response.status}`,
    };
  }

  if (payload && "success" in payload) {
    return payload as ApiResponse<T>;
  }

  return {
    success: true,
    data: payload as T,
  };
}
