import type { PermissionModuleKey } from "@/types";

export const queryKeys = {
  session: ["auth", "me"] as const,
  myPermissions: ["users", "me", "effective-permissions"] as const,
  accounts: (params?: { search?: string; filter?: string }) =>
    ["accounts", params ?? {}] as const,
  accountPermissions: (id: string) => ["accounts", id, "permissions"] as const,
  moduleList: (
    moduleKey: Exclude<PermissionModuleKey, "accounts">,
    params?: { search?: string; filter?: string },
  ) => ["modules", moduleKey, params ?? {}] as const,
  notifications: ["notifications"] as const,
  overviewStats: ["statistics", "overview"] as const,
  auditLogs: ["audit-logs"] as const,
} as const;
