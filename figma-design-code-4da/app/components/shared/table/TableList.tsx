import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { EditPencilIcon } from "@/components/dashboard/dashboard-icons";
import type { Language, TranslationDictionary } from "@/i18n/translations";
import { formatUploadTime } from "@/lib/attachment";
import type { AttachmentMeta } from "@/types";
import { AttachmentPreviewModal } from "../modals/AttachmentPreviewModal";
import { TableDetailCard, type DetailField } from "./TableDetailCard";
import { TableExportMenu } from "./TableExportMenu";
import { TablePagination } from "./TablePagination";

export type { DetailField };

export interface TableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (item: T, isSelected: boolean) => ReactNode;
  csvValue?: (item: T) => string | number;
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
  extraRowActions?: (item: T) => ReactNode;
  onAddNew: () => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  topSlot?: ReactNode;
  showApproval?: boolean;
  canApprove?: boolean;
  onApprove?: (item: T) => void;
  onRequestSupplement?: (item: T) => void;
  csvFileName?: string;
  lang?: Language;
  t: TranslationDictionary;
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
  const tableWrapRef = useRef<HTMLDivElement>(null);
  const detailCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedItem) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (tableWrapRef.current?.contains(target) || detailCardRef.current?.contains(target)) return;
      if (
        target.closest(".data-filters-group") ||
        target.closest(".course-modal-backdrop") ||
        target.closest(".confirm-dialog-backdrop") ||
        target.closest(".attachment-preview-backdrop") ||
        target.closest(".floating-toast-alert")
      ) {
        return;
      }
      onSelectItem(null);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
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
        render: (item) => {
          const st = (item as Record<string, unknown>).approvalStatus as string | undefined;
          return <span className={`approval-badge ${approvalStatusClass(st)}`}>{approvalStatusText(st)}</span>;
        },
        csvValue: (item) => approvalStatusText((item as Record<string, unknown>).approvalStatus as string | undefined),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns, showApproval, t]);

  const effectiveDetailFields: DetailField<T>[] | undefined = useMemo(() => {
    if (!detailFields || !showApproval) return detailFields;
    return [
      ...detailFields,
      { label: t.approval.statusLabel, value: (item) => approvalStatusText((item as Record<string, unknown>).approvalStatus as string | undefined), highlight: true },
      { label: t.approval.submittedBy, value: (item) => String((item as Record<string, unknown>).submittedBy || "—") },
      {
        label: t.approval.updatedAt,
        value: (item) => {
          const val = (item as Record<string, unknown>).approvalUpdatedAt as string | undefined;
          return val ? formatUploadTime(new Date(val), lang) : "—";
        },
      },
      { label: t.approval.noteLabel, value: (item) => String((item as Record<string, unknown>).approvalNote || "—") },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailFields, showApproval, lang, t]);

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

            <TableExportMenu
              title={title}
              csvFileName={csvFileName}
              data={filteredData}
              headers={effectiveColumns.map((c) => c.header)}
              extractRow={(item) =>
                effectiveColumns.map((col) => {
                  if (col.csvValue) return col.csvValue(item);
                  const raw = (item as Record<string, unknown>)[col.key];
                  return raw === undefined || raw === null ? "" : String(raw);
                })
              }
              t={t}
            />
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
                  <td colSpan={effectiveColumns.length + (hasAnyAction ? 1 : 0)} className="table-empty-cell">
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
                            <button type="button" className="table-action-icon" title={t.editRecord} onClick={() => onEdit(item)}>
                              <EditPencilIcon />
                            </button>
                          )}
                          {allowDelete && (
                            <button type="button" className="table-action-icon table-action-icon--danger" title={t.crud.deleteBtn} onClick={() => onDelete(item)}>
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

        <TablePagination
          pageSize={pageSize}
          totalPages={totalPages}
          safePage={safePage}
          setPage={setPage}
          setPageSize={setPageSize}
          t={t}
        />

        {selectedItem && effectiveDetailFields && effectiveDetailFields.length > 0 && (
          <TableDetailCard
            item={selectedItem}
            detailCardRef={detailCardRef}
            detailTitle={detailTitle}
            detailFields={effectiveDetailFields}
            showApproval={showApproval}
            canApprove={canApprove}
            canEdit={checkEdit(selectedItem)}
            lang={lang}
            t={t}
            approvalStatusText={approvalStatusText}
            approvalStatusClass={approvalStatusClass}
            onApprove={onApprove}
            onRequestSupplement={onRequestSupplement}
            onEdit={onEdit}
            onPreviewAttachment={setPreviewAttachment}
          />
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

      <AttachmentPreviewModal
        attachment={previewAttachment}
        lang={lang}
        t={t}
        onClose={() => setPreviewAttachment(null)}
      />
    </div>
  );
}
