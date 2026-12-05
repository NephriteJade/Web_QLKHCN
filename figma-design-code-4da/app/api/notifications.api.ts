import { api, ApiError, API_ROUTES, unwrapPage } from "@/lib/api";
import type { NotificationItem } from "@/types";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return "";
}

function normalizeNotification(rawValue: unknown, index = 0): NotificationItem {
  const raw = asRecord(rawValue) ?? {};
  return {
    id: text(raw.id, raw.notificationId) || `notif-${index + 1}`,
    title: text(raw.title, raw.subject),
    content: text(raw.content, raw.message, raw.body),
    time: text(raw.time, raw.createdAt, raw.updatedAt),
    category: text(raw.category, raw.type) || "Hệ thống",
    read: Boolean(raw.read ?? raw.isRead),
    ...(text(raw.targetView) ? { targetView: text(raw.targetView) } : {}),
    ...(asRecord(raw.i18n) ? { i18n: raw.i18n as NotificationItem["i18n"] } : {}),
  };
}

async function patchOrPost<T>(path: string): Promise<T> {
  try {
    return await api<T>(path, { method: "PATCH" });
  } catch (err) {
    if (err instanceof ApiError && err.status === 405) {
      return api<T>(path, { method: "POST" });
    }
    throw err;
  }
}

export const notificationsApi = {
  list: async (): Promise<{ items: NotificationItem[]; unreadCount: number }> => {
    const raw = await api<unknown>(API_ROUTES.notifications.list);
    const record = asRecord(raw);
    const page = unwrapPage<unknown>(raw);
    const items = page.items.map((item, idx) => normalizeNotification(item, idx));
    const unreadCount =
      typeof record?.unreadCount === "number"
        ? record.unreadCount
        : items.filter((n) => !n.read).length;
    return { items, unreadCount };
  },
  markRead: async (id: string) => {
    const raw = await patchOrPost<unknown>(API_ROUTES.notifications.read(id));
    const record = asRecord(raw);
    return { item: normalizeNotification(record?.item ?? raw) };
  },
  markAllRead: () => patchOrPost<{ updated: boolean }>(API_ROUTES.notifications.readAll),
  remove: (id: string) =>
    api<void>(API_ROUTES.notifications.remove(id), { method: "DELETE" }),
};
