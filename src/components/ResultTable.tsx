import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatID } from "@/lib/format";
import type { ResultRow } from "@/lib/types";

const PAGE_SIZE = 100;
const ALL = "__all__";

const HEADERS = [
  "G/L",
  "Account",
  "Name",
  "Pur. Doc.",
  "Assignment",
  "DocumentNo",
  "Type",
  "Pstng Date",
  "Amount",
  "LCurr",
  "Text",
  "Keterangan",
];

export function ResultTable({ rows }: { rows: ResultRow[] }) {
  const [search, setSearch] = useState("");
  const [gl, setGl] = useState(ALL);
  const [account, setAccount] = useState(ALL);
  const [type, setType] = useState(ALL);
  const [ket, setKet] = useState(ALL);
  const [page, setPage] = useState(1);

  const uniq = (fn: (r: ResultRow) => string) =>
    [...new Set(rows.map(fn).filter(Boolean))].sort();

  const glOptions = useMemo(() => uniq((r) => r.gl), [rows]);
  const accountOptions = useMemo(() => uniq((r) => r.account), [rows]);
  const typeOptions = useMemo(() => uniq((r) => r.type), [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (gl !== ALL && r.gl !== gl) return false;
      if (account !== ALL && r.account !== account) return false;
      if (type !== ALL && r.type !== type) return false;
      if (ket === "merged" && !r.merged) return false;
      if (ket === "positive" && !r.positiveNet) return false;
      if (ket === "none" && r.keterangan) return false;
      if (!q) return true;
      return [
        r.gl,
        r.account,
        r.name,
        r.purDoc,
        r.assignment,
        r.documentNo,
        r.type,
        r.pstngDate,
        String(r.amount),
        r.lcurr,
        r.text,
        r.keterangan,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [rows, search, gl, account, type, ket]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageRows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const reset = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  return (
    <Card id="tabel-hasil">
      <CardHeader>
        <CardTitle>Tabel 1 – Hasil Akhir</CardTitle>
        <CardDescription>
          {filtered.length.toLocaleString("id-ID")} baris ditampilkan dari{" "}
          {rows.length.toLocaleString("id-ID")} baris hasil.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 md:grid-cols-5">
          <Input
            placeholder="Cari di semua kolom..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="md:col-span-1"
          />
          <Select value={gl} onValueChange={reset(setGl)}>
            <SelectTrigger>
              <SelectValue placeholder="G/L" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Semua G/L</SelectItem>
              {glOptions.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={account} onValueChange={reset(setAccount)}>
            <SelectTrigger>
              <SelectValue placeholder="Account" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Semua Account</SelectItem>
              {accountOptions.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={type} onValueChange={reset(setType)}>
            <SelectTrigger>
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Semua Type</SelectItem>
              {typeOptions.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={ket} onValueChange={reset(setKet)}>
            <SelectTrigger>
              <SelectValue placeholder="Keterangan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Semua Keterangan</SelectItem>
              <SelectItem value="merged">Hanya digabung</SelectItem>
              <SelectItem value="positive">Hanya netto positif</SelectItem>
              <SelectItem value="none">Tanpa keterangan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="max-h-[600px] overflow-auto rounded-md border border-border">
          <table className="w-full min-w-[1400px] text-sm">
            <thead className="sticky top-0 z-10 bg-muted">
              <tr className="text-left">
                {HEADERS.map((h) => (
                  <th
                    key={h}
                    className={`whitespace-nowrap px-3 py-2 font-semibold ${
                      h === "Amount" ? "text-right" : ""
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr
                  key={r.rowNo}
                  className={`border-t border-border ${
                    r.positiveNet ? "bg-amber-50" : r.merged ? "bg-green-50" : ""
                  }`}
                >
                  <td className="whitespace-nowrap px-3 py-1.5">{r.gl}</td>
                  <td className="whitespace-nowrap px-3 py-1.5">{r.account}</td>
                  <td className="px-3 py-1.5">{r.name}</td>
                  <td className="whitespace-nowrap px-3 py-1.5">{r.purDoc}</td>
                  <td className="whitespace-nowrap px-3 py-1.5">{r.assignment}</td>
                  <td className="whitespace-nowrap px-3 py-1.5">{r.documentNo}</td>
                  <td className="whitespace-nowrap px-3 py-1.5">{r.type}</td>
                  <td className="whitespace-nowrap px-3 py-1.5">{r.pstngDate}</td>
                  <td
                    className={`px-3 py-1.5 text-right tabular-nums ${
                      r.amount < 0 ? "text-destructive" : ""
                    }`}
                  >
                    {formatID(r.amount)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-1.5">{r.lcurr}</td>
                  <td className="px-3 py-1.5">{r.text}</td>
                  <td className="whitespace-nowrap px-3 py-1.5 text-xs text-muted-foreground">
                    {r.keterangan}
                  </td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={HEADERS.length} className="px-3 py-6 text-center text-muted-foreground">
                    Tidak ada baris yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            Halaman {current} dari {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={current <= 1} onClick={() => setPage(current - 1)}>
              Sebelumnya
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={current >= totalPages}
              onClick={() => setPage(current + 1)}
            >
              Berikutnya
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
