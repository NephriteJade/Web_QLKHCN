import * as XLSX from "xlsx";

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function sanitizeExportFileName(baseName: string): string {
  return baseName.replace(/[\\/:*?"<>|]+/g, "-");
}

export function exportRowsToCsv(
  header: string[],
  rows: (string | number)[][],
  baseName: string,
) {
  const escapeCell = (value: string | number) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = `\uFEFF${[header, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\r\n")}`;
  const safeTitle = sanitizeExportFileName(baseName);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, `${safeTitle}-${new Date().toISOString().slice(0, 10)}.csv`);
}

export function exportRowsToXlsx(
  header: string[],
  rows: (string | number)[][],
  baseName: string,
) {
  const worksheet = XLSX.utils.aoa_to_sheet([header, ...rows]);
  worksheet["!cols"] = header.map((colHeader, idx) => ({
    wch: Math.max(
      12,
      String(colHeader).length * 2,
      ...rows.map((row) => String(row[idx] ?? "").length * 2 + 4),
    ),
  }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  const workbookData = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([workbookData as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const safeTitle = sanitizeExportFileName(baseName);
  triggerDownload(blob, `${safeTitle}-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
