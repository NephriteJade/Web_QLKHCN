import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    stt: text("stt").notNull().default("01"),
    username: text("username").notNull(),
    code: text("code").notNull(),
    email: text("email").notNull(),
    fullName: text("full_name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("student"), // admin | teacher | student
    roleTitle: text("role_title").notNull().default("Sinh viên"),
    phone: text("phone").notNull().default(""),
    department: text("department").notNull().default(""),
    status: text("status").notNull().default("active"), // active | locked | inactive
    avatarUrl: text("avatar_url"),
    googleSubject: text("google_subject"),
    lastLoginAt: text("last_login_at"),
    anonymizedAt: text("anonymized_at"),
    notes: text("notes").default(""),
    createdAt: text("created_at").notNull().default(sql`now()`),
    updatedAt: text("updated_at").notNull().default(sql`now()`),
  },
  (table) => [
    uniqueIndex("users_username_uq").on(table.username),
    uniqueIndex("users_code_uq").on(table.code),
    uniqueIndex("users_email_uq").on(table.email),
    index("users_role_status_idx").on(table.role, table.status),
  ],
);

export const userSessions = pgTable(
  "user_sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    expiresAt: text("expires_at").notNull(),
    revokedAt: text("revoked_at"),
    userAgent: text("user_agent").default(""),
    createdAt: text("created_at").notNull().default(sql`now()`),
  },
  (table) => [index("user_sessions_user_idx").on(table.userId)],
);

export const passwordResetOtps = pgTable(
  "password_reset_otps",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
    account: text("account").notNull(),
    otpHash: text("otp_hash").notNull(),
    resetToken: text("reset_token"),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: text("expires_at").notNull(),
    consumedAt: text("consumed_at"),
    createdAt: text("created_at").notNull().default(sql`now()`),
  },
  (table) => [index("password_reset_otps_account_idx").on(table.account)],
);

export const rolePermissions = pgTable(
  "role_permissions",
  {
    id: text("id").primaryKey(),
    role: text("role").notNull(), // admin | teacher | student
    scope: text("scope").notNull().default("GLOBAL"), // GLOBAL | UNIT | SELF
    moduleKey: text("module_key").notNull(),
    canCreate: boolean("can_create").notNull().default(false),
    canEdit: boolean("can_edit").notNull().default(false),
    canDelete: boolean("can_delete").notNull().default(false),
    canApprove: boolean("can_approve").notNull().default(false),
    updatedAt: text("updated_at").notNull().default(sql`now()`),
  },
  (table) => [
    uniqueIndex("role_perm_uq").on(table.role, table.moduleKey),
  ],
);

export const userPermissionOverrides = pgTable(
  "user_permission_overrides",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleOverride: text("role_override"),
    scope: text("scope").notNull().default("UNIT"), // GLOBAL | UNIT | SELF
    moduleKey: text("module_key").notNull(),
    canCreate: boolean("can_create").notNull().default(false),
    canEdit: boolean("can_edit").notNull().default(false),
    canDelete: boolean("can_delete").notNull().default(false),
    canApprove: boolean("can_approve").notNull().default(false),
    updatedAt: text("updated_at").notNull().default(sql`now()`),
  },
  (table) => [
    uniqueIndex("user_perm_override_uq").on(table.userId, table.moduleKey),
  ],
);

export const notifications = pgTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id"),
    roleTarget: text("role_target"), // null = all roles
    title: text("title").notNull(),
    content: text("content").notNull(),
    category: text("category").notNull().default("Hệ thống"),
    targetView: text("target_view"),
    isRead: boolean("is_read").notNull().default(false),
    i18nJson: text("i18n_json"),
    createdAt: text("created_at").notNull().default(sql`now()`),
  },
  (table) => [index("notifications_user_idx").on(table.userId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorUserId: text("actor_user_id"),
    actorCode: text("actor_code").notNull().default("SYSTEM"),
    action: text("action").notNull(),
    moduleKey: text("module_key").notNull(),
    targetId: text("target_id").notNull(),
    summary: text("summary").notNull(),
    detailJson: text("detail_json"),
    createdAt: text("created_at").notNull().default(sql`now()`),
  },
  (table) => [index("audit_logs_module_idx").on(table.moduleKey, table.createdAt)],
);

export const attachments = pgTable("attachments", {
  id: text("id").primaryKey(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  storageKey: text("storage_key").notNull(),
  sha256: text("sha256").notNull(),
  uploadedByUserId: text("uploaded_by_user_id"),
  createdAt: text("created_at").notNull().default(sql`now()`),
});
