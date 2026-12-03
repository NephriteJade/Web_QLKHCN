import { ApiError } from "@/lib/api/client";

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
  CODE_ALREADY_EXISTS: "Mã tài khoản này đã tồn tại.",
  CANNOT_DELETE_SELF: "Bạn không thể tự xóa tài khoản của chính mình.",
  CANNOT_DEACTIVATE_SELF: "Bạn không thể tự khóa tài khoản của chính mình.",
  LAST_SYSTEM_ADMIN: "Không thể gỡ hoặc khóa quản trị viên hệ thống cuối cùng.",
  VALIDATION_ERROR: "Thông tin nhập chưa hợp lệ. Vui lòng kiểm tra lại.",
  EMPTY_FILE: "Tệp tải lên bị rỗng.",
  FILE_TOO_LARGE: "Tệp vượt quá giới hạn dung lượng 10 MB.",
  INVALID_FILE_NAME: "Tên tệp không hợp lệ.",
  UNSUPPORTED_DOCUMENT_TYPE: "Định dạng tệp minh chứng không được hỗ trợ.",
  RESOURCE_NOT_FOUND: "Không tìm thấy bản ghi dữ liệu.",
  INTERNAL_ERROR: "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
};

const BY_STATUS: Record<number, string> = {
  400: "Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin.",
  401: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu.",
  409: "Dữ liệu bị trùng hoặc xung đột. Vui lòng tải lại.",
  413: "Tệp tải lên quá lớn.",
  429: "Bạn thao tác quá nhanh. Vui lòng đợi một lát.",
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const byCode = error.code ? MESSAGES[error.code] : undefined;
    if (byCode) return byCode;
    const byStatus = BY_STATUS[error.status];
    if (byStatus) return byStatus;
    return error.status >= 500 ? MESSAGES.INTERNAL_ERROR ?? error.message : error.message;
  }
  if (error instanceof TypeError) {
    return "Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.";
  }
  return "Đã có lỗi xảy ra. Vui lòng thử lại.";
}
