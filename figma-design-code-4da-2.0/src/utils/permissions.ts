import type { ApprovalStatus, Role, User } from "@src/types";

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
  const titlePrefix =
    /^(?:PGS|GS|TS|ThS|BS|AS|Dr|Mr|Ms|Mrs|Prof|Professor|Assoc|Tiến sĩ|Giáo sư|Giảng sư|Phó giáo sư|PhD|博士|准教授|教授|副教授)\.?\s*/i;
  let result = (value || "").trim();
  let previous = "";
  // Academic names can stack several titles, e.g. "PGS. TS. Nguyễn Văn A".
  while (result && result !== previous) {
    previous = result;
    result = result.replace(titlePrefix, "").trim();
  }
  return result;
}

/** Chuẩn hoá tên người để so khớp chủ sở hữu bản ghi. */
export function normalizePersonName(value?: string | null): string {
  return stripAcademicTitle(value || "")
    .toLowerCase()
    .replace(/[.,;:()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Tách danh sách người được phân tách bởi dấu phẩy/chấm phẩy/xuống dòng. */
export function splitPersonList(value?: string | null): string[] {
  return (value || "")
    .split(/[,;/\n]+/)
    .map((person) => normalizePersonName(person))
    .filter(Boolean);
}

function getUserIdentityKeys(
  user: Pick<User, "fullName" | "username" | "code">,
): string[] {
  return [user.fullName, user.username, user.code]
    .map((value) => normalizePersonName(value))
    .filter(Boolean);
}

/**
 * Kiểm tra một bản ghi có liên quan tới người dùng hiện tại hay không.
 * Dùng cho các trường chứa danh sách người như sinh viên, tác giả, thành viên,
 * giảng viên hướng dẫn...
 */
export function recordInvolvesUser(
  user: Pick<User, "fullName" | "username" | "code">,
  values: Array<string | null | undefined>,
): boolean {
  const identityKeys = getUserIdentityKeys(user);
  if (identityKeys.length === 0) return false;

  return values.some((value) => {
    if (!value) return false;
    const normalizedValue = normalizePersonName(value);
    if (!normalizedValue) return false;
    if (identityKeys.includes(normalizedValue)) return true;
    return splitPersonList(value).some((person) =>
      identityKeys.includes(person),
    );
  });
}

/**
 * Quy tắc chỉnh sửa theo vai trò và trạng thái phê duyệt:
 * - Admin luôn được chỉnh sửa.
 * - Sinh viên chỉ sửa bản ghi của mình khi chưa gửi duyệt hoặc bị yêu cầu bổ sung.
 * - Giảng viên chỉ sửa bản ghi liên quan tới mình và chưa được phê duyệt.
 */
export function canEditOwnedRecord(
  role: Role,
  isOwner: boolean,
  approvalStatus?: ApprovalStatus,
): boolean {
  if (role === "admin") return true;
  if (!isOwner) return false;
  if (role === "student") {
    return !approvalStatus || approvalStatus === "supplement";
  }
  return approvalStatus !== "approved";
}
