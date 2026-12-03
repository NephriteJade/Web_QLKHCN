import { useState } from "react";
import "@/styles/pages/login.css";
import { authApi } from "@/api/auth.api";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { useSession } from "@/hooks/useSession";
import { errorMessage } from "@/lib/errors";
import type { Role, User } from "@/types";
import { CredentialsStep } from "./CredentialsStep";
import { LoginBackdrop, LoginBrand, RoleSelectStep } from "./LoginBackdrop";
import type { LoginStep } from "./login-constants";
import { ForgotStep, OtpStep, ResetStep } from "./RecoverySteps";

export function LoginPage() {
  const { user: sessionUser, setSessionUser, logout } = useSession();
  const [step, setStep] = useState<LoginStep>("roles");
  const [role, setRole] = useState<Role>("admin");
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [recoveryData, setRecoveryData] = useState<{
    account: string;
    phone: string;
    demoOtp: string;
    resetToken?: string;
  }>({ account: "", phone: "", demoOtp: "123456" });

  const handleLoginSuccess = async (nextUser: User) => {
    setRole(nextUser.role);
    setNoticeMessage(null);
    await setSessionUser(nextUser);
  };

  const handleGoogleQuickLogin = async (selectedRole: Role) => {
    setRole(selectedRole);
    try {
      const res = await authApi.loginWithGoogle(selectedRole);
      await handleLoginSuccess(res.user);
    } catch (err) {
      setNoticeMessage(errorMessage(err));
    }
  };

  const handleLogout = async () => {
    await logout();
    setStep("roles");
    setNoticeMessage(null);
  };

  if (sessionUser) {
    return <DashboardPage user={sessionUser} onLogout={handleLogout} />;
  }

  return (
    <div className="login-page">
      <LoginBackdrop step={step} />
      <LoginBrand />
      <main className="login-main">
        {step === "roles" && (
          <RoleSelectStep
            onSelect={(next) => {
              setRole(next);
              setStep(next);
              setNoticeMessage(null);
            }}
            onGoogleLogin={handleGoogleQuickLogin}
          />
        )}

        {(step === "admin" || step === "student" || step === "teacher") && (
          <CredentialsStep
            role={role}
            noticeMessage={noticeMessage}
            onBack={() => {
              setStep("roles");
              setNoticeMessage(null);
            }}
            onForgot={() => {
              setStep("forgot");
              setNoticeMessage(null);
            }}
            onSuccess={handleLoginSuccess}
          />
        )}

        {step === "forgot" && (
          <ForgotStep
            role={role}
            onBack={() => setStep(role)}
            onSubmit={(data) => {
              setRecoveryData(data);
              setStep("otp");
            }}
          />
        )}

        {step === "otp" && (
          <OtpStep
            account={recoveryData.account}
            phone={recoveryData.phone}
            demoOtp={recoveryData.demoOtp}
            onBack={() => setStep("forgot")}
            onSubmit={(resetToken) => {
              setRecoveryData((p) => ({ ...p, resetToken }));
              setStep("reset");
            }}
          />
        )}

        {step === "reset" && (
          <ResetStep
            account={recoveryData.account}
            resetToken={recoveryData.resetToken || ""}
            onBack={() => setStep("otp")}
            onSuccess={(msg) => {
              setNoticeMessage(msg);
              setStep(role);
            }}
          />
        )}
      </main>
    </div>
  );
}
