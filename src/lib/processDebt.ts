import type {
  PositiveNetRow,
  ProcessResult,
  RawRow,
  RemovedLogRow,
  ResultRow,
  WarningRow,
} from "./types";

/** Pembulatan 2 desimal untuk menghindari selisih floating point. */
export const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Kunci grup: G/L + Account + Assignment (string, sudah di-trim). */
export const groupKey = (r: RawRow): string =>
  `${r.gl.trim()}||${r.account.trim()}||${r.assignment.trim()}`;

const isMain = (r: RawRow): boolean => {
  const t = r.type.trim().toUpperCase();
  return (t === "RE" || t === "KR") && r.amount < 0;
};

const isPlus = (r: RawRow): boolean => r.amount > 0;

/**
 * Fungsi murni: kelompokkan baris per G/L+Account+Assignment, lalu gabungkan
 * semua baris plus ke baris utama RE/KR minus dalam grup yang sama.
 */
export function processDebt(rows: RawRow[]): ProcessResult {
  const groups = new Map<string, RawRow[]>();
  rows.forEach((r) => {
    const key = groupKey(r);
    const arr = groups.get(key);
    if (arr) arr.push(r);
    else groups.set(key, [r]);
  });

  // Rencana per baris: dihapus, digabung (nilai baru), atau apa adanya
  const removedRowNos = new Set<number>();
  const mergedInfo = new Map<number, ResultRow>();
  const warnings: WarningRow[] = [];
  const positiveNet: PositiveNetRow[] = [];
  const removedLog: RemovedLogRow[] = [];
  let mergedGroups = 0;

  groups.forEach((groupRows) => {
    const plusRows = groupRows.filter(isPlus);
    if (plusRows.length === 0) return; // tidak ada plus -> biarkan apa adanya

    const mainRows = groupRows.filter(isMain);

    if (mainRows.length === 0) {
      // Ada plus tanpa RE/KR minus -> tidak diproses, masuk peringatan
      plusRows.forEach((p) =>
        warnings.push({
          rowNo: p.rowNo,
          gl: p.gl,
          account: p.account,
          assignment: p.assignment,
          documentNo: p.documentNo,
          type: p.type,
          amount: p.amount,
          text: p.text,
        }),
      );
      return;
    }

    const parent = mainRows[0]!;
    const baseAmount = round2(mainRows.reduce((s, r) => s + r.amount, 0));
    const totalPlus = round2(plusRows.reduce((s, r) => s + r.amount, 0));
    const netto = round2(baseAmount + totalPlus);

    // Baris plus dihapus, baris utama selain induk juga dilebur ke induk
    plusRows.forEach((p) => {
      removedRowNos.add(p.rowNo);
      removedLog.push({
        rowNo: p.rowNo,
        gl: p.gl,
        account: p.account,
        assignment: p.assignment,
        documentNo: p.documentNo,
        type: p.type,
        amount: p.amount,
        targetAssignment: parent.assignment,
        targetDocumentNo: parent.documentNo,
      });
    });
    mainRows.slice(1).forEach((m) => {
      removedRowNos.add(m.rowNo);
      removedLog.push({
        rowNo: m.rowNo,
        gl: m.gl,
        account: m.account,
        assignment: m.assignment,
        documentNo: m.documentNo,
        type: m.type,
        amount: m.amount,
        targetAssignment: parent.assignment,
        targetDocumentNo: parent.documentNo,
      });
    });

    const notes: string[] = [`Digabung (${plusRows.length} baris plus)`];
    if (mainRows.length > 1) notes.push(`Digabung dari ${mainRows.length} baris RE/KR`);
    if (netto > 0) notes.push("Netto positif");
    if (netto === 0) notes.push("Netto nol");

    mergedGroups++;
    mergedInfo.set(parent.rowNo, {
      ...parent,
      amount: netto,
      keterangan: notes.join(" · "),
      merged: true,
      positiveNet: netto > 0,
    });

    if (netto > 0) {
      positiveNet.push({
        rowNo: parent.rowNo,
        gl: parent.gl,
        account: parent.account,
        assignment: parent.assignment,
        baseAmount,
        totalPlus,
        netto,
        text: parent.text,
      });
    }
  });

  // Susun hasil mengikuti urutan file asli
  const resultRows: ResultRow[] = [];
  rows.forEach((r) => {
    if (removedRowNos.has(r.rowNo)) return;
    const merged = mergedInfo.get(r.rowNo);
    resultRows.push(merged ?? { ...r, keterangan: "" });
  });

  warnings.sort((a, b) => a.rowNo - b.rowNo);
  removedLog.sort((a, b) => a.rowNo - b.rowNo);
  positiveNet.sort((a, b) => a.rowNo - b.rowNo);

  return {
    resultRows,
    warnings,
    positiveNet,
    removedLog,
    stats: {
      totalInput: rows.length,
      totalGroups: groups.size,
      mergedGroups,
      removedRows: removedLog.length,
      warningCount: warnings.length,
      positiveNetCount: positiveNet.length,
    },
  };
}
