import { desc } from "drizzle-orm";
import { getDb, schema } from "../db";
import { generateOpaqueToken } from "../security/crypto";
import type { Actor } from "../security/session";

export async function recordAuditLog(
  actor: Pick<Actor, "userId" | "code"> | null,
  action: string,
  moduleKey: string,
  targetId: string,
  summary: string,
  detail?: unknown,
): Promise<void> {
  const db = getDb();
  await db.insert(schema.auditLogs).values({
    id: `aud_${generateOpaqueToken(10)}`,
    actorUserId: actor?.userId ?? null,
    actorCode: actor?.code ?? "SYSTEM",
    action,
    moduleKey,
    targetId,
    summary,
    detailJson: detail ? JSON.stringify(detail) : null,
    createdAt: new Date().toISOString(),
  });
}

export async function listAuditLogs(limit = 50) {
  const db = getDb();
  return db
    .select()
    .from(schema.auditLogs)
    .orderBy(desc(schema.auditLogs.createdAt))
    .limit(limit);
}
