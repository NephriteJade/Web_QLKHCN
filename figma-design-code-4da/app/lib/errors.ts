import { ApiError } from "@/lib/api/client";

export interface UiErrorInfo {
  title: string;
  message: string;
  status?: number;
  code?: string;
}

const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "Tên đăng nhập hoặc mật khẩu không chính xác.",
  ACCOUNT_LOCKED: "Tài khoản đang bị tạm khóa. Vui lòng liên hệ quản trị viên.",
  ACCOUNT_INACTIVE: "Tài khoản đã bị vô hiệu hóa.",
  ACCOUNT_ANONYMIZED: "Tài khoản đã được ẩn danh dữ liệu cá nhân.",
  UNAUTHORIZED: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  CSRF_INVALID: "Phiên bảo mật CSRF đã hết hạn. Vui lòng thử lại.",
  PERMISSION_DENIED: "Bạn không có quyền thực hiện thao tác này.",
  CURRENT_PASSWORD_INVALID: "Mật khẩu hiện tại không đúng.",
  OTP_INVALID: "Mã OTP không chính xác hoặc không còn hiệu lực.",
  OTP_EXPIRED: "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.",
  OTP_MAX_ATTEMPTS_EXCEEDED: "Bạn đã nhập sai mã OTP quá số lần cho phép.",
  GOOGLE_DOMAIN_NOT_ALLOWED: "Chỉ hỗ trợ email thuộc tên miền Trường Đại học Việt Nhật (VJU).",
  GOOGLE_ACCOUNT_NOT_REGISTERED: "Email VJU này chưa được đăng ký trên hệ thống.",
  GOOGLE_ACCOUNT_MISMATCH: "Tài khoản Google không khớp với tài khoản đã liên kết.",
  EMAIL_ALREADY_EXISTS: "Email này đã tồn tại trên hệ thống.",
  CODE_ALREADY_EXISTS: "Mã này đã tồn tại trên hệ thống (trùng mã). Vui lòng nhập mã khác.",
  DUPLICATE_CODE: "Mã này đã tồn tại trên hệ thống (trùng mã). Vui lòng nhập mã khác.",
  CONFLICT: "Dữ liệu bị trùng lặp hoặc xung đột với bản ghi hiện có. Vui lòng kiểm tra lại.",
  CANNOT_DELETE_SELF: "Bạn không thể tự xóa tài khoản của chính mình.",
  CANNOT_DEACTIVATE_SELF: "Bạn không thể tự khóa tài khoản của chính mình.",
  LAST_SYSTEM_ADMIN: "Không thể gỡ hoặc khóa quản trị viên hệ thống cuối cùng.",
  VALIDATION_ERROR: "Dữ liệu nhập chưa hợp lệ. Vui lòng kiểm tra lại các trường thông tin.",
  EMPTY_FILE: "Tệp tải lên bị rỗng.",
  FILE_TOO_LARGE: "Tệp vượt quá giới hạn dung lượng 10 MB.",
  INVALID_FILE_NAME: "Tên tệp không hợp lệ.",
  UNSUPPORTED_DOCUMENT_TYPE: "Định dạng tệp minh chứng không được hỗ trợ.",
  RESOURCE_NOT_FOUND: "Không tìm thấy bản ghi dữ liệu.",
  NOT_FOUND: "Không tìm thấy bản ghi dữ liệu.",
  NETWORK_ERROR: "Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.",
  INTERNAL_ERROR: "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
};

const BY_STATUS: Record<number, string> = {
  0: "Không kết nối được máy chủ. Vui lòng kiểm tra kết nối mạng hoặc trạng thái Backend.",
  400: "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại thông tin đã nhập.",
  401: "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu hoặc bản ghi yêu cầu.",
  409: "Dữ liệu bị trùng mã hoặc xung đột với bản ghi hiện có. Vui lòng kiểm tra lại.",
  413: "Tệp tải lên quá lớn.",
  429: "Bạn thao tác quá nhanh. Vui lòng đợi một lát.",
};

const STATUS_TITLE_MAP: Record<number, string> = {
  0: "Lỗi kết nối máy chủ",
  400: "Dữ liệu không hợp lệ",
  401: "Chưa đăng nhập hoặc hết phiên",
  403: "Không có quyền truy cập",
  404: "Không tìm thấy dữ liệu",
  409: "Trùng mã / Xung đột dữ liệu",
  413: "Tệp quá lớn",
  429: "Thao tác quá nhanh",
};

export function toUiErrorInfo(error: unknown): UiErrorInfo {
  if (error instanceof ApiError) {
    const byCode = error.code ? MESSAGES[error.code] : undefined;
    const byStatus = BY_STATUS[error.status];
    const message: string =
      byCode ||
      byStatus ||
      (error.status >= 500
        ? MESSAGES.INTERNAL_ERROR
        : error.message || "Đã có lỗi xảy ra. Vui lòng thử lại.") ||
      "Đã có lỗi xảy ra. Vui lòng thử lại.";

    const title =
      STATUS_TITLE_MAP[error.status] ||
      (error.status >= 500 ? "Lỗi hệ thống máy chủ" : "Đã xảy ra lỗi");

    return {
      title,
      message,
      status: error.status,
      code: error.code,
    };
  }

  if (error instanceof TypeError) {
    return {
      title: "Lỗi kết nối máy chủ",
      message: "Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      status: 0,
      code: "NETWORK_ERROR",
    };
  }

  if (error instanceof Error && error.message.trim()) {
    return {
      title: "Đã xảy ra lỗi",
      message: error.message.trim(),
    };
  }

  return {
    title: "Đã xảy ra lỗi",
    message: "Đã có lỗi xảy ra. Vui lòng thử lại.",
  };
}

export function errorMessage(error: unknown): string {
  return toUiErrorInfo(error).message;
}

export function getVietnameseErrorMessage(error: unknown): string {
  return errorMessage(error);
}