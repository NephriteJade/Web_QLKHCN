import type { TranslationDictionary } from "@src/i18n/translations";

interface DeleteConfirmProps {
  isOpen: boolean;
  itemLabel?: string | undefined;
  onCancel: () => void;
  onConfirm: () => void;
  t: TranslationDictionary;
}

export function DeleteConfirm({
  isOpen,
  itemLabel,
  onCancel,
  onConfirm,
  t,
}: DeleteConfirmProps) {
  if (!isOpen) return null;

  return (
    <div className="confirm-dialog-backdrop" onClick={onCancel}>
      <div
        className="confirm-dialog-card"
        style={{ maxWidth: 400 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h4 className="confirm-dialog-title">{t.crud.deleteTitle}</h4>
        <p className="confirm-dialog-desc">
          {t.crud.deleteConfirmMsg}
          {itemLabel ? (
            <>
              {" "}
              <strong style={{ color: "#be123c" }}>"{itemLabel}"</strong>?
            </>
          ) : (
            "?"
          )}
        </p>
        <div className="confirm-dialog-actions">
          <button type="button" className="btn-dialog-cancel" onClick={onCancel}>
            {t.cancel}
          </button>
          <button type="button" className="btn-dialog-logout" onClick={onConfirm}>
            {t.crud.deleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
