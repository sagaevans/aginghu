// xlsx-js-style: build SheetJS dengan dukungan gaya sel (header tebal), API identik dengan xlsx.
import * as XLSX from "xlsx-js-style";

/**
 * Header baku template. Ditulis persis (kapitalisasi dan tanda baca) agar dikenali
 * parser di src/lib/parseSheet.ts tanpa normalisasi tambahan.
 */
const TEMPLATE_HEADER = [
  "G/L",
  "Account",
  "Name",
  "Pur. Doc.",
  "Assignment",
  "DocumentNo",
  "Type",
  "Pstng Date",
  "Amount in local cur.",
  "LCurr",
  "Text",
];

/** Buat dan unduh file .xlsx kosong berisi satu baris header baku. */
export function exportTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADER]);

  // Header tebal
  for (let c = 0; c < TEMPLATE_HEADER.length; c++) {
    const cell = ws[XLSX.utils.encode_cell({ r: 0, c })];
    if (cell) cell.s = { font: { bold: true } };
  }

  // Lebar kolom mengikuti panjang teks header agar tidak terpotong
  ws["!cols"] = TEMPLATE_HEADER.map((h) => ({ wch: Math.max(h.length + 2, 10) }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

  XLSX.writeFile(wb, "Template_Rekap_Hutang.xlsx");
}
