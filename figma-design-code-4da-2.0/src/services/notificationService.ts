import { INITIAL_NOTIFICATIONS } from "@src/mocks/dashboardData";
import { API_ENDPOINTS, apiRequest } from "@src/services/apiClient";
import type { ApiResponse, NotificationItem } from "@src/types";

const STORAGE_KEY = "vju_notifications";

export const notificationService = {
  loadLocal(): NotificationItem[] {
    if (typeof window === "undefined") return INITIAL_NOTIFICATIONS;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_NOTIFICATIONS;
  },

  saveLocal(items: NotificationItem[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  },

  async fetchAll(token?: string): Promise<ApiResponse<NotificationItem[]>> {
    try {
      const res = await apiRequest<NotificationItem[]>(
        API_ENDPOINTS.notifications.list,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to localStorage / mock data
    }
    return { success: true, data: this.loadLocal() };
  },
};
