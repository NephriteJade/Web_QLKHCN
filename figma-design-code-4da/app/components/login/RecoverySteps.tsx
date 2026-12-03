import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import { authApi } from "@/api/auth.api";
import { errorMessage } from "@/lib/errors";
import type { Role } from "@/types";
import { QUICK_FILL_HINTS } from "./login-constants";
import { BackButton, LoginField } from "./LoginBackdrop";
import { LockIcon, PhoneIcon, UserIcon } from "./login-icons";

export function ForgotStep({
  role,
  onBack,
  onSubmit,
}: {
  role: Role;
  onBack: () => void;
  onSubmit: (data: { account: string; phone: string; demoOtp: string }) => void;
}) {
  const [account, setAccount] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ account?: string; phone?: string; general?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!account.trim()) next.account = "Vui lòng nhập tên tài khoản hoặc email";
    if (phone.trim() && !/^[0-9+]{9,15}$/.test(phone.trim())) {
      next.phone = "Số điện thoại không đúng định dạng (VD: 0912345678)";
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const res = await authApi.requestOtp({ account: account.trim(), phone: phone.trim() });
      onSubmit({ account: account.trim(), phone: phone.trim(), demoOtp: res.otpPreview || "123456" });
    } catch (err) {
      setErrors({ general: errorMessage(err) });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="login-card login-card--form">
      <BackButton label="Quay lại" onClick={onBack} />
      <h1 className="form-title">Quên mật khẩu</h1>
      {errors.general && <div className="form-alert form-alert--error">{errors.general}</div>}

      <form className="login-form" onSubmit={handleSubmit}>
        <div className="field-list">
          <LoginField
            name="account"
            label="Tên tài khoản hoặc Email"
            required
            icon={<UserIcon />}
            placeholder="Nhập tên tài khoản hoặc email"
            value={account}
            onChange={(e) => {
              setAccount(e.target.value);
              if (errors.account) setErrors((p) => ({ ...p, account: undefined }));
            }}
            error={errors.account}
            disabled={isLoading}
          />
          <LoginField
            name="phone"
            label="Số điện thoại nhận OTP"
            icon={<PhoneIcon />}
            placeholder="Nhập số điện thoại"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
            }}
            error={errors.phone}
            disabled={isLoading}
          />
        </div>

        <button type="submit" className="submit-button submit-button--forgot" disabled={isLoading}>
          {isLoading ? "Đang gửi mã..." : "Gửi mã OTP"}
        </button>
      </form>

      <div className="demo-credentials-card">
        <div className="demo-credentials-header">
          <span>Gợi ý thử nghiệm:</span>
          <button
            type="button"
            className="demo-fill-btn"
            onClick={() => {
              setAccount(QUICK_FILL_HINTS[role].username);
              setPhone("0912345678");
              setErrors({});
            }}
          >
            Điền nhanh
          </button>
        </div>
        <div>Nhập tài khoản đã đăng ký để nhận mã OTP thử nghiệm.</div>
      </div>
    </section>
  );
}

export function OtpStep({
  account,
  phone,
  demoOtp = "123456",
  onBack,
  onSubmit,
}: {
  account: string;
  phone: string;
  demoOtp?: string;
  onBack: () => void;
  onSubmit: (resetToken: string) => void;
}) {
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((p) => p - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const handleOtpChange = (index: number, value: string) => {
    setError("");
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) {
      const digits = clean.slice(0, 6).split("");
      const next = [...otp];
      digits.forEach((d, i) => {
        if (i < 6) next[i] = d;
      });
      setOtp(next);
      inputRefs.current[Math.min(digits.length, 5)]?.focus();
      return;
    }
    const next = [...otp];
    next[index] = clean;
    setOtp(next);
    if (clean && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
    else if (e.key === "ArrowLeft" && index > 0) inputRefs.current[index - 1]?.focus();
    else if (e.key === "ArrowRight" && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
    if (digits.length === 0) return;
    const next = [...otp];
    digits.forEach((d, i) => {
      if (i < 6) next[i] = d;
    });
    setOtp(next);
    inputRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Vui lòng nhập đủ 6 chữ số mã xác thực");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      const res = await authApi.verifyOtp({ account, otp: code });
      onSubmit(res.resetToken);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="login-card login-card--form">
      <BackButton label="Quay lại" onClick={onBack} />
      <h1 className="form-title">Nhập mã xác thực</h1>
      {error && <div className="form-alert form-alert--error">{error}</div>}

      <form className="login-form" onSubmit={handleSubmit}>
        <p className="otp-hint">
          Nhập mã OTP gồm 6 chữ số đã được gửi đến {phone ? <strong>{phone}</strong> : "tài khoản của bạn"}.
        </p>

        <div className="otp-boxes" onPaste={handlePaste}>
          {Array.from({ length: 6 }, (_, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              className={`otp-box ${error ? "otp-box--error" : ""}`}
              inputMode="numeric"
              maxLength={1}
              value={otp[i]}
              onChange={(e) => handleOtpChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              aria-label={`Chữ số ${i + 1}`}
              disabled={isLoading}
            />
          ))}
        </div>

        <button type="submit" className="submit-button submit-button--forgot" disabled={isLoading}>
          {isLoading ? "Đang xác thực..." : "Xác thực"}
        </button>

        <div className="otp-resend">
          {timer > 0 ? (
            <span>Gửi lại mã sau <strong>{timer}s</strong></span>
          ) : (
            <button
              type="button"
              className="otp-resend-btn"
              onClick={async () => {
                setIsLoading(true);
                try {
                  await authApi.requestOtp({ account, phone });
                  setTimer(60);
                  setOtp(["", "", "", "", "", ""]);
                } catch (err) {
                  setError(errorMessage(err));
                } finally {
                  setIsLoading(false);
                }
              }}
            >
              Gửi lại mã OTP
            </button>
          )}
        </div>
      </form>

      <div className="otp-demo-badge">
        <span>Mã OTP thử nghiệm: <strong>{demoOtp}</strong></span>
        <button
          type="button"
          className="otp-quick-fill-btn"
          onClick={() => {
            setOtp((demoOtp || "123456").split(""));
            setError("");
          }}
        >
          Điền mã
        </button>
      </div>
    </section>
  );
}

export function ResetStep({
  account,
  resetToken,
  onBack,
  onSuccess,
}: {
  account: string;
  resetToken: string;
  onBack: () => void;
  onSuccess: (message: string) => void;
}) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string; general?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!newPassword) next.newPassword = "Vui lòng nhập mật khẩu mới";
    else if (newPassword.length < 6) next.newPassword = "Mật khẩu mới phải có tối thiểu 6 ký tự";
    if (!confirmPassword) next.confirmPassword = "Vui lòng nhập lại mật khẩu mới";
    else if (confirmPassword !== newPassword) next.confirmPassword = "Mật khẩu xác nhận không khớp";

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      await authApi.resetPassword({ account, resetToken, newPassword });
      onSuccess("Đặt lại mật khẩu thành công! Hãy đăng nhập lại.");
    } catch (err) {
      setErrors({ general: errorMessage(err) });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="login-card login-card--form">
      <BackButton label="Quay lại" onClick={onBack} />
      <h1 className="form-title">Tạo mật khẩu mới</h1>
      {errors.general && <div className="form-alert form-alert--error">{errors.general}</div>}

      <form className="login-form" onSubmit={handleSubmit}>
        <div className="field-list">
          <LoginField
            name="newPassword"
            label="Mật khẩu mới"
            required
            icon={<LockIcon />}
            placeholder="Tối thiểu 6 ký tự"
            type="password"
            toggle
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={errors.newPassword}
            disabled={isLoading}
            autoComplete="new-password"
          />
          <LoginField
            name="confirmPassword"
            label="Xác nhận mật khẩu mới"
            required
            icon={<LockIcon />}
            placeholder="Nhập lại mật khẩu mới"
            type="password"
            toggle
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            disabled={isLoading}
            autoComplete="new-password"
          />
        </div>

        <button type="submit" className="submit-button submit-button--forgot" disabled={isLoading}>
          {isLoading ? "Đang xác nhận..." : "Xác nhận"}
        </button>
      </form>
    </section>
  );
}
