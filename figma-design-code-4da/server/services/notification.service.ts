import { desc, eq, isNull, or } from "drizzle-orm";
import { getDb, schema } from "../db";
import { ApiException, throwResourceNotFound } from "../common/api-error";
import { generateOpaqueToken } from "../security/crypto";
import type { Actor } from "../security/session";

export interface NotificationDto {
  id: string;
  title: string;
  content: string;
  time: string;
  category: string;
  read: boolean;
  targetView?: string;
  i18n?: Record<string, { title: string; content: string }>;
}

function toDto(row: typeof schema.notifications.$inferSelect): NotificationDto {
  let i18n: Record<string, { title: string; content: string }> | undefined;
  if (row.i18nJson) {
    try {
      i18n = JSON.parse(row.i18nJson);
    } catch {
      i18n = undefined;
    }
  }
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    time: row.createdAt,
    category: row.category,
    read: row.isRead,
    ...(row.targetView ? { targetView: row.targetView } : {}),
    ...(i18n ? { i18n } : {}),
  };
}

export async function listNotificationsForActor(actor: Actor): Promise<NotificationDto[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.notifications)
    .where(
      or(
        eq(schema.notifications.userId, actor.userId),
        isNull(schema.notifications.userId),
      ),
    )
    .orderBy(desc(schema.notifications.createdAt))
    .limit(50);

  return rows
    .filter((r) => !r.roleTarget || r.roleTarget === actor.role)
    .map(toDto);
}

export async function markNotificationRead(actor: Actor, id: string): Promise<NotificationDto> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.notifications)
    .where(eq(schema.notifications.id, id));

  if (!row || (row.userId && row.userId !== actor.userId)) {
    throwResourceNotFound(actor.role, "Notification");
  }

  const [updated] = await db
    .update(schema.notifications)
    .set({ isRead: true })
    .where(eq(schema.notifications.id, id))
    .returning();

  if (!updated) {
    throwResourceNotFound(actor.role, "Notification");
  }

  return toDto(updated);
}

export async function markAllNotificationsRead(actor: Actor): Promise<void> {
  const db = getDb();
  await db
    .update(schema.notifications)
    .set({ isRead: true })
    .where(
      or(
        eq(schema.notifications.userId, actor.userId),
        isNull(schema.notifications.userId),
      ),
    );
}

export async function createWorkflowNotification(input: {
  title: string;
  content: string;
  category?: string;
  targetView: string;
  roleTarget?: string | null;
  userId?: string | null;
  i18n?: Record<string, { title: string; content: string }>;
}): Promise<NotificationDto> {
  const db = getDb();
  const [row] = await db
    .insert(schema.notifications)
    .values({
      id: `notif_${generateOpaqueToken(8)}`,
      userId: input.userId ?? null,
      roleTarget: input.roleTarget ?? null,
      title: input.title,
      content: input.content,
      category: input.category ?? "Hệ thống",
      targetView: input.targetView,
      isRead: false,
      i18nJson: input.i18n ? JSON.stringify(input.i18n) : null,
      createdAt: new Date().toISOString(),
    })
    .returning();

  if (!row) {
    throw new ApiException(500, "INTERNAL_ERROR", "Failed to create notification.");
  }

  return toDto(row);
}
