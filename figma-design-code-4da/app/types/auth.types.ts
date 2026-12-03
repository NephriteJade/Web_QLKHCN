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
  provider?: "credentials" | "google";
}

export interface LoginCredentials {
  role: Role;
  username: string;
  password: string;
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
  resetToken: string;
  newPassword: string;
}

export interface ApiResponse<T = void> {
  success: boolean;
  message?: string;
  data?: T;
}
