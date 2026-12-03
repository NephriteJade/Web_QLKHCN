export const MODULE_KEYS = [
  "overview",
  "courses",
  "publications",
  "master-guide",
  "bachelor-guide",
  "student-research",
  "lecturer-topics",
  "phd",
  "lecturer-info",
  "certificate",
  "accounts",
  "conference",
] as const;

export type ModuleKey = (typeof MODULE_KEYS)[number];
export type RoleKey = "admin" | "teacher" | "student";
export type PermissionScope = "GLOBAL" | "UNIT" | "SELF";
export type PermissionAction = "create" | "edit" | "delete" | "approve";

/**
 * Single source of truth for all REST endpoints (mirrors ApiPaths.java).
 * Route handlers and client route builders must reference these constants
 * rather than hardcoding raw URL strings.
 */
export const API_V1_PREFIX = "/api/v1";

export const ApiPaths = {
  AUTH_CSRF: `${API_V1_PREFIX}/auth/csrf`,
  AUTH_LOGIN: `${API_V1_PREFIX}/auth/login`,
  AUTH_GOOGLE: `${API_V1_PREFIX}/auth/google`,
  AUTH_FORGOT_PASSWORD: `${API_V1_PREFIX}/auth/forgot-password`,
  AUTH_VERIFY_OTP: `${API_V1_PREFIX}/auth/verify-otp`,
  AUTH_RESET_PASSWORD: `${API_V1_PREFIX}/auth/reset-password`,
  AUTH_LOGOUT: `${API_V1_PREFIX}/auth/logout`,
  AUTH_CHANGE_PASSWORD: `${API_V1_PREFIX}/auth/change-password`,
  AUTH_ME: `${API_V1_PREFIX}/auth/me`,

  USERS_ME_PROFILE: `${API_V1_PREFIX}/users/me/profile`,
  USERS_ME_EFFECTIVE_PERMISSIONS: `${API_V1_PREFIX}/users/me/effective-permissions`,

  ACCOUNTS: `${API_V1_PREFIX}/accounts`,
  ACCOUNT_BY_ID: `${API_V1_PREFIX}/accounts/:id`,
  ACCOUNT_STATUS: `${API_V1_PREFIX}/accounts/:id/status`,
  ACCOUNT_PERMISSIONS: `${API_V1_PREFIX}/accounts/:id/permissions`,
  ACCOUNT_EFFECTIVE_PERMISSIONS: `${API_V1_PREFIX}/accounts/:id/effective-permissions`,

  MODULES_COLLECTION: `${API_V1_PREFIX}/modules/:moduleKey`,
  MODULES_ITEM: `${API_V1_PREFIX}/modules/:moduleKey/:id`,
  MODULES_APPROVE: `${API_V1_PREFIX}/modules/:moduleKey/:id/approve`,
  MODULES_SUPPLEMENT: `${API_V1_PREFIX}/modules/:moduleKey/:id/supplement`,

  NOTIFICATIONS: `${API_V1_PREFIX}/notifications`,
  NOTIFICATIONS_READ_ALL: `${API_V1_PREFIX}/notifications/read-all`,
  NOTIFICATION_READ: `${API_V1_PREFIX}/notifications/:id/read`,

  STATISTICS_OVERVIEW: `${API_V1_PREFIX}/statistics/overview`,

  ATTACHMENTS: `${API_V1_PREFIX}/attachments`,
  ATTACHMENT_BY_ID: `${API_V1_PREFIX}/attachments/:id`,
  AUDIT_LOGS: `${API_V1_PREFIX}/audit-logs`,
} as const;
