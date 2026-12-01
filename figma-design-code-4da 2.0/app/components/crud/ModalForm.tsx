import { useState, useEffect } from "react";
import type { FormEvent, ChangeEvent } from "react";
import type { Language, TranslationDictionary } from "@/i18n/translations";
import type { AttachmentMeta } from "@/components/dashboard/dashboard-data";
import { formatFileSize, formatUploadTime, extractDocumentName } from "@/lib/attachment";
import { CloudUploadIcon, SendAirplaneIcon, CalendarIcon } from "@/components/dashboard/dashboard-icons";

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
  placeholder?: string;
  options?: FieldOption[];
  defaultValue?: string | number;
  fullWidth?: boolean;
}

interface ModalFormProps<T extends Record<string, any>> {
  isOpen: boolean;
  title: string;
  tabs?: ModalTabDef[] | undefined;
  fields: FormFieldSchema[];
  initialValues?: Partial<T> | null | undefined;
  showUpload?: boolean;
  submitLabel?: string;
  lang?: Language;
  onClose: () => void;
  onSubmit: (values: Record<string, any>) => void;
  t: TranslationDictionary;
}

export function ModalForm<T extends Record<string, any>>({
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
  const [values, setValues] = useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = useState<string>(tabs?.[0]?.id || "default");
  const [attachment, setAttachment] = useState<AttachmentMeta | null>(null);
  const [manualDocName, setManualDocName] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(tabs?.[0]?.id || "default");
    setValidationError(null);

    const initialAttachment =
      ((initialValues as any)?.attachment as AttachmentMeta | null | undefined) ?? null;
    const existingName =
      initialAttachment?.name ||
      extractDocumentName((initialValues as any)?.proofFile as string | undefined);
    setManualDocName(existingName);
    setAttachment(
      initialAttachment ||
        (existingName
          ? { name: existingName, size: 0, uploadedAt: "" }
          : null),
    );

    const next: Record<string, any> = {};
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

  const handleFileDrop = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const nextAttachment: AttachmentMeta = {
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
    if (file.type) {
      nextAttachment.mimeType = file.type;
    }
    setAttachment(nextAttachment);
    setManualDocName(file.name);
    e.target.value = "";
  };

  const handleManualDocName = (value: string) => {
    setManualDocName(value);
    setAttachment((prev) => {
      if (!value.trim()) return null;
      if (prev) return { ...prev, name: value };
      return { name: value, size: 0, uploadedAt: "" };
    });
  };

  const handleRemoveAttachment = () => {
    setAttachment(null);
    setManualDocName("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    for (const f of fields) {
      if (f.required) {
        const val = values[f.name];
        const isEmpty = val === undefined || val === null || String(val).trim() === "";
        if (isEmpty) {
          if (tabs && f.tab) setActiveTab(f.tab);
          setValidationError(`${f.label}: ${t.crud.requiredField}`);
          return;
        }
      }
    }
    setValidationError(null);

    const finalValues: Record<string, any> = { ...values };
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
        nextAttachment = {
          name: trimmedName,
          size: 0,
          uploadedAt: new Date().toISOString(),
        };
      }
      finalValues.attachment = nextAttachment;
      finalValues.proofFile = nextAttachment
        ? nextAttachment.size > 0
          ? `${nextAttachment.name} (${formatFileSize(nextAttachment.size)})`
          : nextAttachment.name
        : "";
    }

    onSubmit(finalValues);
  };

  const visibleFields =
    tabs && tabs.length > 0
      ? fields.filter((f) => (f.tab || tabs[0]?.id) === activeTab)
      : fields;

  const isLastTab = !tabs || tabs.length === 0 || activeTab === tabs[tabs.length - 1]?.id;

  return (
    <div className="course-modal-backdrop" onClick={onClose}>
      <div className="course-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Fixed Header */}
        <div style={{ flexShrink: 0 }}>
          <div className="crud-modal-header" style={{ marginBottom: 12, paddingBottom: 10 }}>
            <h3 className="course-modal-title">{title}</h3>
            <button
              type="button"
              className="crud-modal-close"
              onClick={onClose}
              aria-label={t.close}
            >
              ✕
            </button>
          </div>

          {tabs && tabs.length > 0 && (
            <div className="course-modal-tabs" style={{ marginBottom: 12 }}>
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

          {validationError && (
            <div
              style={{
                background: "#fff1f2",
                border: "1px solid #fecdd3",
                color: "#be123c",
                borderRadius: 8,
                padding: "7px 12px",
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              {validationError}
            </div>
          )}
        </div>

        {/* Scrollable Body + Fixed Footer */}
        <form className="modal-form-shell" onSubmit={handleSubmit} noValidate>
          <div className="modal-tab-content">
            {visibleFields.map((field) => {
              const val = values[field.name] ?? "";
              return (
                <div key={field.name} className="modal-form-row">
                  <label className="modal-form-label">
                    {field.label}
                    {field.required ? <span style={{ color: "#be123c" }}> *</span> : null}
                  </label>

                  {field.type === "select" ? (
                    <select
                      className="modal-form-select"
                      value={String(val)}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                      }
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
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                      }
                    />
                  ) : field.type === "date" ? (
                    <div className="modal-date-box">
                      <input
                        type="text"
                        value={String(val)}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                        }
                      />
                      <span className="modal-date-icon">
                        <CalendarIcon />
                      </span>
                    </div>
                  ) : (
                    <input
                      className="modal-form-input"
                      type={field.type === "number" ? "number" : "text"}
                      value={val}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [field.name]:
                            field.type === "number" ? Number(e.target.value) : e.target.value,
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
                  <input type="file" style={{ display: "none" }} onChange={handleFileDrop} />
                  <CloudUploadIcon />
                  <span className="upload-prompt-text">
                    {attachment ? (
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
                      {t.attachment.fileSize}:{" "}
                      {formatFileSize(attachment.size) || t.attachment.unknownSize}
                    </span>
                    <span>
                      {t.attachment.uploadedAt}:{" "}
                      {attachment.uploadedAt
                        ? formatUploadTime(new Date(attachment.uploadedAt), lang)
                        : "—"}
                    </span>
                    <button
                      type="button"
                      className="btn-remove-attachment"
                      onClick={handleRemoveAttachment}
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
            <button type="submit" className="btn-modal-submit">
              <SendAirplaneIcon />
              <span>{submitLabel || t.submitApproval}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
