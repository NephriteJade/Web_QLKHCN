import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";
import type { TranslationDictionary } from "@/i18n/translations";

interface TableExportMenuProps<T> {
  title: string;
  csvFileName?: string;
  data: T[];
  headers: string[];
  extractRow: (item: T) => (string | number)[];
  t: TranslationDictionary;
}

export function TableExportMenu<T>({
  title,
  csvFileName,
  data,
  headers,
  extractRow,
  t,
}: TableExportMenuProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return;
      setIsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [isOpen]);

  const safeBase = (csvFileName || title).replace(/[\\/:*?"<>|]+/g, "-");
  const stamp = new Date().toISOString().slice(0, 10);

  const downloadBlob = (blob: Blob, fileName: string) => {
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
    const rows = data.map(extractRow);
    const escapeCell = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = `\uFEFF${[headers, ...rows].map((r) => r.map(escapeCell).join(",")).join("\r\n")}`;
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `${safeBase}-${stamp}.csv`);
    setIsOpen(false);
  };

  const handleExportXlsx = () => {
    const rows = data.map(extractRow);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws["!cols"] = headers.map((h, idx) => ({
      wch: Math.max(12, String(h).length * 2, ...rows.map((r) => String(r[idx] ?? "").length * 2 + 4)),
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    downloadBlob(
      new Blob([out as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `${safeBase}-${stamp}.xlsx`,
    );
    setIsOpen(false);
  };

  return (
    <div className="export-menu-wrap" ref={wrapRef}>
      <button
        type="button"
        className="btn-export-csv"
        onClick={() => setIsOpen((o) => !o)}
        title={t.exportCsv}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>{t.exportExcel}</span>
      </button>

      {isOpen && (
        <div className="export-menu">
          <button type="button" className="export-menu-item" onClick={handleExportXlsx}>
            {t.exportExcel}
          </button>
          <button type="button" className="export-menu-item" onClick={handleExportCsv}>
            {t.exportCsv} (.csv)
          </button>
        </div>
      )}
    </div>
  );
}
