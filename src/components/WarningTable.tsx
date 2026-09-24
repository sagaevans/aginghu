import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatID } from "@/lib/format";
import type { WarningRow } from "@/lib/types";

export function WarningTable({ rows }: { rows: WarningRow[] }) {
  return (
    <Card id="tabel-peringatan">
      <CardHeader>
        <CardTitle>Tabel 2 – Peringatan: Plus tanpa RE/KR</CardTitle>
        <CardDescription>
          Baris plus yang tidak punya pasangan RE/KR minus. Grup ini tidak diproses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="rounded-md border border-green-600/30 bg-green-600/10 px-4 py-3 text-sm font-medium text-green-700">
            Tidak ada peringatan
          </p>
        ) : (
          <div className="max-h-[500px] overflow-auto rounded-md border border-border">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="sticky top-0 z-10 bg-muted">
                <tr className="text-left">
                  {["No Urut", "G/L", "Account", "Assignment", "DocumentNo", "Type", "Amount", "Text"].map(
                    (h) => (
                      <th
                        key={h}
                        className={`whitespace-nowrap px-3 py-2 font-semibold ${
                          h === "Amount" ? "text-right" : ""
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
                  <tr key={r.rowNo} className="border-t border-border">
                    <td className="px-3 py-1.5 tabular-nums">{r.rowNo}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.gl}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.account}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.assignment}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.documentNo}</td>
                    <td className="whitespace-nowrap px-3 py-1.5">{r.type}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{formatID(r.amount)}</td>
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
