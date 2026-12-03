import type { ReactNode, RefObject } from "react";
import { EditPencilIcon } from "@/components/dashboard/dashboard-icons";
import type { Language, TranslationDictionary } from "@/i18n/translations";
import { extractDocumentName, formatFileSize, formatUploadTime } from "@/lib/attachment";
import type { AttachmentMeta } from "@/types";

export interface DetailField<T> {
  label: string;
  value: (item: T) => ReactNode;
  highlight?: boolean;
}

interface TableDetailCardProps<T extends { stt: string }> {
  item: T;
  detailCardRef: RefObject<HTMLDivElement | null>;
  detailTitle?: (item: T) => string;
  detailFields: DetailField<T>[];
  showApproval: boolean;
  canApprove: boolean;
  canEdit: boolean;
  lang: Language;
  t: TranslationDictionary;
  approvalStatusText: (status?: string) => string;
  approvalStatusClass: (status?: string) => string;
  onApprove?: (item: T) => void;
  onRequestSupplement?: (item: T) => void;
  onEdit: (item: T) => void;
  onPreviewAttachment: (att: AttachmentMeta) => void;
}

export function TableDetailCard<T extends { stt: string }>({
  item,
  detailCardRef,
  detailTitle,
  detailFields,
  showApproval,
  canApprove,
  canEdit,
  lang,
  t,
  approvalStatusText,
  approvalStatusClass,
  onApprove,
  onRequestSupplement,
  onEdit,
  onPreviewAttachment,
}: TableDetailCardProps<T>) {
  const getAttachment = (): AttachmentMeta | null => {
    const meta = (item as Record<string, unknown>).attachment as AttachmentMeta | null | undefined;
    if (meta && meta.name) return meta;
    const proofFile = (item as Record<string, unknown>).proofFile as string | undefined;
    if (proofFile) {
      return { name: extractDocumentName(proofFile), size: 0, uploadedAt: "" };
    }
    return null;
  };

  const selectedAttachment = getAttachment();
  const statusVal = (item as Record<string, unknown>).approvalStatus as string | undefined;

  return (
    <div className="selected-record-card" ref={detailCardRef}>
      <div className="selected-record-header">
        <div>
          <div className="selected-record-tag">{t.selectedRecordTitle}</div>
          <div className="selected-record-name">
            {detailTitle ? detailTitle(item) : item.stt}
          </div>
        </div>
        <div className="selected-record-actions">
          {showApproval && (
            <span className={`approval-badge ${approvalStatusClass(statusVal)}`}>
              {approvalStatusText(statusVal)}
            </span>
          )}
          {showApproval && canApprove && (
            <>
              <button type="button" className="btn-approve-record" onClick={() => onApprove?.(item)}>
                {t.approval.approveBtn}
              </button>
              <button
                type="button"
                className="btn-supplement-record"
                onClick={() => onRequestSupplement?.(item)}
              >
                {t.approval.requestBtn}
              </button>
            </>
          )}
          {canEdit && (
            <button type="button" className="btn-edit-selected" onClick={() => onEdit(item)}>
              <EditPencilIcon />
              <span>{t.editRecord}</span>
            </button>
          )}
        </div>
      </div>

      <div className="record-fields-grid">
        {detailFields.map((df, i) => (
          <div key={i} className="record-field-item">
            <span className="record-field-label">{df.label}</span>
            <span className={`record-field-value ${df.highlight ? "record-field-value--highlight" : ""}`}>
              {df.value(item)}
            </span>
          </div>
        ))}
      </div>

      {selectedAttachment && (
        <div className="attachment-block">
          <div className="attachment-block-header">
            <span className="attachment-block-title">{t.attachment.sectionTitle}</span>
            <button
              type="button"
              className="btn-preview-attachment"
              onClick={() => onPreviewAttachment(selectedAttachment)}
            >
              {t.attachment.previewBtn}
            </button>
          </div>
          <div className="attachment-block-body">
            <span className="attachment-file-name">{selectedAttachment.name}</span>
            <span className="attachment-file-meta">
              {formatFileSize(selectedAttachment.size) || t.attachment.unknownSize}
              {" · "}
              {selectedAttachment.uploadedAt
                ? formatUploadTime(new Date(selectedAttachment.uploadedAt), lang)
                : "—"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
