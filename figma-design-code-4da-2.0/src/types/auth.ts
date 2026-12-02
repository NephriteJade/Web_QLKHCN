export type Role = "admin" | "student" | "teacher";

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  roleTitle: string;
  email: string;
  phone: string;
  code: string;
  department: string;
  avatarUrl?: string;
  lastLogin?: string;
  token?: string;
  provider?: "credentials" | "google";
  sessionVerified?: boolean;
  authenticatedAt?: number;
  /**
   * Phiên bản của session được lưu. Chỉ các phiên do người dùng thực sự đăng
   * nhập ở phiên bản hiện tại mới được khôi phục; session cũ/seed sẵn bị xoá.
   */
  sessionVersion?: number;
}

export interface LoginCredentials {
  role: Role;
  username: string;
  password: string;
}

export interface UpdateProfileDto {
  fullName?: string;
  email?: string;
  phone?: string;
  department?: string;
  avatarUrl?: string;
}

export interface RequestOtpPayload {
  account: string;
  phone?: string;
}

export interface VerifyOtpPayload {
  account: string;
  otp: string;
}

export interface ResetPasswordPayload {
  account: string;
  resetToken?: string;
  newPassword: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface ApiResponse<T = void> {
  success: boolean;
  message?: string;
  data?: T;
}
