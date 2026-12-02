import type { Role } from "@src/types";

export function mapRoleLabelToRole(label: string): Role {
  const low = (label || "").toLowerCase();
  if (low.includes("quản trị") || low.includes("admin")) return "admin";
  if (
    low.includes("giảng viên") ||
    low.includes("lecturer") ||
    low.includes("teacher")
  ) {
    return "teacher";
  }
  return "student";
}

export function roleToVietnameseLabel(role: Role): string {
  if (role === "admin") return "Quản trị viên";
  if (role === "teacher") return "Giảng viên";
  return "Sinh viên";
}

export function stripAcademicTitle(value: string): string {
  return (value || "")
    .replace(
      /^(?:PGS|GS|TS|ThS|BS|AS|Dr|Mr|Ms|Mrs|Prof|Professor|Assoc|Tiến sĩ|Giáo sư|Giảng sư|Phó giáo sư|PhD|博士|准教授|教授|副教授)\.?\s*/i,
      "",
    )
    .trim();
}
