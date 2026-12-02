import type { Role } from "./auth";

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
