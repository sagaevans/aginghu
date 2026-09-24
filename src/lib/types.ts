/** Tipe data bersama untuk proses rekap hutang (semua di sisi browser). */

export interface RawRow {
  /** Nomor baris Excel asli (1-based) */
  rowNo: number;
  gl: string;
  account: string;
  name: string;
  purDoc: string;
  assignment: string;
  documentNo: string;
  type: string;
  pstngDate: string;
  amount: number;
  lcurr: string;
  text: string;
  /** true jika Amount tidak bisa diparse */
  amountError?: boolean;
}

export interface ResultRow extends RawRow {
  /** Keterangan hasil pemrosesan */
  keterangan: string;
  /** true jika baris ini hasil penggabungan */
  merged?: boolean;
  /** true jika netto hasil gabungan > 0 */
  positiveNet?: boolean;
}

export interface WarningRow {
  rowNo: number;
  gl: string;
  account: string;
  assignment: string;
  documentNo: string;
  type: string;
  amount: number;
  text: string;
}

export interface PositiveNetRow {
  rowNo: number;
  gl: string;
  account: string;
  assignment: string;
  baseAmount: number;
  totalPlus: number;
  netto: number;
  text: string;
}

export interface RemovedLogRow {
  rowNo: number;
  gl: string;
  account: string;
  assignment: string;
  documentNo: string;
  type: string;
  amount: number;
  targetAssignment: string;
  targetDocumentNo: string;
}

export interface ProcessStats {
  totalInput: number;
  totalGroups: number;
  mergedGroups: number;
  removedRows: number;
  warningCount: number;
  positiveNetCount: number;
}

export interface ProcessResult {
  resultRows: ResultRow[];
  warnings: WarningRow[];
  positiveNet: PositiveNetRow[];
  removedLog: RemovedLogRow[];
  stats: ProcessStats;
}

export interface ParseResult {
  rows: RawRow[];
  /** Peringatan ringan saat membaca file (mis. header ganda, amount tidak terbaca) */
  notes: string[];
  sheetName: string;
  headerRowNo: number;
}
