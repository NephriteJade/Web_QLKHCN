import type { Language } from "@/i18n/translations";

export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  time: string;
  category: "NCKH" | "Báo cáo" | "Hội thảo" | "Đào tạo" | "Hệ thống" | string;
  read: boolean;
  targetView?: string;
  i18n?: Partial<Record<Language, { title: string; content: string }>>;
}
