import { useState } from "react";
import type { FormEvent } from "react";
import { authApi } from "@/api/auth.api";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/login/login-icons";
import type { TranslationDictionary } from "@/i18n/translations";
import { errorMessage } from "@/lib/errors";

interface ChangePasswordModalProps {
  isOpen: boolean;
  t: TranslationDictionary;
  onClose: () => void;
  onSuccess: () => void;
}

export function ChangePasswordModal({
  isOpen,
  t,
  onClose,
  onSuccess,
}: ChangePasswordModalProps) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOld(false);
    setShowNew(false);
    setShowConfirm(false);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!oldPassword.trim()) {
      setError(t.passwordOldRequired);
      return;
    }
    if (newPassword.length < 6) {
      setError(t.passwordMinLength);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t.passwordMismatch);
      return;
    }

    setIsSaving(true);
    try {
      await authApi.changePassword(oldPassword, newPassword);
      resetForm();
      onSuccess();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="confirm-dialog-backdrop"
      onClick={() => {
        resetForm();
        onClose();
      }}
    >
      <div className="password-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="password-modal-header">
          <h4 className="password-modal-title">{t.changePassword}</h4>
          <button
            type="button"
            className="crud-modal-close"
            onClick={() => {
              resetForm();
              onClose();
            }}
            aria-label={t.close}
          >
            ✕
          </button>
        </div>

        <form className="password-modal-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field-label">
              {t.passwordOld}
              <span className="field-label--req">*</span>
            </span>
            <span className="field-box">
              <LockIcon />
              <input
                className="field-input"
                type={showOld ? "text" : "password"}
                placeholder={t.passwordOldPlaceholder}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
              <button type="button" className="field-toggle" onClick={() => setShowOld((v) => !v)}>
                {showOld ? <EyeOffIcon /> : <EyeIcon />}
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
                type={showNew ? "text" : "password"}
                placeholder={t.passwordNewPlaceholder}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button type="button" className="field-toggle" onClick={() => setShowNew((v) => !v)}>
                {showNew ? <EyeOffIcon /> : <EyeIcon />}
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
                type={showConfirm ? "text" : "password"}
                placeholder={t.passwordConfirmPlaceholder}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button type="button" className="field-toggle" onClick={() => setShowConfirm((v) => !v)}>
                {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </span>
          </label>

          {error && <div className="password-modal-error">{error}</div>}

          <div className="password-modal-actions">
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={() => {
                resetForm();
                onClose();
              }}
            >
              {t.cancel}
            </button>
            <button type="submit" className="btn-modal-submit" disabled={isSaving}>
              {t.passwordSaveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
