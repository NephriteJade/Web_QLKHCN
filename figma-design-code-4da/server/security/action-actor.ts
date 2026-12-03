import { eq } from "drizzle-orm";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { ensureSeeded } from "../bootstrap/seed";
import { getDb, schema } from "../db";
import type { RoleKey } from "../common/api-paths";
import type { Actor } from "./session";

export async function resolveActionActor(): Promise<Actor> {
  await ensureSeeded();
  const db = getDb();
  const reqEmail = getRequestUserEmail()?.trim().toLowerCase();
  const [user] = reqEmail
    ? await db.select().from(schema.users).where(eq(schema.users.email, reqEmail))
    : await db.select().from(schema.users).where(eq(schema.users.role, "admin"));

  const target =
    user ||
    (await db.select().from(schema.users).limit(1))[0];

  if (!target) {
    throw new Error("No seeded user found in database.");
  }

  return {
    userId: target.id,
    username: target.username,
    code: target.code,
    email: target.email,
    fullName: target.fullName,
    role: target.role as RoleKey,
    roleTitle: target.roleTitle,
    phone: target.phone,
    department: target.department,
    avatarUrl: target.avatarUrl,
    sessionId: "action-context",
  };
}
