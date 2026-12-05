export type JsonRecord = Record<string, unknown>;

export function asRecord(value: unknown): JsonRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

export function text(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return "";
}

export function num(...values: unknown[]): number | undefined {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return undefined;
}

export function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/** Đổi `yyyy-mm-dd` (BE) sang `dd/mm/yyyy` để hiển thị trong bảng/form. */
export function displayDate(value: unknown): string {
  const raw = text(value);
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : raw;
}

/** Đổi `dd/mm/yyyy` (FE) sang `yyyy-mm-dd` (LocalDate của Spring). */
export function isoDate(value: unknown): string | undefined {
  const raw = text(value);
  if (!raw) return undefined;
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const match = raw.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  return match
    ? `${match[3]}-${twoDigits(Number(match[2]))}-${twoDigits(Number(match[1]))}`
    : raw;
}

export function normalizeKey(value: unknown): string {
  return text(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function overviewStatus(
  value: unknown,
): "need_supplement" | "processing" | "on_time" | "done" {
  const key = normalizeKey(value);
  if (key === "need_supplement" || key.includes("bo sung")) return "need_supplement";
  if (key === "on_time" || key.includes("dung han")) return "on_time";
  if (key === "done" || key.includes("hoan thanh")) return "done";
  return "processing";
}

export function projectStatus(value: unknown): "doing" | "pending_report" | "done" {
  const key = normalizeKey(value);
  if (key.includes("nop") || key.includes("nghiem thu") || key === "done" || key === "submitted") {
    return "done";
  }
  if (key.includes("bao cao") || key.includes("cho") || key === "pending_report") {
    return "pending_report";
  }
  return "doing";
}

export function guidanceStatus(value: unknown): "doing" | "pending_defense" | "defended" {
  const key = normalizeKey(value);
  if (key.includes("da bao ve") || key === "defended" || key.includes("hoan thanh")) {
    return "defended";
  }
  if (key.includes("cho bao ve") || key === "pending_defense") return "pending_defense";
  return "doing";
}

export function conferenceStatus(value: unknown): "open" | "upcoming" | "ended" {
  const key = normalizeKey(value);
  if (key.includes("ket thuc") || key === "ended" || key.includes("closed")) return "ended";
  if (key.includes("sap") || key === "upcoming") return "upcoming";
  return "open";
}

export function registrationStatus(value: unknown): "open" | "registered" | "declined" {
  const key = normalizeKey(value);
  if (key.includes("da dang ky") || key === "registered") return "registered";
  if (key.includes("tu choi") || key === "declined") return "declined";
  return "open";
}

export function backendProjectStatus(value: unknown): string {
  const status = projectStatus(value);
  return status === "done" ? "Đã nộp" : status === "pending_report" ? "Chờ báo cáo" : "Đang thực hiện";
}

export function backendGuidanceStatus(value: unknown): string {
  const status = guidanceStatus(value);
  return status === "defended"
    ? "Đã bảo vệ"
    : status === "pending_defense"
      ? "Chờ bảo vệ"
      : "Đang thực hiện";
}

export function backendConferenceStatus(value: unknown): string {
  const status = conferenceStatus(value);
  return status === "ended" ? "Đã kết thúc" : status === "upcoming" ? "Sắp diễn ra" : "Đang mở";
}

export function withStt(record: JsonRecord, index: number): string {
  return text(record.stt) || twoDigits(index + 1);
}
