import { createContext, useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { notificationService } from "@src/services/notificationService";
import type { NotificationItem } from "@src/types";

export interface NotificationContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  pushNotification: (item: NotificationItem) => void;
}

export const NotificationContext =
  createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    notificationService.loadLocal(),
  );

  useEffect(() => {
    notificationService.saveLocal(notifications);
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const pushNotification = useCallback((item: NotificationItem) => {
    setNotifications((prev) => [item, ...prev]);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        setNotifications,
        markAsRead,
        markAllAsRead,
        pushNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
