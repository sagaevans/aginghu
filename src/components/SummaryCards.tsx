import { Card, CardContent } from "@/components/ui/card";
import type { ProcessStats } from "@/lib/types";

export function SummaryCards({ stats }: { stats: ProcessStats }) {
  const items = [
    { label: "Total baris input", value: stats.totalInput },
    { label: "Jumlah grup", value: stats.totalGroups },
    { label: "Grup digabung", value: stats.mergedGroups },
    { label: "Baris plus dihapus", value: stats.removedRows },
    { label: "Peringatan", value: stats.warningCount, warn: stats.warningCount > 0 },
    { label: "Netto positif", value: stats.positiveNetCount, warn: stats.positiveNetCount > 0 },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {items.map((it) => (
        <Card key={it.label}>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{it.label}</p>
            <p
              className={`mt-1 text-2xl font-semibold tabular-nums ${
                it.warn ? "text-destructive" : "text-foreground"
              }`}
            >
              {it.value.toLocaleString("id-ID")}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
