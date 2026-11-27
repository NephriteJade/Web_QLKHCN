import { useState, useMemo } from "react";
import type { ReactNode } from "react";
import type { TranslationDictionary } from "@/i18n/translations";
import { EditPencilIcon } from "@/components/dashboard/dashboard-icons";

export interface TableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (item: T, isSelected: boolean) => ReactNode;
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
  onSelectItem: (item: T) => void;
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
  t,
}: TableListProps<T>) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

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

  const hasAnyAction =
    Boolean(extraRowActions) ||
    (typeof canEdit === "boolean" ? canEdit : filteredData.some(checkEdit)) ||
    (typeof canDelete === "boolean" ? canDelete : filteredData.some(checkDelete));

  const isReadOnlyMode =
    !canCreate &&
    (typeof canEdit === "boolean" ? !canEdit : !filteredData.some(checkEdit)) &&
    (typeof canDelete === "boolean" ? !canDelete : !filteredData.some(checkDelete));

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
            {isReadOnlyMode && (
              <span className="readonly-mode-badge">🔒 {t.permissions.viewOnlyBadge}</span>
            )}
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
          </div>
        </div>

        <div className="vju-table-wrap">
          <table className="vju-table">
            <thead>
              <tr>
                {columns.map((col) => (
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
                    colSpan={columns.length + (hasAnyAction ? 1 : 0)}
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
                      {columns.map((col) => (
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

        {selectedItem && detailFields && detailFields.length > 0 && (
          <div className="selected-record-card">
            <div className="selected-record-header">
              <div>
                <div className="selected-record-tag">{t.selectedRecordTitle}</div>
                <div className="selected-record-name">
                  {detailTitle ? detailTitle(selectedItem) : selectedItem.stt}
                </div>
              </div>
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

            <div className="record-fields-grid">
              {detailFields.map((df, i) => (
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
    </div>
  );
}
