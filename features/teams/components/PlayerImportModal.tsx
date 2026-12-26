"use client";

import { useRef, useState } from "react";
import { FileDown, FileUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { Modal, btn, panel } from "@/components/dashboard/PageKit";
import { cn } from "@/lib/utils";
import { readPlayers, type ImportRow } from "../csv";
import type { College, Sport } from "../types";

const TEMPLATE =
  "name,sport,position,jersey_number\nJuan dela Cruz,Basketball,Point Guard,7\nAna Flores,Volleyball,Setter,1\n";

export function PlayerImportModal({ college, sports, onClose }: { college: College; sports: Sport[]; onClose: () => void }) {
  const utils = trpc.useUtils();
  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [dragging, setDragging] = useState(false);

  const importPlayers = trpc.players.createMany.useMutation({
    onSuccess: ({ count }) => {
      toast.success(`${count} ${count === 1 ? "player" : "players"} imported`);
      void utils.players.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) return void toast.error("Pick a .csv file.");
    const parsed = readPlayers(await file.text(), sports);
    if (parsed.length === 0) return void toast.error("That file has no player rows.");
    if (parsed.length > 500) return void toast.error("Import up to 500 players at a time.");
    setFileName(file.name);
    setRows(parsed);
  };

  const downloadTemplate = () => {
    const url = URL.createObjectURL(new Blob([TEMPLATE], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "players_template.csv" }).click();
    URL.revokeObjectURL(url);
  };

  const valid = rows.filter((r) => !r.error);

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Import players"
      description={`Add players to ${college.name} from a CSV file.`}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={importPlayers.isPending} className={btn.ghost}>Cancel</button>
          <button
            type="button"
            disabled={valid.length === 0 || importPlayers.isPending}
            onClick={() =>
              importPlayers.mutate({
                college_id: college.id,
                players: valid.map((r) => ({
                  name: r.name,
                  sport_id: r.sportId!,
                  position: r.position || null,
                  jersey_number: r.jersey ? Number(r.jersey) : null,
                })),
              })
            }
            className={btn.primary}
          >
            {importPlayers.isPending && <Loader2 className="size-4 animate-spin" />}
            Import {valid.length} {valid.length === 1 ? "player" : "players"}
          </button>
        </>
      }
    >
      <input
        ref={input}
        type="file"
        accept=".csv"
        aria-label="CSV file"
        className="hidden"
        onChange={(e) => {
          void readFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {rows.length === 0 ? (
        <>
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void readFile(e.dataTransfer.files[0]);
            }}
            className={cn("flex w-full flex-col items-center gap-2 rounded-[3px] border border-dashed px-6 py-12 transition-colors", dragging ? "border-ia-gold bg-ia-gold/5" : "border-white/20 hover:border-white/40")}
          >
            <FileUp className="size-8 text-ia-gold/70" />
            <span className="font-bebas text-xl tracking-[0.05em]">Drop a CSV here or browse</span>
            <span className="text-xs text-white/55">Columns: name, sport, position, jersey_number</span>
          </button>
          <button type="button" onClick={downloadTemplate} className={cn(btn.ghost, "mt-4")}>
            <FileDown className="size-4" /> Download template
          </button>
        </>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-white/70">
            <span className="min-w-0 flex-1 truncate">
              {fileName}: {valid.length} ready{rows.length > valid.length && `, ${rows.length - valid.length} will be skipped`}
            </span>
            <button type="button" onClick={() => setRows([])} className={cn(btn.ghost, "h-8 px-3 text-xs")}>Change file</button>
          </div>
          <div className={cn(panel, "overflow-x-auto")}>
            <table className="w-full min-w-[520px] text-left text-[13px]">
              <thead className="border-b border-white/[0.07] font-mono text-[11px] text-white/55">
                <tr>{["Name", "Sport", "Position", "Jersey", "Check"].map((h) => <th key={h} className="px-3 py-2 font-normal">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {rows.map((r, i) => (
                  <tr key={i} className={r.error ? "text-white/50" : "text-white/85"}>
                    <td className="px-3 py-2">{r.name || "–"}</td>
                    <td className="px-3 py-2">{r.sport || "–"}</td>
                    <td className="px-3 py-2">{r.position || "–"}</td>
                    <td className="px-3 py-2">{r.jersey || "–"}</td>
                    <td className={cn("px-3 py-2", r.error ? "text-ia-gold" : "text-college-css")}>{r.error ?? "Ready"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  );
}
