import * as XLSX from "xlsx";
import type { ParseResult, RawRow } from "./types";

/** Normalisasi teks header: nbsp -> spasi, spasi ganda -> satu, trim, lowercase. */
export function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const FIELDS = {
  gl: "G/L",
  account: "Account",
  name: "Name",
  purDoc: "Pur. Doc.",
  assignment: "Assignment",
  documentNo: "DocumentNo",
  type: "Type",
  pstngDate: "Pstng Date",
  amount: "Amount in local cur.",
  lcurr: "LCurr",
  text: "Text",
} as const;

type FieldKey = keyof typeof FIELDS;

const REQUIRED: FieldKey[] = ["gl", "account", "assignment", "documentNo", "type", "amount"];

/**
 * Parser angka yang menangani: angka Excel asli, format Indonesia (-260.850.000 / 1.234,56),
 * format US (1,234.56), dan minus di belakang (260.850-).
 */
export function parseAmount(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;

  let s = String(value)
    .replace(/\u00A0/g, " ")
    .trim();
  if (!s) return null;

  let negative = false;
  // Minus di belakang atau kurung
  if (/-\s*$/.test(s)) {
    negative = true;
    s = s.replace(/-\s*$/, "");
  }
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (/^-/.test(s)) {
    negative = true;
    s = s.replace(/^-\s*/, "");
  }
  if (/^\+/.test(s)) s = s.replace(/^\+\s*/, "");

  // Buang karakter selain digit, titik, koma, spasi
  s = s.replace(/[^\d.,]/g, "");
  if (!s) return null;

  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  let normalized: string;

  if (lastDot === -1 && lastComma === -1) {
    normalized = s;
  } else if (lastComma > lastDot) {
    // Format Indonesia/Eropa: titik ribuan, koma desimal
    normalized = s.replace(/\./g, "").replace(",", ".");
  } else if (lastDot > lastComma) {
    // Format US: koma ribuan, titik desimal — kecuali titik dipakai sebagai ribuan
    const afterDot = s.length - lastDot - 1;
    if (lastComma === -1 && afterDot === 3 && /^\d{1,3}(\.\d{3})+$/.test(s)) {
      normalized = s.replace(/\./g, ""); // 260.850.000 -> ribuan
    } else {
      normalized = s.replace(/,/g, "");
    }
  } else {
    normalized = s;
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  return negative ? -num : num;
}

function cellToString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    const d = value;
    const p = (n: number) => String(n).padStart(2, "0");
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
  }
  return String(value).replace(/\u00A0/g, " ").trim();
}

export class ParseError extends Error {}

/** Baca file (xlsx/xls/csv) di browser, deteksi baris header, dan petakan kolom. */
export async function parseSheetFile(file: File): Promise<ParseResult> {
  let wb: XLSX.WorkBook;
  try {
    const buf = await file.arrayBuffer();
    wb = XLSX.read(buf, { cellDates: true });
  } catch {
    throw new ParseError(
      "File tidak bisa dibaca. Silakan buka di Excel lalu simpan ulang sebagai .xlsx, kemudian unggah kembali.",
    );
  }

  const sheetName = wb.SheetNames[0];
  const sheet = sheetName ? wb.Sheets[sheetName] : undefined;
  if (!sheet) throw new ParseError("File tidak memiliki sheet yang bisa dibaca.");

  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    blankrows: true,
    defval: null,
  });

  const notes: string[] = [];

  // Cari baris header di 30 baris pertama
  let headerIdx = -1;
  const limit = Math.min(30, matrix.length);
  for (let i = 0; i < limit; i++) {
    const cells = (matrix[i] ?? []).map(normalizeHeader);
    if (
      cells.includes("g/l") &&
      cells.includes("account") &&
      cells.includes("assignment")
    ) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) {
    throw new ParseError(
      "Baris header tidak ditemukan pada 30 baris pertama. Pastikan file memuat kolom G/L, Account, dan Assignment.",
    );
  }

  // Peta header -> indeks kolom
  const headerCells = (matrix[headerIdx] ?? []).map(normalizeHeader);
  const map: Partial<Record<FieldKey, number>> = {};
  (Object.keys(FIELDS) as FieldKey[]).forEach((key) => {
    const target = normalizeHeader(FIELDS[key]);
    const found: number[] = [];
    headerCells.forEach((h, idx) => {
      if (h === target) found.push(idx);
    });
    if (found.length > 0) map[key] = found[0]!;
    if (found.length > 1) {
      notes.push(`Header ganda "${FIELDS[key]}" ditemukan (${found.length}x), kolom pertama yang dipakai.`);
    }
  });

  const missing = REQUIRED.filter((k) => map[k] === undefined).map((k) => FIELDS[k]);
  if (missing.length > 0) {
    throw new ParseError(`Header tidak ditemukan: ${missing.join(", ")}`);
  }

  const get = (row: unknown[], key: FieldKey): unknown => {
    const idx = map[key];
    return idx === undefined ? null : row[idx];
  };

  const rows: RawRow[] = [];
  let unreadable = 0;

  for (let i = headerIdx + 1; i < matrix.length; i++) {
    const row = matrix[i] ?? [];
    const gl = cellToString(get(row, "gl"));
    const account = cellToString(get(row, "account"));
    const rawAmount = get(row, "amount");
    const amountStr = cellToString(rawAmount);

    // Lewati baris kosong (G/L, Account, dan Amount semuanya kosong)
    if (!gl && !account && !amountStr) continue;

    const parsed = parseAmount(rawAmount);
    if (parsed === null) unreadable++;

    rows.push({
      rowNo: i + 1,
      gl,
      account,
      name: cellToString(get(row, "name")),
      purDoc: cellToString(get(row, "purDoc")),
      assignment: cellToString(get(row, "assignment")),
      documentNo: cellToString(get(row, "documentNo")),
      type: cellToString(get(row, "type")),
      pstngDate: cellToString(get(row, "pstngDate")),
      amount: parsed ?? 0,
      lcurr: cellToString(get(row, "lcurr")),
      text: cellToString(get(row, "text")),
      amountError: parsed === null,
    });
  }

  if (unreadable > 0) {
    notes.push(`${unreadable} baris memiliki nilai Amount yang tidak bisa dibaca dan dianggap 0.`);
  }

  return { rows, notes, sheetName: sheetName!, headerRowNo: headerIdx + 1 };
}
