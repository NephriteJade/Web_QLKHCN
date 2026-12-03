import type { H3Event } from "h3";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { getDb, schema } from "../db";
import { ApiException } from "../common/api-error";
import type { RoleKey } from "../common/api-paths";
import {
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  verifyPassword,
} from "../security/crypto";
import {
  clearSessionCookie,
  createUserSession,
  revokeAllUserSessions,
  revokeSessionById,
  type Actor,
} from "../security/session";
import { getEffectivePermissions } from "../security/rbac";
import { recordAuditLog } from "./audit.service";

export interface AuthUserDto {
  id: string;
  username: string;
  fullName: string;
  role: RoleKey;
  roleTitle: string;
  email: string;
  phone: string;
  code: string;
  department: string;
  avatarUrl?: string;
  lastLogin?: string;
  provider?: "credentials" | "google";
}

function roleTitleFor(role: RoleKey): string {
  if (role === "admin") return "Quản trị viên";
  if (role === "teacher") return "Giảng viên";
  return "Sinh viên";
}

export async function toAuthUserDto(
  user: typeof schema.users.$inferSelect,
  provider?: "credentials" | "google",
): Promise<AuthUserDto> {
  const { effectiveRole } = await getEffectivePermissions(user.id, user.role as RoleKey);
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: effectiveRole,
    roleTitle: roleTitleFor(effectiveRole),
    email: user.email,
    phone: user.phone,
    code: user.code,
    department: user.department,
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
    ...(user.lastLoginAt ? { lastLogin: user.lastLoginAt } : {}),
    ...(provider ? { provider } : {}),
  };
}

function assertAccountActive(user: typeof schema.users.$inferSelect): void {
  if (user.anonymizedAt) {
    throw new ApiException(403, "ACCOUNT_ANONYMIZED", "Account has been anonymized.");
  }
  if (user.status === "locked") {
    throw new ApiException(403, "ACCOUNT_LOCKED", "Account is currently locked.");
  }
  if (user.status === "inactive") {
    throw new ApiException(403, "ACCOUNT_INACTIVE", "Account is inactive.");
  }
}

export async function loginWithCredentials(
  event: H3Event,
  input: { role?: RoleKey; username: string; password: string },
): Promise<AuthUserDto> {
  const cleanAccount = input.username.trim().toLowerCase();
  if (!cleanAccount || !input.password) {
    throw new ApiException(400, "VALIDATION_ERROR", "Username and password are required.");
  }

  const db = getDb();
  const matches = await db
    .select()
    .from(schema.users)
    .where(
      or(
        eq(schema.users.username, cleanAccount),
        eq(schema.users.email, cleanAccount),
        eq(schema.users.code, input.username.trim()),
      ),
    );

  const user = matches.find(
    (u) =>
      u.username.toLowerCase() === cleanAccount ||
      u.email.toLowerCase() === cleanAccount ||
      u.code.toLowerCase() === cleanAccount,
  );

  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw new ApiException(401, "INVALID_CREDENTIALS", "Invalid credentials.");
  }

  assertAccountActive(user);

  const nowLogin = new Date().toISOString();
  await db
    .update(schema.users)
    .set({ lastLoginAt: nowLogin, updatedAt: nowLogin })
    .where(eq(schema.users.id, user.id));

  await createUserSession(event, user);
  await recordAuditLog(
    { userId: user.id, code: user.code },
    "AUTH_LOGIN",
    "auth",
    user.id,
    `User ${user.code} signed in with credentials`,
  );

  return toAuthUserDto({ ...user, lastLoginAt: nowLogin }, "credentials");
}

export async function loginWithGoogleWorkspace(
  event: H3Event,
  input: { role?: RoleKey; email?: string; fullName?: string; googleSubject?: string },
): Promise<AuthUserDto> {
  const db = getDb();
  const targetRole: RoleKey = input.role || "student";
  const fallbackEmail =
    targetRole === "admin"
      ? "admin@vju.edu.vn"
      : targetRole === "teacher"
        ? "huong.tt@vju.edu.vn"
        : "nam.lv@vju.edu.vn";

  const email = (input.email || fallbackEmail).trim().toLowerCase();
  if (!/@(?:st\.)?vju\.(?:edu|ac)\.vn$/i.test(email)) {
    throw new ApiException(
      403,
      "GOOGLE_DOMAIN_NOT_ALLOWED",
      "Only VJU Workspace accounts (@vju.edu.vn / @st.vju.ac.vn / @vju.ac.vn) are permitted.",
    );
  }

  let [user] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!user) {
    throw new ApiException(
      403,
      "GOOGLE_ACCOUNT_NOT_REGISTERED",
      "VJU email is not registered in the system.",
    );
  }

  if (input.googleSubject && user.googleSubject && user.googleSubject !== input.googleSubject) {
    throw new ApiException(403, "GOOGLE_ACCOUNT_MISMATCH", "Google account subject mismatch.");
  }

  assertAccountActive(user);

  const nowLogin = new Date().toISOString();
  const [updated] = await db
    .update(schema.users)
    .set({
      lastLoginAt: nowLogin,
      updatedAt: nowLogin,
      ...(input.googleSubject && !user.googleSubject
        ? { googleSubject: input.googleSubject }
        : {}),
    })
    .where(eq(schema.users.id, user.id))
    .returning();

  if (!updated) {
    throw new ApiException(500, "INTERNAL_ERROR", "Failed to update login timestamp.");
  }

  await createUserSession(event, updated);
  await recordAuditLog(
    { userId: updated.id, code: updated.code },
    "AUTH_GOOGLE_LOGIN",
    "auth",
    updated.id,
    `User ${updated.code} signed in via Google Workspace`,
  );

  return toAuthUserDto(updated, "google");
}

export async function requestPasswordResetOtp(accountRaw: string): Promise<{ otpPreview?: string }> {
  const cleanAccount = accountRaw.trim().toLowerCase();
  if (!cleanAccount) {
    throw new ApiException(400, "VALIDATION_ERROR", "Account identifier is required.");
  }

  const db = getDb();
  const users = await db.select().from(schema.users);
  const matched = users.find(
    (u) =>
      u.username.toLowerCase() === cleanAccount ||
      u.email.toLowerCase() === cleanAccount ||
      u.code.toLowerCase() === cleanAccount,
  );

  const code = process.env.NODE_ENV === "production"
    ? String(Math.floor(100000 + Math.random() * 900000))
    : "123456";

  await db.insert(schema.passwordResetOtps).values({
    id: `otp_${generateOpaqueToken(8)}`,
    userId: matched?.id ?? null,
    account: cleanAccount,
    otpHash: sha256Hex(code),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  });

  return process.env.NODE_ENV === "production" ? {} : { otpPreview: code };
}

export async function verifyPasswordResetOtp(
  accountRaw: string,
  otp: string,
): Promise<{ resetToken: string }> {
  const cleanAccount = accountRaw.trim().toLowerCase();
  if (!/^\d{6}$/.test(otp)) {
    throw new ApiException(400, "OTP_INVALID", "OTP must be a 6-digit code.");
  }

  const db = getDb();
  const [latest] = await db
    .select()
    .from(schema.passwordResetOtps)
    .where(
      and(
        eq(schema.passwordResetOtps.account, cleanAccount),
        isNull(schema.passwordResetOtps.consumedAt),
      ),
    )
    .orderBy(desc(schema.passwordResetOtps.createdAt))
    .limit(1);

  if (!latest) {
    throw new ApiException(400, "OTP_INVALID", "No active OTP request found.");
  }
  if (new Date(latest.expiresAt).getTime() <= Date.now()) {
    throw new ApiException(400, "OTP_EXPIRED", "OTP code has expired.");
  }
  if (latest.attempts >= 5) {
    throw new ApiException(429, "OTP_MAX_ATTEMPTS_EXCEEDED", "Maximum OTP attempts exceeded.");
  }

  if (sha256Hex(otp) !== latest.otpHash) {
    await db
      .update(schema.passwordResetOtps)
      .set({ attempts: latest.attempts + 1 })
      .where(eq(schema.passwordResetOtps.id, latest.id));
    throw new ApiException(400, "OTP_INVALID", "Incorrect OTP code.");
  }

  const resetToken = generateOpaqueToken(24);
  await db
    .update(schema.passwordResetOtps)
    .set({ resetToken })
    .where(eq(schema.passwordResetOtps.id, latest.id));

  return { resetToken };
}

export async function completePasswordReset(input: {
  account: string;
  resetToken: string;
  newPassword: string;
}): Promise<void> {
  if (!input.newPassword || input.newPassword.length < 6) {
    throw new ApiException(400, "VALIDATION_ERROR", "New password must be at least 6 characters.");
  }
  const cleanAccount = input.account.trim().toLowerCase();
  const db = getDb();
  const [otpRow] = await db
    .select()
    .from(schema.passwordResetOtps)
    .where(
      and(
        eq(schema.passwordResetOtps.account, cleanAccount),
        eq(schema.passwordResetOtps.resetToken, input.resetToken),
        isNull(schema.passwordResetOtps.consumedAt),
      ),
    )
    .orderBy(desc(schema.passwordResetOtps.createdAt))
    .limit(1);

  if (!otpRow || new Date(otpRow.expiresAt).getTime() <= Date.now()) {
    throw new ApiException(400, "OTP_EXPIRED", "Reset token invalid or expired.");
  }

  if (otpRow.userId) {
    await db
      .update(schema.users)
      .set({ passwordHash: hashPassword(input.newPassword), updatedAt: new Date().toISOString() })
      .where(eq(schema.users.id, otpRow.userId));
    await revokeAllUserSessions(otpRow.userId);
  }

  await db
    .update(schema.passwordResetOtps)
    .set({ consumedAt: new Date().toISOString() })
    .where(eq(schema.passwordResetOtps.id, otpRow.id));
}

export async function changeAuthenticatedPassword(
  event: H3Event,
  actor: Actor,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  if (!newPassword || newPassword.length < 6) {
    throw new ApiException(400, "VALIDATION_ERROR", "New password must be at least 6 characters.");
  }
  const db = getDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, actor.userId));
  if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
    throw new ApiException(400, "CURRENT_PASSWORD_INVALID", "Current password is incorrect.");
  }

  await db
    .update(schema.users)
    .set({ passwordHash: hashPassword(newPassword), updatedAt: new Date().toISOString() })
    .where(eq(schema.users.id, user.id));

  await revokeAllUserSessions(user.id);
  await createUserSession(event, user);
  await recordAuditLog(actor, "AUTH_PASSWORD_CHANGED", "auth", user.id, "Password updated");
}

export async function logoutSession(event: H3Event, sessionId?: string): Promise<void> {
  if (sessionId) {
    await revokeSessionById(sessionId);
  }
  clearSessionCookie(event);
}
