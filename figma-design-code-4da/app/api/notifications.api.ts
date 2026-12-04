import { api, API_ROUTES } from "@/lib/api";
import type { NotificationItem } from "@/types";

export const notificationsApi = {
  list: () =>
    api<{ items: NotificationItem[]; unreadCount: number }>(
      API_ROUTES.notifications.list,
    ),
  markRead: async (id: string) => {
    try {
      return await api<{ item: NotificationItem }>(
        API_ROUTES.notifications.read(id),
        { method: "PATCH" },
      );
    } catch {
      return api<{ item: NotificationItem }>(
        API_ROUTES.notifications.read(id),
        { method: "POST" },
      );
    }
  },
  markAllRead: async () => {
    try {
      return await api<{ updated: boolean }>(
        API_ROUTES.notifications.readAll,
        { method: "PATCH" },
      );
    } catch {
      return api<{ updated: boolean }>(
        API_ROUTES.notifications.readAll,
        { method: "POST" },
      );
    }
  },
};