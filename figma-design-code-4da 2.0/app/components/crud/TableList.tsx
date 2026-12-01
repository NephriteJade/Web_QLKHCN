import { useState, useMemo, useRef, useEffect } from "react";
import type { ReactNode } from "react";
import type { Language, TranslationDictionary } from "@/i18n/translations";
import type { AttachmentMeta } from "@/components/dashboard/dashboard-data";
import { formatFileSize, formatUploadTime, extractDocumentName } from "@/lib/attachment";
import { EditPencilIcon } from "@/components/dashboard/dashboard-icons";
import * as XLSX from "xlsx";

export interface TableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (item: T, isSelected: boolean) => ReactNode;
  /** Plain-text value used when exporting the table to CSV. */
  csvValue?: (item: T) => string | number;
}

export interface DetailField<T> {
  label: string;
  value: (item: T) => ReactNode;
  highlight?: boolean;
}

export interface FilterConfig<T> {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  predicate: (item: T, filterVal: string) => boolean;
}

interface TableListProps<T extends { stt: string }> {
  breadcrumbLabel: string;
  title: string;
  data: T[];
  columns: TableColumn<T>[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchPlaceholder: string;
  searchPredicate: (item: T, query: string) => boolean;
  filter?: FilterConfig<T>;
  selectedItem: T | null;
  onSelectItem: (item: T | null) => void;
  detailTitle?: (item: T) => string;
  detailFields?: DetailField<T>[];
  canCreate?: boolean;
  canEdit?: boolean | ((item: T) => boolean);
  canDelete?: boolean | ((item: T) => boolean);
  extraRowActions?: ((item: T) => ReactNode) | undefined;
  onAddNew: () => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  topSlot?: ReactNode;
  /** Show approval status column / detail fields and admin actions. */
  showApproval?: boolean;
  canApprove?: boolean;
  onApprove?: (item: T) => void;
  onRequestSupplement?: (item: T) => void;
  /** Base name for the downloaded CSV file. */
  csvFileName?: string;
  lang?: Language;
  t: TranslationDictionary;
}

function TrashIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

export function TableList<T extends { stt: string }>({
  breadcrumbLabel,
  title,
  data,
  columns,
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  searchPredicate,
  filter,
  selectedItem,
  onSelectItem,
  detailTitle,
  detailFields,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  extraRowActions,
  onAddNew,
  onEdit,
  onDelete,
  topSlot,
  showApproval = false,
  canApprove = false,
  onApprove,
  onRequestSupplement,
  csvFileName,
  lang = "vi",
  t,
}: TableListProps<T>) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [previewAttachment, setPreviewAttachment] = useState<AttachmentMeta | null>(null);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const tableWrapRef = useRef<HTMLDivElement>(null);
  const detailCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isExportMenuOpen) return;
    const handleExportOutsideMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (exportMenuRef.current?.contains(target)) return;
      setIsExportMenuOpen(false);
    };
    document.addEventListener("mousedown", handleExportOutsideMouseDown);
    return () => document.removeEventListener("mousedown", handleExportOutsideMouseDown);
  }, [isExportMenuOpen]);

  useEffect(() => {
    if (!selectedItem) return;
    const handleOutsideMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (tableWrapRef.current?.contains(target)) return;
      if (detailCardRef.current?.contains(target)) return;
      if (target.closest(".data-filters-group")) return;
      if (
        target.closest(".course-modal-backdrop") ||
        target.closest(".confirm-dialog-backdrop") ||
        target.closest(".attachment-preview-backdrop") ||
        target.closest(".floating-toast-alert")
      ) {
        return;
      }
      onSelectItem(null);
    };
    document.addEventListener("mousedown", handleOutsideMouseDown);
    return () => document.removeEventListener("mousedown", handleOutsideMouseDown);
  }, [selectedItem, onSelectItem]);

  const approvalStatusText = (status?: string) => {
    if (status === "approved") return t.approval.approved;
    if (status === "supplement") return t.approval.supplement;
    if (status === "pending") return t.approval.pending;
    return t.approval.notSubmitted;
  };

  const approvalStatusClass = (status?: string) => {
    if (status === "approved") return "approval-badge--approved";
    if (status === "supplement") return "approval-badge--supplement";
    if (status === "pending") return "approval-badge--pending";
    return "approval-badge--none";
  };

  const getAttachment = (item: T): AttachmentMeta | null => {
    const meta = (item as any).attachment as AttachmentMeta | null | undefined;
    if (meta && meta.name) return meta;
    const proofFile = (item as any).proofFile as string | undefined;
    if (proofFile) {
      return {
        name: extractDocumentName(proofFile),
        size: 0,
        uploadedAt: "",
      };
    }
    return null;
  };

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.filter((item) => {
      const matchSearch = !q || searchPredicate(item, q);
      const matchFilter = !filter || filter.value === "all" || filter.predicate(item, filter.value);
      return matchSearch && matchFilter;
    });
  }, [data, searchQuery, searchPredicate, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedData = filteredData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const checkEdit = (item: T) => (typeof canEdit === "function" ? canEdit(item) : canEdit);
  const checkDelete = (item: T) => (typeof canDelete === "function" ? canDelete(item) : canDelete);

  const effectiveColumns: TableColumn<T>[] = useMemo(() => {
    if (!showApproval) return columns;
    return [
      ...columns,
      {
        key: "__approvalStatus",
        header: t.approval.statusLabel,
        render: (item) => (
          <span
            className={`approval-badge ${approvalStatusClass((item as any).approvalStatus)}`}
          >
            {approvalStatusText((item as any).approvalStatus)}
          </span>
        ),
        csvValue: (item) => approvalStatusText((item as any).approvalStatus),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns, showApproval, t]);

  const effectiveDetailFields: DetailField<T>[] | undefined = useMemo(() => {
    if (!detailFields || !showApproval) return detailFields;
    return [
      ...detailFields,
      {
        label: t.approval.statusLabel,
        value: (item: T) => approvalStatusText((item as any).approvalStatus),
        highlight: true,
      },
      {
        label: t.approval.submittedBy,
        value: (item: T) => (item as any).submittedBy || "—",
      },
      {
        label: t.approval.updatedAt,
        value: (item: T) => {
          const value = (item as any).approvalUpdatedAt as string | undefined;
          return value ? formatUploadTime(new Date(value), lang) : "—";
        },
      },
      {
        label: t.approval.noteLabel,
        value: (item: T) => (item as any).approvalNote || "—",
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailFields, showApproval, lang, t]);

  const buildExportRows = (): { header: string[]; rows: (string | number)[][] } => {
    const header = effectiveColumns.map((col) => col.header);
    const rows = filteredData.map((item) =>
      effectiveColumns.map((col) => {
        if (col.csvValue) return col.csvValue(item);
        const raw = (item as any)[col.key];
        return raw === undefined || raw === null ? "" : String(raw);
      }),
    );
    return { header, rows };
  };

  const downloadTextFile = (
    content: string,
    fileName: string,
    mimeType: string,
  ) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const { header, rows } = buildExportRows();
    const escapeCell = (value: string | number) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = `\uFEFF${[header, ...rows]
      .map((row) => row.map(escapeCell).join(","))
      .join("\r\n")}`;
    const safeTitle = (csvFileName || title).replace(/[\\/:*?"<>|]+/g, "-");
    downloadTextFile(csv, `${safeTitle}-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8;");
  };

  const handleExportXlsx = () => {
    const { header, rows } = buildExportRows();
    const worksheet = XLSX.utils.aoa_to_sheet([header, ...rows]);
    worksheet["!cols"] = effectiveColumns.map((col) => ({
      wch: Math.max(12, String(col.header).length * 2, ...rows.map((row) => String(row[effectiveColumns.indexOf(col)] ?? "").length * 2 + 4)),
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    const workbookData = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([workbookData as BlobPart], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeTitle = (csvFileName || title).replace(/[\\/:*?"<>|]+/g, "-");
    link.href = url;
    link.download = `${safeTitle}-${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportPick = (format: "xlsx" | "csv") => {
    setIsExportMenuOpen(false);
    if (format === "xlsx") {
      handleExportXlsx();
      return;
    }
    handleExportCsv();
  };

  const hasAnyAction =
    Boolean(extraRowActions) ||
    (typeof canEdit === "boolean" ? canEdit : filteredData.some(checkEdit)) ||
    (typeof canDelete === "boolean" ? canDelete : filteredData.some(checkDelete));

  return (
    <div className="table-page-view">
      <div className="breadcrumb-bar">
        <span className="breadcrumb-root">{t.breadcrumbRoot}</span>
        <span className="breadcrumb-sep">&gt;</span>
        <span className="breadcrumb-active">{breadcrumbLabel}</span>
      </div>

      <div className="glass-data-panel">
        {topSlot}

        <div className="data-panel-header">
          <div className="data-panel-title-wrap">
            <h2 className="data-panel-title">{title}</h2>
            <span className="data-badge-count">
              {filteredData.length} {t.recordsCount}
            </span>
          </div>

          <div className="data-filters-group">
            <div className="search-input-box">
              <span className="search-icon-inside">🔍</span>
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            {filter && (
              <select
                className="select-filter-dropdown"
                value={filter.value}
                onChange={(e) => {
                  filter.onChange(e.target.value);
                  setPage(1);
                }}
              >
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}

            <div className="export-menu-wrap" ref={exportMenuRef}>
              <button
                type="button"
                className="btn-export-csv"
                onClick={() => setIsExportMenuOpen((open) => !open)}
                title={t.exportCsv}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>{t.exportExcel}</span>
              </button>

              {isExportMenuOpen && (
                <div className="export-menu">
                  <button
                    type="button"
                    className="export-menu-item"
                    onClick={() => handleExportPick("xlsx")}
                  >
                    {t.exportExcel}
                  </button>
                  <button
                    type="button"
                    className="export-menu-item"
                    onClick={() => handleExportPick("csv")}
                  >
                    {t.exportCsv} (.csv)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="vju-table-wrap" ref={tableWrapRef}>
          <table className="vju-table">
            <thead>
              <tr>
                {effectiveColumns.map((col) => (
                  <th key={col.key} className={col.className}>
                    {col.header}
                  </th>
                ))}
                {hasAnyAction && <th className="table-col-actions">{t.crud.actionsCol}</th>}
              </tr>
            </thead>
            <tbody>
              {pagedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={effectiveColumns.length + (hasAnyAction ? 1 : 0)}
                    style={{ textAlign: "center", padding: "28px 16px", color: "#64748b" }}
                  >
                    {t.crud.noRecords}
                  </td>
                </tr>
              ) : (
                pagedData.map((item) => {
                  const isSelected = selectedItem?.stt === item.stt;
                  const allowEdit = checkEdit(item);
                  const allowDelete = checkDelete(item);
                  return (
                    <tr
                      key={item.stt}
                      className={isSelected ? "vju-table-row--selected" : ""}
                      onClick={() => onSelectItem(item)}
                    >
                      {effectiveColumns.map((col) => (
                        <td key={col.key} className={col.className}>
                          {col.render(item, isSelected)}
                        </td>
                      ))}
                      {hasAnyAction && (
                        <td className="table-col-actions" onClick={(e) => e.stopPropagation()}>
                          {extraRowActions ? extraRowActions(item) : null}
                          {allowEdit && (
                            <button
                              type="button"
                              className="table-action-icon"
                              title={t.editRecord}
                              onClick={() => onEdit(item)}
                            >
                              <EditPencilIcon />
                            </button>
                          )}
                          {allowDelete && (
                            <button
                              type="button"
                              className="table-action-icon table-action-icon--danger"
                              title={t.crud.deleteBtn}
                              onClick={() => onDelete(item)}
                            >
                              <TrashIcon />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="table-bottom-bar">
          <div className="pagination-group">
            <select
              className="page-per-select"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={6}>6 {t.itemsPerPage}</option>
              <option value={10}>10 {t.itemsPerPage}</option>
              <option value={20}>20 {t.itemsPerPage}</option>
            </select>
            <button
              type="button"
              className="page-btn"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                className={`page-btn ${safePage === pNum ? "page-btn--active" : ""}`}
                onClick={() => setPage(pNum)}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              className="page-btn"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              &gt;
            </button>
          </div>
        </div>

        {selectedItem && effectiveDetailFields && effectiveDetailFields.length > 0 && (
          <div className="selected-record-card" ref={detailCardRef}>
            <div className="selected-record-header">
              <div>
                <div className="selected-record-tag">{t.selectedRecordTitle}</div>
                <div className="selected-record-name">
                  {detailTitle ? detailTitle(selectedItem) : selectedItem.stt}
                </div>
              </div>
              <div className="selected-record-actions">
                {showApproval && (
                  <span
                    className={`approval-badge ${approvalStatusClass((selectedItem as any).approvalStatus)}`}
                  >
                    {approvalStatusText((selectedItem as any).approvalStatus)}
                  </span>
                )}
                {showApproval && canApprove && (
                  <>
                    <button
                      type="button"
                      className="btn-approve-record"
                      onClick={() => onApprove?.(selectedItem)}
                    >
                      {t.approval.approveBtn}
                    </button>
                    <button
                      type="button"
                      className="btn-supplement-record"
                      onClick={() => onRequestSupplement?.(selectedItem)}
                    >
                      {t.approval.requestBtn}
                    </button>
                  </>
                )}
                {checkEdit(selectedItem) && (
                  <button
                    type="button"
                    className="btn-edit-selected"
                    onClick={() => onEdit(selectedItem)}
                  >
                    <EditPencilIcon />
                    <span>{t.editRecord}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="record-fields-grid">
              {effectiveDetailFields.map((df, i) => (
                <div key={i} className="record-field-item">
                  <span className="record-field-label">{df.label}</span>
                  <span
                    className={`record-field-value ${df.highlight ? "record-field-value--highlight" : ""}`}
                  >
                    {df.value(selectedItem)}
                  </span>
                </div>
              ))}
            </div>

            {(() => {
              const selectedAttachment = getAttachment(selectedItem);
              if (!selectedAttachment) return null;
              return (
                <div className="attachment-block">
                  <div className="attachment-block-header">
                    <span className="attachment-block-title">{t.attachment.sectionTitle}</span>
                    <button
                      type="button"
                      className="btn-preview-attachment"
                      onClick={() => setPreviewAttachment(selectedAttachment)}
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
              );
            })()}
          </div>
        )}

        {(canCreate || searchQuery || (filter && filter.value !== "all")) && (
          <div className="bottom-actions-row">
            <button
              type="button"
              className="btn-bottom-cancel"
              onClick={() => {
                onSearchChange("");
                if (filter) filter.onChange("all");
                setPage(1);
              }}
            >
              {t.cancel}
            </button>
            {canCreate && (
              <button type="button" className="btn-bottom-add" onClick={onAddNew}>
                {t.addNew}
              </button>
            )}
          </div>
        )}
      </div>

      {previewAttachment && (
        <div
          className="attachment-preview-backdrop"
          onClick={() => setPreviewAttachment(null)}
        >
          <div
            className="attachment-preview-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="attachment-preview-header">
              <h4 className="attachment-preview-title">{t.attachment.previewTitle}</h4>
              <button
                type="button"
                className="crud-modal-close"
                onClick={() => setPreviewAttachment(null)}
                aria-label={t.close}
              >
                ✕
              </button>
            </div>

            <div className="attachment-preview-grid">
              <div className="attachment-preview-row">
                <span className="attachment-preview-label">{t.attachment.fileName}</span>
                <span className="attachment-preview-value">{previewAttachment.name}</span>
              </div>
              <div className="attachment-preview-row">
                <span className="attachment-preview-label">{t.attachment.fileSize}</span>
                <span className="attachment-preview-value">
                  {formatFileSize(previewAttachment.size) || t.attachment.unknownSize}
                </span>
              </div>
              <div className="attachment-preview-row">
                <span className="attachment-preview-label">{t.attachment.uploadedAt}</span>
                <span className="attachment-preview-value">
                  {previewAttachment.uploadedAt
                    ? formatUploadTime(new Date(previewAttachment.uploadedAt), lang)
                    : "—"}
                </span>
              </div>
              <div className="attachment-preview-row">
                <span className="attachment-preview-label">{t.attachment.fileType}</span>
                <span className="attachment-preview-value">
                  {previewAttachment.mimeType ||
                    previewAttachment.name.split(".").pop()?.toUpperCase() ||
                    t.attachment.notAvailable}
                </span>
              </div>
            </div>

            <div className="attachment-preview-actions">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setPreviewAttachment(null)}
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
