import type { PermissionModuleKey } from "@/types";

export const API_BASE = "/api/v1";

export const API_ROUTES = {
  auth: {
    csrf: "/auth/csrf",
    login: "/auth/login",
    google: "/auth/google",
    forgotPassword: "/auth/forgot-password",
    verifyOtp: "/auth/verify-otp",
    resetPassword: "/auth/reset-password",
    logout: "/auth/logout",
    changePassword: "/auth/change-password",
    me: "/auth/me",
  },
  users: {
    myProfile: "/users/me/profile",
    myEffectivePermissions: "/users/me/effective-permissions",
  },
  accounts: {
    list: "/accounts",
    detail: (id: string) => `/accounts/${id}`,
    permissions: (id: string) => `/accounts/${id}/permissions`,
  },
  modules: {
    collection: (moduleKey: Exclude<PermissionModuleKey, "accounts">) =>
      `/modules/${moduleKey}`,
    item: (moduleKey: Exclude<PermissionModuleKey, "accounts">, id: string) =>
      `/modules/${moduleKey}/${id}`,
    approve: (moduleKey: Exclude<PermissionModuleKey, "accounts">, id: string) =>
      `/modules/${moduleKey}/${id}/approve`,
    supplement: (moduleKey: Exclude<PermissionModuleKey, "accounts">, id: string) =>
      `/modules/${moduleKey}/${id}/supplement`,
  },
  notifications: {
    list: "/notifications",
    readAll: "/notifications/read-all",
    read: (id: string) => `/notifications/${id}/read`,
  },
  statistics: {
    overview: "/statistics/overview",
  },
  attachments: {
    upload: "/attachments",
    download: (id: string) => `/attachments/${id}`,
  },
  auditLogs: {
    list: "/audit-logs",
  },
} as const;
