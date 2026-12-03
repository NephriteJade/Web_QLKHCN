import type { Role } from "./auth.types";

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

export type PermissionScope = "GLOBAL" | "UNIT" | "SELF";

export interface ModulePermission {
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve?: boolean;
  scope?: PermissionScope;
}

export type RolePermissionMap = Record<PermissionModuleKey, ModulePermission>;

export interface EffectivePermissionsResponse {
  effectiveRole: Role;
  modules: RolePermissionMap;
}
