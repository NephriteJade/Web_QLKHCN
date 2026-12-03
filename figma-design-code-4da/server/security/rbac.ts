import { eq } from "drizzle-orm";
import { getDb, schema } from "../db";
import { ApiException } from "../common/api-error";
import {
  MODULE_KEYS,
  type ModuleKey,
  type PermissionAction,
  type PermissionScope,
  type RoleKey,
} from "../common/api-paths";
import type { Actor } from "./session";

export interface ModulePermission {
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
  scope: PermissionScope;
}

export type EffectivePermissionMap = Record<ModuleKey, ModulePermission>;

export const DEFAULT_ROLE_PERMISSIONS: Record<RoleKey, EffectivePermissionMap> = {
  admin: Object.fromEntries(
    MODULE_KEYS.map((mod) => [
      mod,
      { create: true, edit: true, delete: true, approve: true, scope: "GLOBAL" as const },
    ]),
  ) as EffectivePermissionMap,
  teacher: {
    overview: { create: true, edit: true, delete: false, approve: false, scope: "UNIT" },
    courses: { create: false, edit: false, delete: false, approve: false, scope: "UNIT" },
    publications: { create: true, edit: true, delete: false, approve: false, scope: "SELF" },
    "master-guide": { create: true, edit: true, delete: false, approve: false, scope: "UNIT" },
    "bachelor-guide": { create: true, edit: true, delete: false, approve: false, scope: "UNIT" },
    "student-research": { create: true, edit: true, delete: false, approve: false, scope: "UNIT" },
    "lecturer-topics": { create: true, edit: true, delete: false, approve: false, scope: "SELF" },
    phd: { create: false, edit: false, delete: false, approve: false, scope: "UNIT" },
    "lecturer-info": { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    certificate: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    accounts: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    conference: { create: false, edit: false, delete: false, approve: false, scope: "UNIT" },
  },
  student: {
    overview: { create: true, edit: true, delete: false, approve: false, scope: "SELF" },
    courses: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    publications: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    "master-guide": { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    "bachelor-guide": { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    "student-research": { create: true, edit: true, delete: false, approve: false, scope: "SELF" },
    "lecturer-topics": { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    phd: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    "lecturer-info": { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    certificate: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    accounts: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
    conference: { create: false, edit: false, delete: false, approve: false, scope: "SELF" },
  },
};

export async function getEffectivePermissions(
  userId: string,
  baseRole: RoleKey,
): Promise<{ effectiveRole: RoleKey; modules: EffectivePermissionMap }> {
  const db = getDb();
  const overrides = await db
    .select()
    .from(schema.userPermissionOverrides)
    .where(eq(schema.userPermissionOverrides.userId, userId));

  const effectiveRole =
    (overrides.find((o) => o.roleOverride)?.roleOverride as RoleKey | undefined) ||
    baseRole;

  const roleRows = await db
    .select()
    .from(schema.rolePermissions)
    .where(eq(schema.rolePermissions.role, effectiveRole));

  const baseDefaults = DEFAULT_ROLE_PERMISSIONS[effectiveRole] || DEFAULT_ROLE_PERMISSIONS.student;
  const result = structuredClone(baseDefaults);

  for (const row of roleRows) {
    const mod = row.moduleKey as ModuleKey;
    if (result[mod]) {
      result[mod] = {
        create: row.canCreate,
        edit: row.canEdit,
        delete: row.canDelete,
        approve: row.canApprove,
        scope: (row.scope as PermissionScope) || result[mod].scope,
      };
    }
  }

  for (const ov of overrides) {
    const mod = ov.moduleKey as ModuleKey;
    if (result[mod]) {
      result[mod] = {
        create: ov.canCreate,
        edit: ov.canEdit,
        delete: ov.canDelete,
        approve: ov.canApprove,
        scope: (ov.scope as PermissionScope) || result[mod].scope,
      };
    }
  }

  return { effectiveRole, modules: result };
}

export async function requirePermission(
  actor: Actor,
  moduleKey: ModuleKey,
  action: PermissionAction,
): Promise<ModulePermission> {
  const { effectiveRole, modules } = await getEffectivePermissions(actor.userId, actor.role);
  if (effectiveRole === "admin") {
    return modules[moduleKey];
  }
  const modPerm = modules[moduleKey];
  if (!modPerm || !modPerm[action]) {
    throw new ApiException(
      403,
      "PERMISSION_DENIED",
      `Missing '${action}' permission on module '${moduleKey}'.`,
    );
  }
  return modPerm;
}
