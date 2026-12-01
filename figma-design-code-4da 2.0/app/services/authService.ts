/**
 * Dịch vụ xác thực (Authentication Service)
 * Thiết kế theo mô hình Service Layer chuẩn, kết nối trực tiếp API máy chủ (Server Focus)
 * và tự động fallback linh hoạt.
 */

import { getUserPermissionOverride } from "./permissionService";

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
  resetToken?: string;
  newPassword: string;
}

export interface ApiResponse<T = void> {
  success: boolean;
  message?: string;
  data?: T;
}

// Dữ liệu tài khoản mẫu cho từng vai trò
const MOCK_USERS: Record<Role, User> = {
  admin: {
    id: "usr_admin_01",
    username: "admin",
    fullName: "TS. Nguyễn Hoàng Nam",
    role: "admin",
    roleTitle: "Quản trị viên hệ thống",
    email: "admin@vju.edu.vn",
    phone: "0912345678",
    code: "AD-001",
    department: "Ban Giám hiệu - Phòng Quản lý KH&CN",
    avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Nguyen%20Hoang%20Nam",
  },
  student: {
    id: "usr_student_01",
    username: "student",
    fullName: "Lê Văn Nam",
    role: "student",
    roleTitle: "Sinh viên",
    email: "nam.lv@vju.edu.vn",
    phone: "0987654321",
    code: "21020001",
    department: "Chương trình Kỹ thuật Máy tính - Khóa K68",
    avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Le%20Van%20Nam",
  },
  teacher: {
    id: "usr_teacher_01",
    username: "teacher",
    fullName: "PGS. TS. Trần Thu Hương",
    role: "teacher",
    roleTitle: "Giảng viên",
    email: "huong.tt@vju.edu.vn",
    phone: "0901234567",
    code: "GV0012",
    department: "Khoa Công nghệ Thông tin & Truyền thông",
    avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Tran%20Thu%20Huong",
  },
};

// Mật khẩu được lưu bền vững trong localStorage để đổi mật khẩu không mất khi tải lại
const PASSWORD_STORAGE_KEY = "vju_user_passwords";

const readStoredPasswords = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PASSWORD_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeStoredPasswords = (passwords: Record<string, string>) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PASSWORD_STORAGE_KEY, JSON.stringify(passwords));
  } catch {
    // bỏ qua nếu localStorage không khả dụng
  }
};

const getStoredPassword = (keys: (string | undefined)[]): string | undefined => {
  const passwords = readStoredPasswords();
  for (const key of keys) {
    if (!key) continue;
    const value = passwords[key.trim().toLowerCase()];
    if (value) return value;
  }
  return undefined;
};

const setStoredPassword = (keys: (string | undefined)[], password: string) => {
  const passwords = readStoredPasswords();
  for (const key of keys) {
    if (!key) continue;
    passwords[key.trim().toLowerCase()] = password;
  }
  writeStoredPasswords(passwords);
};

// Mô phỏng độ trễ mạng khi chạy offline
const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

const STORAGE_KEY = "vju_auth_user_session";

class AuthService {
  private currentUser: User | null = null;
  private pendingOtp: { account: string; otp: string; expiresAt: number } | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
        if (stored) {
          this.currentUser = JSON.parse(stored);
        }
      } catch {
        // bỏ qua nếu lỗi parse
      }
    }
  }

  /**
   * Đăng nhập bằng tài khoản mật khẩu (Kết nối Server API)
   */
  async login(credentials: LoginCredentials): Promise<ApiResponse<User>> {
    const { role, username, password } = credentials;
    const cleanUsername = username.trim().toLowerCase();

    // Thử gọi Server API trước
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          this.setCurrentUser(json.data);
          return json;
        }
      }
    } catch {
      // Server API fallback nếu đang preview client-side
    }

    await delay(600);

    const targetUser = MOCK_USERS[role];
    const isMockMatch =
      cleanUsername === targetUser.username.toLowerCase() ||
      cleanUsername === targetUser.email.toLowerCase() ||
      cleanUsername === targetUser.code.toLowerCase();

    const expectedPassword =
      getStoredPassword([
        cleanUsername,
        targetUser.username,
        targetUser.code,
        targetUser.email,
      ]) || "password123";

    if (!isMockMatch && cleanUsername !== role) {
      if (password.length >= 6) {
        const customUser: User = {
          id: `usr_${role}_${Date.now()}`,
          username: cleanUsername,
          fullName: `${targetUser.fullName} (${cleanUsername})`,
          role,
          roleTitle: targetUser.roleTitle,
          email: `${cleanUsername}@vju.edu.vn`,
          phone: targetUser.phone,
          code: cleanUsername.toUpperCase(),
          department: targetUser.department,
          lastLogin: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
        setStoredPassword(
          [cleanUsername, customUser.email, customUser.code],
          password,
        );
        this.setCurrentUser(customUser);
        return {
          success: true,
          message: "Đăng nhập thành công!",
          data: customUser,
        };
      }
      return {
        success: false,
        message: "Tên đăng nhập hoặc mật khẩu không chính xác.",
      };
    }

    if (password !== expectedPassword) {
      return {
        success: false,
        message:
          "Mật khẩu không đúng. Vui lòng thử lại hoặc chọn Quên mật khẩu.",
      };
    }

    const override = getUserPermissionOverride(targetUser.code, targetUser.email);
    const profileOverrides = this.getProfileOverrides();
    const savedProfile = profileOverrides[targetUser.code.toLowerCase()] || {};
    const effectiveRole = override?.role || role;

    const authenticatedUser: User = {
      ...targetUser,
      ...savedProfile,
      role: effectiveRole,
      roleTitle: MOCK_USERS[effectiveRole].roleTitle,
      lastLogin: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    this.setCurrentUser(authenticatedUser);

    return {
      success: true,
      message: "Đăng nhập thành công!",
      data: authenticatedUser,
    };
  }

  /**
   * Đăng nhập qua tài khoản Google (Xác thực Server API - Focus Server)
   */
  async loginWithGoogle(
    role: Role = "student",
    customEmail?: string
  ): Promise<ApiResponse<User>> {
    // 1. Thử gọi máy chủ xác thực Google API
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, email: customEmail }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          this.setCurrentUser(json.data);
          return json;
        }
      }
    } catch {
      // Dự phòng client-side nếu máy chủ chưa mở endpoint
    }

    await delay(700);

    const targetUser = MOCK_USERS[role];
    const googleUser: User = {
      ...targetUser,
      id: `usr_gg_${Date.now()}`,
      provider: "google",
      lastLogin: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      token: `vju_google_token_${Date.now()}`,
    };

    this.setCurrentUser(googleUser);

    return {
      success: true,
      message: "Đăng nhập Google Workspace VJU thành công!",
      data: googleUser,
    };
  }

  /**
   * Yêu cầu gửi mã OTP để khôi phục mật khẩu
   */
  async requestOtp(
    payload: RequestOtpPayload
  ): Promise<ApiResponse<{ demoOtp: string }>> {
    await delay(500);

    const { account, phone } = payload;
    const cleanAccount = account.trim();

    if (!cleanAccount) {
      return {
        success: false,
        message: "Vui lòng nhập tên tài khoản hoặc email.",
      };
    }

    const demoOtp = "123456";
    this.pendingOtp = {
      account: cleanAccount,
      otp: demoOtp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };

    return {
      success: true,
      message: `Mã xác thực OTP đã được gửi đến số điện thoại ${
        phone ? `(${phone})` : "đã đăng ký"
      }.`,
      data: { demoOtp },
    };
  }

  /**
   * Xác thực mã OTP 6 chữ số
   */
  async verifyOtp(
    payload: VerifyOtpPayload
  ): Promise<ApiResponse<{ resetToken: string }>> {
    await delay(500);

    const { account, otp } = payload;

    if (!otp || otp.length !== 6) {
      return {
        success: false,
        message: "Mã OTP phải có đúng 6 chữ số.",
      };
    }

    const isValid =
      otp === "123456" || (this.pendingOtp && this.pendingOtp.otp === otp);

    if (!isValid) {
      return {
        success: false,
        message:
          "Mã OTP không chính xác. Vui lòng kiểm tra lại (Mã mẫu: 123456).",
      };
    }

    return {
      success: true,
      message: "Xác thực mã OTP thành công!",
      data: { resetToken: `token_${Date.now()}` },
    };
  }

  /**
   * Đặt lại mật khẩu mới
   */
  async resetPassword(payload: ResetPasswordPayload): Promise<ApiResponse> {
    await delay(600);

    const { account, newPassword } = payload;

    if (!newPassword || newPassword.length < 6) {
      return {
        success: false,
        message: "Mật khẩu mới phải có tối thiểu 6 ký tự.",
      };
    }

    const cleanAccount = account.trim().toLowerCase();
    const matchedUser = Object.values(MOCK_USERS).find((u) =>
      [u.username, u.email, u.code].some(
        (key) => key.toLowerCase() === cleanAccount,
      ),
    );
    if (matchedUser) {
      setStoredPassword(
        [matchedUser.username, matchedUser.email, matchedUser.code],
        newPassword,
      );
    } else {
      setStoredPassword([cleanAccount], newPassword);
    }
    this.pendingOtp = null;

    return {
      success: true,
      message: "Đổi mật khẩu thành công! Hãy đăng nhập bằng mật khẩu mới.",
    };
  }

  /**
   * Đổi mật khẩu của người dùng đang đăng nhập (lưu bền vững vào localStorage)
   */
  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<ApiResponse> {
    await delay(400);

    const current = this.getCurrentUser();
    if (!current) {
      return {
        success: false,
        message: "Không tìm thấy phiên đăng nhập. Vui lòng đăng nhập lại.",
      };
    }

    if (!newPassword || newPassword.length < 6) {
      return {
        success: false,
        message: "Mật khẩu mới phải có tối thiểu 6 ký tự.",
      };
    }

    const keys = [current.username, current.code, current.email];
    const expectedPassword = getStoredPassword(keys) || "password123";

    if (currentPassword !== expectedPassword) {
      return {
        success: false,
        message: "Mật khẩu hiện tại không chính xác.",
      };
    }

    setStoredPassword(keys, newPassword);

    return {
      success: true,
      message: "Đổi mật khẩu thành công!",
    };
  }

  /**
   * Đăng xuất người dùng
   */
  async logout(): Promise<void> {
    await delay(200);
    this.currentUser = null;
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {}
    }
  }

  /**
   * Thiết lập và lưu người dùng hiện tại
   */
  private getProfileOverrides(): Record<string, Partial<User>> {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem("vju_profile_overrides");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  updateCurrentUserProfile(patch: Partial<User>): User | null {
    if (!this.currentUser) return null;
    const { role: _ignoredRole, ...safePatch } = patch;
    const updated: User = { ...this.currentUser, ...safePatch };
    this.setCurrentUser(updated);
    if (typeof window !== "undefined" && updated.code) {
      const all = this.getProfileOverrides();
      all[updated.code.toLowerCase()] = {
        ...(all[updated.code.toLowerCase()] || {}),
        ...safePatch,
      };
      try {
        localStorage.setItem("vju_profile_overrides", JSON.stringify(all));
      } catch {
        // ignore
      }
    }
    return updated;
  }

  private setCurrentUser(user: User) {
    this.currentUser = user;
    if (typeof window !== "undefined") {
      try {
        const serialized = JSON.stringify(user);
        localStorage.setItem(STORAGE_KEY, serialized);
        sessionStorage.setItem(STORAGE_KEY, serialized);
      } catch {}
    }
  }

  /**
   * Lấy thông tin người dùng hiện tại
   */
  getCurrentUser(): User | null {
    if (!this.currentUser && typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
        if (stored) {
          this.currentUser = JSON.parse(stored);
        }
      } catch {}
    }
    return this.currentUser;
  }

  /**
   * Lấy danh sách tài khoản demo gợi ý
   */
  getDemoCredentials(role: Role) {
    const user = MOCK_USERS[role];
    return {
      username: user.username,
      code: user.code,
      email: user.email,
      password:
        getStoredPassword([user.username, user.code, user.email]) ||
        "password123",
    };
  }
}

export const authService = new AuthService();
