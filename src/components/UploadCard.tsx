import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { exportTemplate } from "@/lib/exportTemplate";

interface Props {
  file: File | null;
  rowCount: number | null;
  loading: boolean;
  error: string | null;
  onSelect: (file: File) => void;
  onProcess: () => void;
  onReset: () => void;
}

export function UploadCard({
  file,
  rowCount,
  loading,
  error,
  onSelect,
  onProcess,
  onReset,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Unggah Tarikan SAP</CardTitle>
        <CardDescription>
          Format yang didukung: .xlsx, .xls, .csv. File hanya dibaca di browser Anda.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onSelect(f);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
            dragging ? "border-primary bg-accent" : "border-border hover:bg-accent/50"
          }`}
        >
          <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">
            Tarik file ke sini atau klik untuk memilih
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Maksimal satu file</p>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onSelect(f);
              e.target.value = "";
            }}
          />
        </div>

        {file && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {rowCount === null
                    ? "Membaca file..."
                    : `${rowCount.toLocaleString("id-ID")} baris terbaca`}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={onProcess} disabled={loading || rowCount === null || !!error}>
                {loading ? "Memproses..." : "Proses"}
              </Button>
              <Button variant="outline" onClick={onReset}>
                <X className="mr-1 h-4 w-4" /> Reset
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {error}
          </div>
        )}

        <div className="border-t border-border pt-4">
          <Button variant="outline" size="sm" onClick={exportTemplate}>
            <Download className="mr-2 h-4 w-4" /> Unduh Template Excel
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">
            Bingung format kolomnya? Unduh template ini dulu.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
