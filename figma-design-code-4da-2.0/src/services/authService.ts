import { MOCK_USERS } from "@src/mocks/users";
import { API_ENDPOINTS, buildApiUrl } from "@src/services/apiClient";
import { getUserPermissionOverride } from "@src/services/permissionService";
import type {
  ApiResponse,
  LoginCredentials,
  RequestOtpPayload,
  ResetPasswordPayload,
  Role,
  UpdateProfileDto,
  User,
  VerifyOtpPayload,
} from "@src/types";
import { formatLoginTime } from "@src/utils/date";

const PASSWORD_STORAGE_KEY = "vju_user_passwords";
const STORAGE_KEY = "vju_auth_user_session";

/**
 * Phiên bản session hiện tại. Session không có phiên bản này (ví dụ session
 * admin được seed sẵn bởi bản cũ) sẽ bị coi là không hợp lệ và bị xoá khi
 * khởi động, buộc người dùng phải đăng nhập lại.
 */
export const AUTH_SESSION_VERSION = 2;

const VALID_ROLES: ReadonlySet<Role> = new Set(["admin", "student", "teacher"]);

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
    // ignore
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

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

export function isValidAuthenticatedUser(candidate: unknown): candidate is User {
  if (!candidate || typeof candidate !== "object") return false;
  const u = candidate as Record<string, unknown>;
  return (
    typeof u.id === "string" &&
    u.id.trim().length > 0 &&
    typeof u.username === "string" &&
    u.username.trim().length > 0 &&
    typeof u.role === "string" &&
    VALID_ROLES.has(u.role as Role) &&
    typeof u.token === "string" &&
    u.token.trim().length > 0 &&
    u.sessionVerified === true &&
    u.sessionVersion === AUTH_SESSION_VERSION
  );
}

export class AuthService {
  private currentUser: User | null = null;
  private pendingOtp: { account: string; otp: string; expiresAt: number } | null =
    null;

  constructor() {
    this.currentUser = this.readValidStoredSession();
  }

  private clearStoredSession() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {}
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  private readValidStoredSession(): User | null {
    if (typeof window === "undefined") return null;
    try {
      const stored =
        window.sessionStorage.getItem(STORAGE_KEY) ||
        window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return null;
      const parsed: unknown = JSON.parse(stored);
      if (isValidAuthenticatedUser(parsed)) {
        return parsed;
      }
      this.clearStoredSession();
      return null;
    } catch {
      this.clearStoredSession();
      return null;
    }
  }

  private buildVerifiedSession(user: User, fallbackRole: Role): User {
    const resolvedRole: Role = VALID_ROLES.has(user.role) ? user.role : fallbackRole;
    const baseUser = MOCK_USERS[resolvedRole];
    return {
      ...baseUser,
      ...user,
      role: resolvedRole,
      roleTitle: user.roleTitle || baseUser.roleTitle,
      phone: user.phone ?? baseUser.phone,
      token:
        typeof user.token === "string" && user.token.trim().length > 0
          ? user.token
          : `vju_session_${Date.now()}`,
      sessionVerified: true,
      authenticatedAt: Date.now(),
      sessionVersion: AUTH_SESSION_VERSION,
    };
  }

  async login(credentials: LoginCredentials): Promise<ApiResponse<User>> {
    const { role, username, password } = credentials;
    const cleanUsername = username.trim().toLowerCase();

    try {
      const res = await fetch(buildApiUrl(API_ENDPOINTS.auth.login), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const verifiedUser = this.buildVerifiedSession(json.data, role);
          this.setCurrentUser(verifiedUser);
          return { ...json, data: verifiedUser };
        }
      }
    } catch {
      // Fallback client-side khi server API chưa khả dụng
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
          token: `vju_session_${Date.now()}`,
          sessionVerified: true,
          authenticatedAt: Date.now(),
          sessionVersion: AUTH_SESSION_VERSION,
          lastLogin: formatLoginTime(),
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
      token: `vju_session_${Date.now()}`,
      sessionVerified: true,
      authenticatedAt: Date.now(),
      sessionVersion: AUTH_SESSION_VERSION,
      lastLogin: formatLoginTime(),
    };
    this.setCurrentUser(authenticatedUser);

    return {
      success: true,
      message: "Đăng nhập thành công!",
      data: authenticatedUser,
    };
  }

  async loginWithGoogle(
    role: Role = "student",
    customEmail?: string,
  ): Promise<ApiResponse<User>> {
    try {
      const res = await fetch(buildApiUrl(API_ENDPOINTS.auth.google), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, email: customEmail }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const verifiedUser = this.buildVerifiedSession(json.data, role);
          this.setCurrentUser(verifiedUser);
          return { ...json, data: verifiedUser };
        }
      }
    } catch {
      // Fallback client-side khi máy chủ chưa mở endpoint
    }

    await delay(700);

    const targetUser = MOCK_USERS[role];
    const googleUser: User = {
      ...targetUser,
      id: `usr_gg_${Date.now()}`,
      provider: "google",
      lastLogin: formatLoginTime(),
      token: `vju_google_token_${Date.now()}`,
      sessionVerified: true,
      authenticatedAt: Date.now(),
      sessionVersion: AUTH_SESSION_VERSION,
    };

    this.setCurrentUser(googleUser);

    return {
      success: true,
      message: "Đăng nhập Google Workspace VJU thành công!",
      data: googleUser,
    };
  }

  async requestOtp(
    payload: RequestOtpPayload,
  ): Promise<ApiResponse<{ demoOtp: string }>> {
    await delay(500);
    const cleanAccount = payload.account.trim();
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
        payload.phone ? `(${payload.phone})` : "đã đăng ký"
      }.`,
      data: { demoOtp },
    };
  }

  async verifyOtp(
    payload: VerifyOtpPayload,
  ): Promise<ApiResponse<{ resetToken: string }>> {
    await delay(500);
    const { otp } = payload;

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

  async logout(): Promise<void> {
    this.currentUser = null;
    this.clearStoredSession();
  }

  private getProfileOverrides(): Record<string, Partial<User>> {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem("vju_profile_overrides");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  updateCurrentUserProfile(patch: UpdateProfileDto): User | null {
    const current = this.getCurrentUser();
    if (!current) return null;
    const updated: User = { ...current, ...patch };
    this.setCurrentUser(updated);
    if (typeof window !== "undefined" && updated.code) {
      const all = this.getProfileOverrides();
      all[updated.code.toLowerCase()] = {
        ...(all[updated.code.toLowerCase()] || {}),
        ...patch,
      };
      try {
        window.localStorage.setItem("vju_profile_overrides", JSON.stringify(all));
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
        window.localStorage.setItem(STORAGE_KEY, serialized);
        window.sessionStorage.setItem(STORAGE_KEY, serialized);
      } catch {}
    }
  }

  getCurrentUser(): User | null {
    if (!this.currentUser) {
      this.currentUser = this.readValidStoredSession();
      return this.currentUser;
    }
    if (!isValidAuthenticatedUser(this.currentUser)) {
      this.currentUser = null;
      this.clearStoredSession();
      return null;
    }
    return this.currentUser;
  }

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
