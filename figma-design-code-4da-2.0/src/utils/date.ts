import type { Language } from "@src/i18n/translations";

/** Format time as HH:mm for session metadata. */
export function formatLoginTime(date: Date = new Date(), locale = "vi-VN"): string {
  return date.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Format date as dd/MM/yyyy according to locale. */
export function formatDateShort(date: Date = new Date(), lang: Language = "vi"): string {
  const locale = lang === "vi" ? "vi-VN" : lang === "ja" ? "ja-JP" : "en-US";
  try {
    return date.toLocaleDateString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return date.toISOString().slice(0, 10);
  }
}
