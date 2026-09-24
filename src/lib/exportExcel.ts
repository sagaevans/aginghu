import * as XLSX from "xlsx";
import type { ProcessResult } from "./types";

const NUM_FMT = "#,##0";

function makeSheet(header: string[], rows: (string | number)[][], numCols: number[]) {
  const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
  const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1");

  // Header tebal
  for (let c = range.s.c; c <= range.e.c; c++) {
    const addr = XLSX.utils.encode_cell({ r: 0, c });
    const cell = ws[addr];
    if (cell) cell.s = { font: { bold: true } };
  }
  // Format angka
  numCols.forEach((c) => {
    for (let r = 1; r <= range.e.r; r++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      if (cell && typeof cell.v === "number") {
        cell.t = "n";
        cell.z = NUM_FMT;
      }
    }
  });
  // Lebar kolom
  ws["!cols"] = header.map((h, i) => {
    const maxLen = rows.reduce(
      (m, row) => Math.max(m, String(row[i] ?? "").length),
      h.length,
    );
    return { wch: Math.min(Math.max(maxLen + 2, 10), 42) };
  });
  ws["!freeze"] = { xSplit: 0, ySplit: 1 };
  ws["!views"] = [{ state: "frozen", ySplit: 1 }];
  return ws;
}

function timestamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
}

/** Buat dan unduh file .xlsx berisi 4 sheet hasil rekap. */
export function exportExcel(result: ProcessResult) {
  const wb = XLSX.utils.book_new();

  const hasilRows: (string | number)[][] = [];
  result.resultRows.forEach((r, index) => {
    const previous = index > 0 ? result.resultRows[index - 1] : undefined;
    if (previous && previous.gl !== r.gl) hasilRows.push([]);

    hasilRows.push([
      r.gl,
      r.account,
      r.name,
      r.purDoc,
      r.assignment,
      r.documentNo,
      r.type,
      r.pstngDate,
      r.amount,
      r.lcurr,
      r.text,
      r.keterangan,
    ]);
  });

  const hasil = makeSheet(
    [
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
      "Keterangan",
    ],
    hasilRows,
    [8],
  );
  XLSX.utils.book_append_sheet(wb, hasil, "Hasil");

  const peringatan = makeSheet(
    ["No Urut", "G/L", "Account", "Assignment", "DocumentNo", "Type", "Amount", "Text"],
    result.warnings.map((w) => [
      w.rowNo,
      w.gl,
      w.account,
      w.assignment,
      w.documentNo,
      w.type,
      w.amount,
      w.text,
    ]),
    [6],
  );
  XLSX.utils.book_append_sheet(wb, peringatan, "Peringatan");

  const netto = makeSheet(
    ["No Urut", "G/L", "Account", "Assignment", "RE/KR Awal", "Total Plus", "Netto", "Text"],
    result.positiveNet.map((p) => [
      p.rowNo,
      p.gl,
      p.account,
      p.assignment,
      p.baseAmount,
      p.totalPlus,
      p.netto,
      p.text,
    ]),
    [4, 5, 6],
  );
  XLSX.utils.book_append_sheet(wb, netto, "Netto Positif");

  const log = makeSheet(
    [
      "No Urut Asal",
      "G/L",
      "Account",
      "Assignment",
      "DocumentNo",
      "Type",
      "Amount",
      "Assignment Tujuan",
      "DocumentNo Tujuan",
    ],
    result.removedLog.map((l) => [
      l.rowNo,
      l.gl,
      l.account,
      l.assignment,
      l.documentNo,
      l.type,
      l.amount,
      l.targetAssignment,
      l.targetDocumentNo,
    ]),
    [6],
  );
  XLSX.utils.book_append_sheet(wb, log, "Log Penggabungan");

  XLSX.writeFile(wb, `Rekap_Hutang_${timestamp()}.xlsx`);
}
