import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { PositiveTable } from "@/components/PositiveTable";
import { ResultTable } from "@/components/ResultTable";
import { SummaryCards } from "@/components/SummaryCards";
import { UploadCard } from "@/components/UploadCard";
import { WarningDialog } from "@/components/WarningDialog";
import { WarningTable } from "@/components/WarningTable";
import { exportExcel } from "@/lib/exportExcel";
import { ParseError, parseSheetFile } from "@/lib/parseSheet";
import { processDebt } from "@/lib/processDebt";
import type { ParseResult, ProcessResult } from "@/lib/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rekap Pengelompokan Hutang (RE & KR)" },
      {
        name: "description",
        content:
          "Rapikan tarikan SAP akun hutang: gabungkan baris plus ke baris RE/KR minus per Assignment, langsung di browser.",
      },
      { property: "og:title", content: "Rekap Pengelompokan Hutang (RE & KR)" },
      {
        property: "og:description",
        content: "Gabungkan baris plus ke RE/KR minus dari tarikan SAP tanpa mengirim data ke server.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [file, setFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ParseResult | null>(null);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleSelect = async (f: File) => {
    setFile(f);
    setParsed(null);
    setResult(null);
    setError(null);
    try {
      const p = await parseSheetFile(f);
      setParsed(p);
    } catch (e) {
      setError(
        e instanceof ParseError
          ? e.message
          : "File tidak bisa dibaca. Simpan ulang sebagai .xlsx lalu coba lagi.",
      );
    }
  };

  const handleProcess = () => {
    if (!parsed) return;
    setLoading(true);
    try {
      const r = processDebt(parsed.rows);
      setResult(r);
      setDialogOpen(r.warnings.length > 0);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setParsed(null);
    setResult(null);
    setError(null);
    setDialogOpen(false);
  };

  const scrollToWarnings = () => {
    setDialogOpen(false);
    document.getElementById("tabel-peringatan")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1600px] px-4 py-10">
        <header className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Rekap Pengelompokan Hutang (RE &amp; KR)
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Merapikan tarikan SAP akun hutang dengan menggabungkan baris plus ke baris RE/KR minus yang
            punya kombinasi G/L + Account + Assignment yang sama.
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> Semua proses di browser, data tidak dikirim ke server
          </p>
        </header>

        <UploadCard
          file={file}
          rowCount={parsed ? parsed.rows.length : null}
          loading={loading}
          error={error}
          onSelect={handleSelect}
          onProcess={handleProcess}
          onReset={handleReset}
        />

        {parsed && parsed.notes.length > 0 && (
          <ul className="mt-4 space-y-1 rounded-md border border-amber-500/40 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            {parsed.notes.map((n) => (
              <li key={n}>• {n}</li>
            ))}
          </ul>
        )}

        {result && (
          <div className="mt-8 space-y-6">
            <SummaryCards stats={result.stats} />
            <div className="flex justify-end">
              <Button onClick={() => exportExcel(result)}>
                <Download className="mr-2 h-4 w-4" /> Unduh Excel
              </Button>
            </div>
            <ResultTable rows={result.resultRows} />
            <WarningTable rows={result.warnings} />
            <PositiveTable rows={result.positiveNet} />
            <WarningDialog
              open={dialogOpen}
              onOpenChange={setDialogOpen}
              warnings={result.warnings}
              onViewTable={scrollToWarnings}
            />
          </div>
        )}

        <Footer />
      </div>
    </div>
  );
}
