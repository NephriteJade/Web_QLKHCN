import type { TranslationDictionary } from "@/i18n/translations";

export function LogoutConfirmModal({
  isOpen,
  t,
  onCancel,
  onConfirm,
}: {
  isOpen: boolean;
  t: TranslationDictionary;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="confirm-dialog-backdrop" onClick={onCancel}>
      <div className="confirm-dialog-card" onClick={(e) => e.stopPropagation()}>
        <h4 className="confirm-dialog-title">{t.confirmLogoutTitle}</h4>
        {t.confirmLogoutDesc ? <p className="confirm-dialog-desc">{t.confirmLogoutDesc}</p> : null}
        <div className="confirm-dialog-actions">
          <button type="button" className="btn-dialog-cancel" onClick={onCancel}>
            {t.cancel}
          </button>
          <button type="button" className="btn-dialog-logout" onClick={onConfirm}>
            {t.logout}
          </button>
        </div>
      </div>
    </div>
  );
}
