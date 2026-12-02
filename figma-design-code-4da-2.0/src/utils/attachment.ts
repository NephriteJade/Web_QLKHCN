import type { Language } from "@src/i18n/translations";

/** Format a byte count into a short human-readable file size. */
export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const rounded =
    unitIndex === 0
      ? Math.round(value)
      : Math.round(value * 10) / 10;
  return `${rounded} ${units[unitIndex]}`;
}

/** Locale-aware timestamp used for upload / approval metadata. */
export function formatUploadTime(
  date: Date = new Date(),
  lang: Language = "vi",
): string {
  const locale = lang === "vi" ? "vi-VN" : lang === "ja" ? "ja-JP" : "en-US";
  try {
    return date.toLocaleString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return date.toISOString();
  }
}

/** Pull a document name out of values such as "Report.pdf (1.2 MB)". */
export function extractDocumentName(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(
      /\s+-\s+[\d.,]+\s*(byte|bytes|kb|mb|gb|kilobyte|megabyte|gigabyte)\s*$/i,
      "",
    )
    .trim();
}
