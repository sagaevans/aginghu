import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { WarningRow } from "@/lib/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warnings: WarningRow[];
  onViewTable: () => void;
}

export function WarningDialog({ open, onOpenChange, warnings, onViewTable }: Props) {
  // Kelompokkan peringatan per G/L + Account + Assignment
  const groups = new Map<string, { gl: string; account: string; assignment: string; rowNos: number[] }>();
  warnings.forEach((w) => {
    const key = `${w.gl}||${w.account}||${w.assignment}`;
    const g = groups.get(key);
    if (g) g.rowNos.push(w.rowNo);
    else groups.set(key, { gl: w.gl, account: w.account, assignment: w.assignment, rowNos: [w.rowNo] });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Ada plus tanpa RE/KR</DialogTitle>
          <DialogDescription>
            {groups.size} grup tidak diproses karena tidak punya baris RE/KR minus.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-72 space-y-2 overflow-auto text-sm">
          {[...groups.values()].map((g) => (
            <p key={`${g.gl}-${g.account}-${g.assignment}`} className="rounded-md bg-muted px-3 py-2">
              Ada plus tanpa RE/KR di Assignment <strong>{g.assignment || "(kosong)"}</strong> (G/L {g.gl},
              Account {g.account}), no urut {g.rowNos.join(", ")}.
            </p>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
          <Button onClick={onViewTable}>Lihat Tabel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
