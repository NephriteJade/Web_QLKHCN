import { useEffect } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { authService } from "@src/services/authService";
import type { User } from "@src/types";

interface AuthGuardProps {
  user: User | null | undefined;
  fallback: ReactNode;
  children: ReactNode;
}

/**
 * Bảo vệ các màn hình nội bộ: khi chưa đăng nhập (user == null),
 * tự động điều hướng về `/` và chỉ render màn hình đăng nhập.
 */
export function AuthGuard({ user, fallback, children }: AuthGuardProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthenticated = Boolean(
    user && user.id && user.role && authService.getCurrentUser(),
  );

  useEffect(() => {
    if (!isAuthenticated && location.pathname !== "/") {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, location.pathname, navigate]);

  if (!isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
