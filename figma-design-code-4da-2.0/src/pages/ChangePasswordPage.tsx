import type { FormEvent } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "@src/components/icons/LoginIcons";
import type { TranslationDictionary } from "@src/i18n/translations";

interface ChangePasswordPageProps {
  t: TranslationDictionary;
  oldPassword: string;
  setOldPassword: (val: string) => void;
  newPassword: string;
  setNewPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  showOldPass: boolean;
  setShowOldPass: (val: boolean) => void;
  showNewPass: boolean;
  setShowNewPass: (val: boolean) => void;
  showConfirmPass: boolean;
  setShowConfirmPass: (val: boolean) => void;
  isPasswordConfirmOpen: boolean;
  setIsPasswordConfirmOpen: (val: boolean) => void;
  onSubmit: (e: FormEvent) => void;
  onConfirmChange: () => void;
}

export function ChangePasswordPage({
  t,
  oldPassword,
  setOldPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  showOldPass,
  setShowOldPass,
  showNewPass,
  setShowNewPass,
  showConfirmPass,
  setShowConfirmPass,
  isPasswordConfirmOpen,
  setIsPasswordConfirmOpen,
  onSubmit,
  onConfirmChange,
}: ChangePasswordPageProps) {
  return (
    <div className="password-page-wrap">
      <div className="password-card-box">
        <h2 className="password-card-title">{t.changePassword}</h2>
        <form onSubmit={onSubmit} className="password-form-list">
          <label className="field">
            <span className="field-label">
              {t.passwordOld}
              <span className="field-label--req">*</span>
            </span>
            <span className="field-box">
              <LockIcon />
              <input
                className="field-input"
                type={showOldPass ? "text" : "password"}
                placeholder={t.passwordOldPlaceholder}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="field-toggle"
                onClick={() => setShowOldPass(!showOldPass)}
              >
                {showOldPass ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </span>
          </label>

          <label className="field">
            <span className="field-label">
              {t.passwordNew}
              <span className="field-label--req">*</span>
            </span>
            <span className="field-box">
              <LockIcon />
              <input
                className="field-input"
                type={showNewPass ? "text" : "password"}
                placeholder={t.passwordNewPlaceholder}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="field-toggle"
                onClick={() => setShowNewPass(!showNewPass)}
              >
                {showNewPass ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </span>
          </label>

          <label className="field">
            <span className="field-label">
              {t.passwordConfirm} <span className="field-label--req">*</span>
            </span>
            <span className="field-box">
              <LockIcon />
              <input
                className="field-input"
                type={showConfirmPass ? "text" : "password"}
                placeholder={t.passwordConfirmPlaceholder}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="field-toggle"
                onClick={() => setShowConfirmPass(!showConfirmPass)}
              >
                {showConfirmPass ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </span>
          </label>

          <button type="submit" className="password-submit-btn">
            {t.passwordSaveBtn}
          </button>
        </form>
      </div>

      {isPasswordConfirmOpen && (
        <div
          className="confirm-dialog-backdrop"
          onClick={() => setIsPasswordConfirmOpen(false)}
        >
          <div
            className="confirm-dialog-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="confirm-dialog-title">{t.changePassword}?</h4>
            <div className="confirm-dialog-actions">
              <button
                type="button"
                className="btn-dialog-cancel"
                onClick={() => setIsPasswordConfirmOpen(false)}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn-dialog-ok"
                onClick={onConfirmChange}
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
