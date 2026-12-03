import { api, API_ROUTES } from "@/lib/api";
import type { NotificationItem } from "@/types";

export const notificationsApi = {
  list: () =>
    api<{ items: NotificationItem[]; unreadCount: number }>(
      API_ROUTES.notifications.list,
    ),
  markRead: (id: string) =>
    api<{ item: NotificationItem }>(API_ROUTES.notifications.read(id), {
      method: "POST",
    }),
  markAllRead: () =>
    api<{ updated: boolean }>(API_ROUTES.notifications.readAll, {
      method: "POST",
    }),
};
