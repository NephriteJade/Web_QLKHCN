import type { H3Event } from "h3";
import { deleteCookie, getCookie, getHeader, setCookie } from "h3";
import { and, eq, isNull } from "drizzle-orm";
import { getDb, schema } from "../db";
import { ApiException } from "../common/api-error";
import type { RoleKey } from "../common/api-paths";
import { generateOpaqueToken } from "./crypto";

export const SESSION_COOKIE_NAME = "QLKHCN_SESSION";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

export interface Actor {
  userId: string;
  username: string;
  code: string;
  email: string;
  fullName: string;
  role: RoleKey;
  roleTitle: string;
  phone: string;
  department: string;
  avatarUrl: string | null;
  sessionId: string;
}

export async function createUserSession(
  event: H3Event,
  user: typeof schema.users.$inferSelect,
): Promise<string> {
  const db = getDb();
  const sessionId = generateOpaqueToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const userAgent = getHeader(event, "user-agent") || "";

  await db.insert(schema.userSessions).values({
    id: sessionId,
    userId: user.id,
    role: user.role,
    expiresAt,
    userAgent,
  });

  setCookie(event, SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });

  return sessionId;
}

export async function revokeSessionById(sessionId: string): Promise<void> {
  const db = getDb();
  await db
    .update(schema.userSessions)
    .set({ revokedAt: new Date().toISOString() })
    .where(and(eq(schema.userSessions.id, sessionId), isNull(schema.userSessions.revokedAt)));
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  const db = getDb();
  await db
    .update(schema.userSessions)
    .set({ revokedAt: new Date().toISOString() })
    .where(and(eq(schema.userSessions.userId, userId), isNull(schema.userSessions.revokedAt)));
}

export function clearSessionCookie(event: H3Event): void {
  deleteCookie(event, SESSION_COOKIE_NAME, { path: "/" });
}

export async function resolveActor(event: H3Event): Promise<Actor> {
  const sessionId = getCookie(event, SESSION_COOKIE_NAME);
  if (!sessionId) {
    throw new ApiException(401, "UNAUTHORIZED", "Authentication required.");
  }

  const db = getDb();
  const [session] = await db
    .select()
    .from(schema.userSessions)
    .where(eq(schema.userSessions.id, sessionId));

  if (!session || session.revokedAt || new Date(session.expiresAt).getTime() <= Date.now()) {
    clearSessionCookie(event);
    throw new ApiException(401, "UNAUTHORIZED", "Session expired or revoked.");
  }

  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, session.userId));

  if (!user) {
    clearSessionCookie(event);
    throw new ApiException(401, "UNAUTHORIZED", "Account no longer exists.");
  }

  if (user.anonymizedAt) {
    await revokeAllUserSessions(user.id);
    clearSessionCookie(event);
    throw new ApiException(403, "ACCOUNT_ANONYMIZED", "Account has been anonymized.");
  }
  if (user.status === "locked") {
    await revokeAllUserSessions(user.id);
    clearSessionCookie(event);
    throw new ApiException(403, "ACCOUNT_LOCKED", "Account is currently locked.");
  }
  if (user.status === "inactive") {
    await revokeAllUserSessions(user.id);
    clearSessionCookie(event);
    throw new ApiException(403, "ACCOUNT_INACTIVE", "Account is inactive.");
  }

  return {
    userId: user.id,
    username: user.username,
    code: user.code,
    email: user.email,
    fullName: user.fullName,
    role: user.role as RoleKey,
    roleTitle: user.roleTitle,
    phone: user.phone,
    department: user.department,
    avatarUrl: user.avatarUrl,
    sessionId: session.id,
  };
}
