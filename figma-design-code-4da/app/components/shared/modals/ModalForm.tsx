import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { attachmentsApi } from "@/api/attachments.api";
import { CalendarIcon, CloudUploadIcon, SendAirplaneIcon } from "@/components/dashboard/dashboard-icons";
import { resolveFormFieldIndicator, sanitizeFormLabel } from "@/forms/form-field-meta";
import type { Language, TranslationDictionary } from "@/i18n/translations";
import { extractDocumentName, formatFileSize, formatUploadTime } from "@/lib/attachment";
import { errorMessage } from "@/lib/errors";
import type { AttachmentMeta } from "@/types";

export interface FieldOption {
  value: string;
  label: string;
}

export interface ModalTabDef {
  id: string;
  label: string;
}

export interface FormFieldSchema {
  name: string;
  label: string;
  tab?: string;
  type?: "text" | "number" | "select" | "textarea" | "date";
  required?: boolean;
  optional?: boolean;
  hideIndicator?: boolean;
  placeholder?: string;
  options?: FieldOption[];
  defaultValue?: string | number;
  fullWidth?: boolean;
}

interface ModalFormProps<T extends Record<string, unknown>> {
  isOpen: boolean;
  title: string;
  tabs?: ModalTabDef[] | undefined;
  fields: FormFieldSchema[];
  initialValues?: Partial<T> | null | undefined;
  showUpload?: boolean;
  submitLabel?: string;
  lang?: Language;
  onClose: () => void;
  onSubmit: (values: Record<string, unknown>) => void | Promise<void>;
  t: TranslationDictionary;
}

export function ModalForm<T extends Record<string, unknown>>({
  isOpen,
  title,
  tabs,
  fields,
  initialValues,
  showUpload = false,
  submitLabel,
  lang = "vi",
  onClose,
  onSubmit,
  t,
}: ModalFormProps<T>) {
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [activeTab, setActiveTab] = useState<string>(tabs?.[0]?.id || "default");
  const [attachment, setAttachment] = useState<AttachmentMeta | null>(null);
  const [manualDocName, setManualDocName] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(tabs?.[0]?.id || "default");
    setValidationError(null);

    const initialAttachment =
      ((initialValues as Record<string, unknown> | undefined)?.attachment as AttachmentMeta | null | undefined) ?? null;
    const existingName =
      initialAttachment?.name ||
      extractDocumentName((initialValues as Record<string, unknown> | undefined)?.proofFile as string | undefined);
    setManualDocName(existingName);
    setAttachment(initialAttachment || (existingName ? { name: existingName, size: 0, uploadedAt: "" } : null));

    const next: Record<string, unknown> = {};
    for (const f of fields) {
      if (initialValues && initialValues[f.name] !== undefined && initialValues[f.name] !== null) {
        next[f.name] = initialValues[f.name];
      } else if (f.defaultValue !== undefined) {
        next[f.name] = f.defaultValue;
      } else if (f.type === "select" && f.options && f.options.length > 0) {
        next[f.name] = f.options[0]?.value ?? "";
      } else if (f.type === "number") {
        next[f.name] = 0;
      } else {
        next[f.name] = "";
      }
    }
    setValues(next);
  }, [isOpen, initialValues, fields, tabs]);

  if (!isOpen) return null;

  const handleFileDrop = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setValidationError(null);
    setIsUploading(true);
    try {
      const res = await attachmentsApi.upload(file);
      setAttachment(res.attachment);
      setManualDocName(res.attachment.name);
    } catch (err) {
      setValidationError(errorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualDocName = (value: string) => {
    setManualDocName(value);
    setAttachment((prev) => {
      if (!value.trim()) return null;
      if (prev) return { ...prev, name: value };
      return { name: value, size: 0, uploadedAt: "" };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    for (const f of fields) {
      if (f.required) {
        const val = values[f.name];
        if (val === undefined || val === null || String(val).trim() === "") {
          if (tabs && f.tab) setActiveTab(f.tab);
          setValidationError(`${sanitizeFormLabel(f.label)}: ${t.crud.requiredField}`);
          return;
        }
      }
    }
    setValidationError(null);

    const finalValues: Record<string, unknown> = { ...values };
    if (showUpload) {
      let nextAttachment = attachment;
      const trimmedName = manualDocName.trim();
      if (nextAttachment) {
        nextAttachment = {
          ...nextAttachment,
          name: trimmedName || nextAttachment.name,
          uploadedAt: nextAttachment.uploadedAt || new Date().toISOString(),
        };
      } else if (trimmedName) {
        nextAttachment = { name: trimmedName, size: 0, uploadedAt: new Date().toISOString() };
      }
      finalValues.attachment = nextAttachment;
      finalValues.proofFile = nextAttachment
        ? nextAttachment.size > 0
          ? `${nextAttachment.name} (${formatFileSize(nextAttachment.size)})`
          : nextAttachment.name
        : "";
    }

    await onSubmit(finalValues);
  };

  const visibleFields =
    tabs && tabs.length > 0
      ? fields.filter((f) => (f.tab || tabs[0]?.id) === activeTab)
      : fields;
  const isLastTab = !tabs || tabs.length === 0 || activeTab === tabs[tabs.length - 1]?.id;

  return (
    <div className="course-modal-backdrop" onClick={onClose}>
      <div className="course-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-sticky-head">
          <div className="crud-modal-header modal-header-compact">
            <h3 className="course-modal-title">{title}</h3>
            <button type="button" className="crud-modal-close" onClick={onClose} aria-label={t.close}>
              ✕
            </button>
          </div>

          {tabs && tabs.length > 0 && (
            <div className="course-modal-tabs modal-tabs-spaced">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`modal-tab-pill ${activeTab === tab.id ? "modal-tab-pill--active" : ""}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setValidationError(null);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {validationError && <div className="modal-validation-error">{validationError}</div>}
        </div>

        <form className="modal-form-shell" onSubmit={handleSubmit} noValidate>
          <div className="modal-tab-content">
            {visibleFields.map((field) => {
              const val = values[field.name] ?? "";
              const indicator = resolveFormFieldIndicator({
                required: field.required,
                optional: field.optional,
                hideIndicator: field.hideIndicator ?? true,
              });
              const cleanLabel = sanitizeFormLabel(field.label);
              return (
                <div key={field.name} className="modal-form-row">
                  <label className="modal-form-label">
                    {cleanLabel}
                    {indicator === "required" ? <span className="vju-text-crimson"> *</span> : null}
                  </label>

                  {field.type === "select" ? (
                    <select
                      className="modal-form-select"
                      value={String(val)}
                      onChange={(e) => setValues((p) => ({ ...p, [field.name]: e.target.value }))}
                    >
                      {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      className="modal-form-textarea"
                      value={String(val)}
                      placeholder={field.placeholder}
                      onChange={(e) => setValues((p) => ({ ...p, [field.name]: e.target.value }))}
                    />
                  ) : field.type === "date" ? (
                    <div className="modal-date-box">
                      <input
                        type="text"
                        value={String(val)}
                        placeholder={field.placeholder}
                        onChange={(e) => setValues((p) => ({ ...p, [field.name]: e.target.value }))}
                      />
                      <span className="modal-date-icon">
                        <CalendarIcon />
                      </span>
                    </div>
                  ) : (
                    <input
                      className="modal-form-input"
                      type={field.type === "number" ? "number" : "text"}
                      value={String(val)}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setValues((p) => ({
                          ...p,
                          [field.name]: field.type === "number" ? Number(e.target.value) : e.target.value,
                        }))
                      }
                    />
                  )}
                </div>
              );
            })}

            {showUpload && isLastTab && (
              <div className="modal-upload-block">
                <label className="modal-upload-zone">
                  <input type="file" className="hidden-file-input" onChange={handleFileDrop} />
                  <CloudUploadIcon />
                  <span className="upload-prompt-text">
                    {isUploading ? (
                      <strong>Uploading...</strong>
                    ) : attachment ? (
                      <strong>
                        {t.selectedFilePrefix} {attachment.name}
                        {attachment.size > 0 ? ` (${formatFileSize(attachment.size)})` : ""}
                      </strong>
                    ) : (
                      <>
                        <span className="upload-highlight">{t.uploadPrompt}</span> {t.uploadDrag}
                      </>
                    )}
                  </span>
                </label>

                <div className="modal-manual-name-row">
                  <label className="modal-form-label">{t.attachment.manualNameLabel}</label>
                  <input
                    className="modal-form-input"
                    type="text"
                    value={manualDocName}
                    placeholder={t.attachment.manualNamePlaceholder}
                    onChange={(e) => handleManualDocName(e.target.value)}
                  />
                </div>

                {attachment && (
                  <div className="modal-attachment-meta">
                    <span>
                      {t.attachment.fileSize}: {formatFileSize(attachment.size) || t.attachment.unknownSize}
                    </span>
                    <span>
                      {t.attachment.uploadedAt}:{" "}
                      {attachment.uploadedAt ? formatUploadTime(new Date(attachment.uploadedAt), lang) : "—"}
                    </span>
                    <button
                      type="button"
                      className="btn-remove-attachment"
                      onClick={() => {
                        setAttachment(null);
                        setManualDocName("");
                      }}
                    >
                      {t.attachment.remove}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="modal-footer-actions">
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              {t.cancel}
            </button>
            <button type="submit" className="btn-modal-submit" disabled={isUploading}>
              <SendAirplaneIcon />
              <span>{submitLabel || t.submitApproval}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
