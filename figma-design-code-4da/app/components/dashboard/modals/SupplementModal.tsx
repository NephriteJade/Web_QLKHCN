import { useState } from "react";
import type { TranslationDictionary } from "@/i18n/translations";

export function SupplementModal({
  label,
  t,
  onClose,
  onSubmit,
}: {
  label: string | null;
  t: TranslationDictionary;
  onClose: () => void;
  onSubmit: (note: string) => void | Promise<void>;
}) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!label) return null;

  return (
    <div className="confirm-dialog-backdrop" onClick={onClose}>
      <div className="confirm-dialog-card supplement-dialog-card" onClick={(e) => e.stopPropagation()}>
        <h4 className="confirm-dialog-title">{t.approval.supplementTitle}</h4>
        <p className="confirm-dialog-desc">{`${t.workflowNotifs.supplementSuffix} ${label}`}</p>
        <div className="supplement-dialog-note-row">
          <label className="modal-form-label">{t.approval.supplementNoteLabel}</label>
          <textarea
            className="modal-form-textarea supplement-dialog-textarea"
            value={note}
            placeholder={t.approval.supplementNotePlaceholder}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        {error && <div className="password-modal-error">{error}</div>}
        <div className="confirm-dialog-actions">
          <button
            type="button"
            className="btn-dialog-cancel"
            onClick={() => {
              setNote("");
              setError(null);
              onClose();
            }}
          >
            {t.cancel}
          </button>
          <button
            type="button"
            className="btn-dialog-ok"
            onClick={async () => {
              if (!note.trim()) {
                setError(t.approval.supplementNoteRequired);
                return;
              }
              await onSubmit(note.trim());
              setNote("");
              setError(null);
            }}
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
}
