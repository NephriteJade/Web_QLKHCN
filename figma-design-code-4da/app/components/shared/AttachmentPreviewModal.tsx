import { attachmentsApi } from "@/api/attachments.api";
import type { Language, TranslationDictionary } from "@/i18n/translations";
import { formatFileSize, formatUploadTime } from "@/lib/attachment";
import type { AttachmentMeta } from "@/types";

interface AttachmentPreviewModalProps {
  attachment: AttachmentMeta | null;
  lang: Language;
  t: TranslationDictionary;
  onClose: () => void;
}

export function AttachmentPreviewModal({
  attachment,
  lang,
  t,
  onClose,
}: AttachmentPreviewModalProps) {
  if (!attachment) return null;

  return (
    <div className="attachment-preview-backdrop" onClick={onClose}>
      <div className="attachment-preview-card" onClick={(e) => e.stopPropagation()}>
        <div className="attachment-preview-header">
          <h4 className="attachment-preview-title">{t.attachment.previewTitle}</h4>
          <button
            type="button"
            className="crud-modal-close"
            onClick={onClose}
            aria-label={t.close}
          >
            ✕
          </button>
        </div>

        <div className="attachment-preview-grid">
          <div className="attachment-preview-row">
            <span className="attachment-preview-label">{t.attachment.fileName}</span>
            <span className="attachment-preview-value">{attachment.name}</span>
          </div>
          <div className="attachment-preview-row">
            <span className="attachment-preview-label">{t.attachment.fileSize}</span>
            <span className="attachment-preview-value">
              {formatFileSize(attachment.size) || t.attachment.unknownSize}
            </span>
          </div>
          <div className="attachment-preview-row">
            <span className="attachment-preview-label">{t.attachment.uploadedAt}</span>
            <span className="attachment-preview-value">
              {attachment.uploadedAt
                ? formatUploadTime(new Date(attachment.uploadedAt), lang)
                : "—"}
            </span>
          </div>
          <div className="attachment-preview-row">
            <span className="attachment-preview-label">{t.attachment.fileType}</span>
            <span className="attachment-preview-value">
              {attachment.mimeType ||
                attachment.name.split(".").pop()?.toUpperCase() ||
                t.attachment.notAvailable}
            </span>
          </div>
        </div>

        <div className="attachment-preview-actions">
          {attachment.id && (
            <a
              className="btn-modal-submit"
              href={attachmentsApi.downloadUrl(attachment.id)}
              target="_blank"
              rel="noreferrer"
            >
              {t.attachment.previewBtn}
            </a>
          )}
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
