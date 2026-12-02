import { createContext, useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { authService } from "@src/services/authService";
import type {
  ApiResponse,
  LoginCredentials,
  Role,
  UpdateProfileDto,
  User,
} from "@src/types";

export interface AuthContextValue {
  currentUser: User | null;
  isAuthenticated: boolean;
  setCurrentUser: (user: User | null) => void;
  login: (credentials: LoginCredentials) => Promise<ApiResponse<User>>;
  loginWithGoogle: (role?: Role, customEmail?: string) => Promise<ApiResponse<User>>;
  updateProfile: (patch: UpdateProfileDto) => User | null;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Luôn khởi tạo ở trạng thái chưa đăng nhập (null) để tránh auto-login
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = authService.getCurrentUser();
    if (saved) {
      setCurrentUser(saved);
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const res = await authService.login(credentials);
    if (res.success && res.data) {
      setCurrentUser(res.data);
    }
    return res;
  }, []);

  const loginWithGoogle = useCallback(
    async (role: Role = "student", customEmail?: string) => {
      const res = await authService.loginWithGoogle(role, customEmail);
      if (res.success && res.data) {
        setCurrentUser(res.data);
      }
      return res;
    },
    [],
  );

  const updateProfile = useCallback((patch: UpdateProfileDto) => {
    const updated = authService.updateCurrentUserProfile(patch);
    if (updated) {
      setCurrentUser(updated);
    }
    return updated;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        setCurrentUser,
        login,
        loginWithGoogle,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
