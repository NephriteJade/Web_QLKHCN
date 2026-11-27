import type { Role } from "./authService";

export type PermissionModuleKey =
  | "overview"
  | "courses"
  | "publications"
  | "master-guide"
  | "bachelor-guide"
  | "student-research"
  | "lecturer-topics"
  | "phd"
  | "lecturer-info"
  | "certificate"
  | "accounts"
  | "conference";

export interface ModulePermission {
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export type RolePermissionMap = Record<PermissionModuleKey, ModulePermission>;

export interface UserPermissionOverride {
  code: string;
  email: string;
  role: Role;
  modules: Partial<Record<PermissionModuleKey, ModulePermission>>;
}

const PERM_STORAGE_KEY = "vju_account_permissions";

export const PERMISSION_MODULES: PermissionModuleKey[] = [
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
];

export const DEFAULT_ROLE_PERMISSIONS: Record<Role, RolePermissionMap> = {
  admin: {
    overview: { create: true, edit: true, delete: true },
    courses: { create: true, edit: true, delete: true },
    publications: { create: true, edit: true, delete: true },
    "master-guide": { create: true, edit: true, delete: true },
    "bachelor-guide": { create: true, edit: true, delete: true },
    "student-research": { create: true, edit: true, delete: true },
    "lecturer-topics": { create: true, edit: true, delete: true },
    phd: { create: true, edit: true, delete: true },
    "lecturer-info": { create: true, edit: true, delete: true },
    certificate: { create: true, edit: true, delete: true },
    accounts: { create: true, edit: true, delete: true },
    conference: { create: true, edit: true, delete: true },
  },
  teacher: {
    overview: { create: true, edit: true, delete: false },
    courses: { create: false, edit: false, delete: false },
    publications: { create: true, edit: true, delete: false },
    "master-guide": { create: true, edit: true, delete: false },
    "bachelor-guide": { create: true, edit: true, delete: false },
    "student-research": { create: true, edit: true, delete: false },
    "lecturer-topics": { create: true, edit: true, delete: false },
    phd: { create: false, edit: false, delete: false },
    "lecturer-info": { create: false, edit: false, delete: false },
    certificate: { create: false, edit: false, delete: false },
    accounts: { create: false, edit: false, delete: false },
    conference: { create: false, edit: false, delete: false },
  },
  student: {
    overview: { create: true, edit: true, delete: false },
    courses: { create: false, edit: false, delete: false },
    publications: { create: false, edit: false, delete: false },
    "master-guide": { create: false, edit: false, delete: false },
    "bachelor-guide": { create: false, edit: false, delete: false },
    "student-research": { create: true, edit: true, delete: false },
    "lecturer-topics": { create: false, edit: false, delete: false },
    phd: { create: false, edit: false, delete: false },
    "lecturer-info": { create: false, edit: false, delete: false },
    certificate: { create: false, edit: false, delete: false },
    accounts: { create: false, edit: false, delete: false },
    conference: { create: false, edit: false, delete: false },
  },
};

export function loadAllPermissionOverrides(): Record<string, UserPermissionOverride> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PERM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveUserPermissionOverride(override: UserPermissionOverride): void {
  if (typeof window === "undefined") return;
  const all = loadAllPermissionOverrides();
  const key = override.code.trim().toLowerCase();
  all[key] = override;
  if (override.email) {
    all[override.email.trim().toLowerCase()] = override;
  }
  try {
    window.localStorage.setItem(PERM_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore quota error
  }
}

export function getUserPermissionOverride(
  code?: string,
  email?: string
): UserPermissionOverride | null {
  const all = loadAllPermissionOverrides();
  if (code) {
    const byCode = all[code.trim().toLowerCase()];
    if (byCode) return byCode;
  }
  if (email) {
    const byEmail = all[email.trim().toLowerCase()];
    if (byEmail) return byEmail;
  }
  return null;
}

export function getEffectiveModulePermission(
  role: Role,
  moduleKey: PermissionModuleKey,
  code?: string,
  email?: string
): ModulePermission {
  const override = getUserPermissionOverride(code, email);
  const effectiveRole = override?.role || role;
  const base = DEFAULT_ROLE_PERMISSIONS[effectiveRole][moduleKey];
  const custom = override?.modules?.[moduleKey];
  return custom ? { ...base, ...custom } : base;
}

export function getEffectiveRolePermissions(
  role: Role,
  code?: string,
  email?: string
): RolePermissionMap {
  const override = getUserPermissionOverride(code, email);
  const effectiveRole = override?.role || role;
  const baseMap = DEFAULT_ROLE_PERMISSIONS[effectiveRole];
  const result = { ...baseMap };
  for (const mod of PERMISSION_MODULES) {
    if (override?.modules?.[mod]) {
      result[mod] = { ...baseMap[mod], ...override.modules[mod] };
    }
  }
  return result;
}
