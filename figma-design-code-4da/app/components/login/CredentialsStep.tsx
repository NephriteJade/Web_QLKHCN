import { useState } from "react";
import type { FormEvent } from "react";
import { authApi } from "@/api/auth.api";
import { errorMessage } from "@/lib/errors";
import type { Role, User } from "@/types";
import { QUICK_FILL_HINTS } from "./login-constants";
import { BackButton, LoginField } from "./LoginBackdrop";
import { GoogleIcon, LockIcon, UserIcon } from "./login-icons";

export function CredentialsStep({
  role,
  onBack,
  onForgot,
  onSuccess,
  noticeMessage,
}: {
  role: Role;
  onBack: () => void;
  onForgot: () => void;
  onSuccess: (user: User) => void;
  noticeMessage?: string | null;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
    general?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!username.trim()) newErrors.username = "Vui lòng nhập tên đăng nhập hoặc mã số";
    if (!password) newErrors.password = "Vui lòng nhập mật khẩu";
    else if (password.length < 6) newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const res = await authApi.login({ role, username: username.trim(), password });
      onSuccess(res.user);
    } catch (err) {
      setErrors({ general: errorMessage(err) });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrors({});
    setIsGoogleLoading(true);
    try {
      const res = await authApi.loginWithGoogle(role);
      onSuccess(res.user);
    } catch (err) {
      setErrors({ general: errorMessage(err) });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const hint = QUICK_FILL_HINTS[role];

  return (
    <section className="login-card login-card--form">
      <BackButton label="Chọn vai trò khác" onClick={onBack} />
      <h1 className="form-title">
        {role === "student" ? (
          <>
            Đăng nhập <span className="role-accent--student">Sinh viên</span>
          </>
        ) : role === "teacher" ? (
          <>
            Đăng nhập <span className="role-accent--teacher">Giảng viên</span>
          </>
        ) : (
          "Đăng nhập Quản trị viên"
        )}
      </h1>
      <p className="form-subtitle">Nhập tên đăng nhập và truy cập hệ thống quản lý</p>

      {noticeMessage && <div className="form-alert form-alert--success">{noticeMessage}</div>}
      {errors.general && <div className="form-alert form-alert--error">{errors.general}</div>}

      <form className="login-form" onSubmit={handleSubmit}>
        <div className="field-list">
          <LoginField
            name="username"
            label="Tên đăng nhập"
            required
            icon={<UserIcon />}
            placeholder="Nhập tên đăng nhập"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errors.username) setErrors((p) => ({ ...p, username: undefined }));
            }}
            error={errors.username}
            disabled={isLoading || isGoogleLoading}
            autoComplete="username"
          />
          <LoginField
            name="password"
            label="Mật khẩu"
            required
            icon={<LockIcon />}
            placeholder="Nhập mật khẩu"
            type="password"
            toggle
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
            error={errors.password}
            disabled={isLoading || isGoogleLoading}
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          className={`submit-button submit-button--${role}`}
          disabled={isLoading || isGoogleLoading}
        >
          {isLoading ? (
            <span className="submit-button-content">
              <span className="submit-spinner" />
              Đang đăng nhập...
            </span>
          ) : (
            "Đăng nhập"
          )}
        </button>

        <div className="login-divider">
          <span>Hoặc</span>
        </div>

        <button
          type="button"
          className="google-login-btn"
          onClick={handleGoogleLogin}
          disabled={isLoading || isGoogleLoading}
        >
          <GoogleIcon />
          {isGoogleLoading ? "Đang xác thực Google..." : "Tài khoản Google (@vju.edu.vn)"}
        </button>

        <button
          type="button"
          className="forgot-link"
          onClick={onForgot}
          disabled={isLoading || isGoogleLoading}
        >
          Quên mật khẩu?
        </button>
      </form>

      <div className="demo-credentials-card">
        <div className="demo-credentials-header">
          <span>Tài khoản mẫu gợi ý:</span>
          <button
            type="button"
            className="demo-fill-btn"
            onClick={() => {
              setUsername(hint.username);
              setPassword(hint.password);
              setErrors({});
            }}
          >
            Điền nhanh
          </button>
        </div>
        <div>
          Tài khoản: <strong>{hint.username}</strong> | Mật khẩu: <strong>{hint.password}</strong>
        </div>
      </div>
    </section>
  );
}
