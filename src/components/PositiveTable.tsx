import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatID } from "@/lib/format";
import type { PositiveNetRow } from "@/lib/types";

export function PositiveTable({ rows }: { rows: PositiveNetRow[] }) {
  return (
    <Card id="tabel-netto-positif">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Tabel 3 – Netto Positif</CardTitle>
          {rows.length > 0 && <Badge variant="destructive">Periksa manual</Badge>}
        </div>
        <CardDescription>Hasil penggabungan yang nilainya menjadi positif.</CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="rounded-md border border-green-600/30 bg-green-600/10 px-4 py-3 text-sm font-medium text-green-700">
            Tidak ada netto positif
          </p>
        ) : (
          <div className="max-h-[500px] overflow-auto rounded-md border border-border">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="sticky top-0 z-10 bg-muted">
                <tr className="text-left">
                  {["No Urut", "G/L", "Account", "Assignment", "RE/KR awal", "Total plus", "Netto", "Text"].map(
                    (h) => (
                      <th
                        key={h}
                        className={`whitespace-nowrap px-3 py-2 font-semibold ${
                          ["RE/KR awal", "Total plus", "Netto"].includes(h) ? "text-right" : ""
                        }`}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.rowNo} className="border-t border-border bg-amber-50">
                    <td className="px-3 py-1.5 tabular-nums">{r.rowNo}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.gl}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.account}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.assignment}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-destructive">
                      {formatID(r.baseAmount)}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{formatID(r.totalPlus)}</td>
                    <td className="px-3 py-1.5 text-right font-semibold tabular-nums">
                      {formatID(r.netto)}
                    </td>
                    <td className="px-3 py-1.5">{r.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
