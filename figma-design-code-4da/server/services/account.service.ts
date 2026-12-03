import { eq, isNull } from "drizzle-orm";
import { getDb, schema } from "../db";
import { ApiException, throwResourceNotFound } from "../common/api-error";
import { MODULE_KEYS, type ModuleKey, type RoleKey } from "../common/api-paths";
import { generateOpaqueToken, hashPassword } from "../security/crypto";
import {
  getEffectivePermissions,
  requirePermission,
  type EffectivePermissionMap,
} from "../security/rbac";
import { revokeAllUserSessions, type Actor } from "../security/session";
import { recordAuditLog } from "./audit.service";
import { createWorkflowNotification } from "./notification.service";

export interface AccountDto {
  id: string;
  stt: string;
  unit: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  roleKey: RoleKey;
  status: "active" | "locked" | "inactive";
  statusText: string;
  notes?: string;
}

function roleToLabel(role: RoleKey): string {
  return role === "admin" ? "Quản trị viên" : role === "teacher" ? "Giảng viên" : "Sinh viên";
}

function labelToRole(labelOrKey: string): RoleKey {
  const low = (labelOrKey || "").toLowerCase();
  if (low === "admin" || low.includes("quản trị")) return "admin";
  if (low === "teacher" || low.includes("giảng viên") || low.includes("lecturer")) return "teacher";
  return "student";
}

function toAccountDto(u: typeof schema.users.$inferSelect): AccountDto {
  const roleKey = (u.role as RoleKey) || "student";
  const status = (u.status as AccountDto["status"]) || "active";
  return {
    id: u.id,
    stt: u.stt,
    unit: u.department,
    code: u.code,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    role: roleToLabel(roleKey),
    roleKey,
    status,
    statusText: status === "active" ? "Hoạt động" : "Tạm khóa",
    notes: u.notes || "",
  };
}

export async function listAccounts(actor: Actor): Promise<AccountDto[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.users)
    .where(isNull(schema.users.anonymizedAt));

  rows.sort((a, b) => Number.parseInt(a.stt, 10) - Number.parseInt(b.stt, 10));
  if (actor.role === "admin") {
    return rows.map(toAccountDto);
  }
  return rows.map((r) => ({
    ...toAccountDto(r),
    phone: r.id === actor.userId ? r.phone : "",
  }));
}

export async function createAccount(
  actor: Actor,
  input: { unit: string; code: string; email: string; fullName?: string; role: string; status?: string },
): Promise<AccountDto> {
  await requirePermission(actor, "accounts", "create");
  const db = getDb();
  const allUsers = await db.select().from(schema.users);
  const emailLower = input.email.trim().toLowerCase();
  const codeTrim = input.code.trim();

  if (allUsers.some((u) => u.email.toLowerCase() === emailLower)) {
    throw new ApiException(409, "EMAIL_ALREADY_EXISTS", "Email already exists.");
  }
  if (allUsers.some((u) => u.code.toLowerCase() === codeTrim.toLowerCase())) {
    throw new ApiException(409, "CODE_ALREADY_EXISTS", "Account code already exists.");
  }

  const maxStt = allUsers.reduce((m, u) => Math.max(m, Number.parseInt(u.stt, 10) || 0), 0);
  const roleKey = labelToRole(input.role);
  const now = new Date().toISOString();

  const [created] = await db
    .insert(schema.users)
    .values({
      id: `usr_${generateOpaqueToken(8)}`,
      stt: String(maxStt + 1).padStart(2, "0"),
      username: emailLower.split("@")[0] || codeTrim.toLowerCase(),
      code: codeTrim,
      email: emailLower,
      fullName: input.fullName?.trim() || codeTrim,
      passwordHash: hashPassword("password123"),
      role: roleKey,
      roleTitle: roleToLabel(roleKey),
      department: input.unit.trim(),
      status: input.status === "locked" ? "locked" : "active",
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!created) {
    throw new ApiException(500, "INTERNAL_ERROR", "Failed to create account.");
  }

  await recordAuditLog(actor, "ACCOUNT_CREATE", "accounts", created.id, `Created account ${created.code}`);
  return toAccountDto(created);
}

export async function updateAccount(
  actor: Actor,
  idOrStt: string,
  patch: Partial<{ unit: string; code: string; email: string; fullName: string; role: string; status: string; phone: string }>,
): Promise<AccountDto> {
  const db = getDb();
  const all = await db.select().from(schema.users);
  const target = all.find((u) => u.id === idOrStt || u.stt === idOrStt);
  if (!target) {
    throwResourceNotFound(actor.role, "Account");
  }

  const isSelf = target.id === actor.userId;
  if (!isSelf) {
    await requirePermission(actor, "accounts", "edit");
  }

  if (patch.status && patch.status !== target.status && isSelf && patch.status !== "active") {
    throw new ApiException(409, "CANNOT_DEACTIVATE_SELF", "Cannot lock or deactivate your own account.");
  }

  const nextRole = actor.role === "admin" && patch.role ? labelToRole(patch.role) : (target.role as RoleKey);
  if (actor.role === "admin" && target.role === "admin" && nextRole !== "admin") {
    const activeAdmins = all.filter((u) => u.role === "admin" && u.status === "active" && !u.anonymizedAt);
    if (activeAdmins.length <= 1) {
      throw new ApiException(409, "LAST_SYSTEM_ADMIN", "Cannot demote the last active system administrator.");
    }
  }

  const nextStatus = actor.role === "admin" && patch.status ? patch.status : target.status;
  const [updated] = await db
    .update(schema.users)
    .set({
      department: patch.unit ?? target.department,
      code: actor.role === "admin" ? patch.code ?? target.code : target.code,
      email: patch.email ? patch.email.trim().toLowerCase() : target.email,
      fullName: patch.fullName ?? target.fullName,
      phone: patch.phone ?? target.phone,
      role: nextRole,
      roleTitle: roleToLabel(nextRole),
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.users.id, target.id))
    .returning();

  if (!updated) {
    throw new ApiException(500, "INTERNAL_ERROR", "Failed to update account.");
  }

  if (nextStatus !== "active") {
    await revokeAllUserSessions(target.id);
  }

  await recordAuditLog(actor, "ACCOUNT_UPDATE", "accounts", target.id, `Updated account ${updated.code}`);
  return toAccountDto(updated);
}

export async function deleteOrAnonymizeAccount(actor: Actor, idOrStt: string): Promise<void> {
  await requirePermission(actor, "accounts", "delete");
  const db = getDb();
  const all = await db.select().from(schema.users);
  const target = all.find((u) => u.id === idOrStt || u.stt === idOrStt);
  if (!target) {
    throwResourceNotFound(actor.role, "Account");
  }
  if (target.id === actor.userId) {
    throw new ApiException(409, "CANNOT_DELETE_SELF", "Cannot delete your own account.");
  }
  if (target.role === "admin" && target.status === "active") {
    const activeAdmins = all.filter((u) => u.role === "admin" && u.status === "active" && !u.anonymizedAt);
    if (activeAdmins.length <= 1) {
      throw new ApiException(409, "LAST_SYSTEM_ADMIN", "Cannot delete the last system administrator.");
    }
  }

  const now = new Date().toISOString();
  await db
    .update(schema.users)
    .set({
      status: "inactive",
      anonymizedAt: now,
      fullName: `Anonymized User (${target.code})`,
      email: `anon_${target.id}@anonymized.vju.local`,
      phone: "",
      googleSubject: null,
      updatedAt: now,
    })
    .where(eq(schema.users.id, target.id));

  await revokeAllUserSessions(target.id);
  await recordAuditLog(actor, "ACCOUNT_ANONYMIZE", "accounts", target.id, `Anonymized account ${target.code}`);
}

export async function saveUserPermissions(
  actor: Actor,
  targetIdOrStt: string,
  input: { role: RoleKey; modules: EffectivePermissionMap },
): Promise<{ effectiveRole: RoleKey; modules: EffectivePermissionMap }> {
  await requirePermission(actor, "accounts", "edit");
  const db = getDb();
  const all = await db.select().from(schema.users);
  const target = all.find((u) => u.id === targetIdOrStt || u.stt === targetIdOrStt);
  if (!target) {
    throwResourceNotFound(actor.role, "Account");
  }

  await db.delete(schema.userPermissionOverrides).where(eq(schema.userPermissionOverrides.userId, target.id));

  const now = new Date().toISOString();
  const rows = MODULE_KEYS.map((moduleKey: ModuleKey) => ({
    id: `upo_${target.id}_${moduleKey}`,
    userId: target.id,
    roleOverride: input.role,
    scope: input.modules[moduleKey]?.scope || "UNIT",
    moduleKey,
    canCreate: Boolean(input.modules[moduleKey]?.create),
    canEdit: Boolean(input.modules[moduleKey]?.edit),
    canDelete: Boolean(input.modules[moduleKey]?.delete),
    canApprove: Boolean(input.modules[moduleKey]?.approve),
    updatedAt: now,
  }));

  await db.insert(schema.userPermissionOverrides).values(rows);
  await db
    .update(schema.users)
    .set({ role: input.role, roleTitle: roleToLabel(input.role), updatedAt: now })
    .where(eq(schema.users.id, target.id));

  await createWorkflowNotification({
    title: "Cập nhật phân quyền tài khoản",
    content: `Quyền truy cập cho ${target.code} đã được cập nhật bởi ${actor.fullName}`,
    targetView: "accounts",
    userId: target.id,
  });

  await recordAuditLog(actor, "PERMISSION_OVERRIDE_SAVE", "accounts", target.id, `Updated permissions for ${target.code}`);
  return getEffectivePermissions(target.id, input.role);
}
