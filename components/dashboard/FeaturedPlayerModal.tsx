// Admin form for the dashboard and landing-page spotlight. Saving adds a new
// featured_players row; the latest row is the one shown.
"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { Modal, btn, field, label as labelClass } from "./PageKit";

type Stat = { label: string; value: string };
const STAT_EXAMPLES = [["PPG", "22.4"], ["RPG", "8.1"], ["APG", "5.3"], ["STL", "2.1"]];

/** Mount it only while open, so it always starts from the current entry. */
export function FeaturedPlayerModal({ onClose, initial }: {
  onClose: () => void;
  initial?: { playerId: string; label: string; stats: { label: string; value: number }[] };
}) {
  const utils = trpc.useUtils();
  const { data: players, isLoading } = trpc.players.getAll.useQuery();
  const [playerId, setPlayerId] = useState(initial?.playerId ?? "");
  const [label, setLabel] = useState(initial?.label ?? "Top performer");
  const [stats, setStats] = useState<Stat[]>(() =>
    STAT_EXAMPLES.map((_, i) => ({ label: initial?.stats[i]?.label ?? "", value: initial?.stats[i]?.value.toString() ?? "" }))
  );

  const save = trpc.featuredPlayer.set.useMutation({
    onSuccess: () => {
      toast.success("Top performer updated");
      void utils.featuredPlayer.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });

  const options = (players ?? [])
    .filter((p) => p.is_active !== false)
    .map((p) => ({
      id: p.id,
      text: [p.name, p.jersey_number != null && `#${p.jersey_number}`, p.sport?.name].filter(Boolean).join(" · "),
    }))
    .sort((a, b) => a.text.localeCompare(b.text));

  const setStat = (i: number, patch: Partial<Stat>) =>
    setStats((all) => all.map((s, n) => (n === i ? { ...s, ...patch } : s)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (stats.some((s) => !s.label.trim() !== !s.value.trim())) {
      return void toast.error("Each stat needs both a name and a value.");
    }
    const [a, b, c, d] = stats.map((s) => ({ label: s.label.trim() || null, value: s.value.trim() ? Number(s.value) : null }));
    save.mutate({
      playerId,
      label: label.trim() || "Top performer",
      stat_1_label: a.label, stat_1_value: a.value,
      stat_2_label: b.label, stat_2_value: b.value,
      stat_3_label: c.label, stat_3_value: c.value,
      stat_4_label: d.label, stat_4_value: d.value,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Set top performer"
      description="Shown on the dashboard and the landing page."
      footer={
        <>
          <button type="button" onClick={onClose} disabled={save.isPending} className={btn.ghost}>Cancel</button>
          <button type="submit" form="featured-form" disabled={save.isPending} className={btn.primary}>
            {save.isPending && <Loader2 className="size-4 animate-spin" />} Save
          </button>
        </>
      }
    >
      <form id="featured-form" onSubmit={submit} className="space-y-4">
        <label className="block space-y-1.5">
          <span className={labelClass}>Player</span>
          <select required value={playerId} onChange={(e) => setPlayerId(e.target.value)} disabled={isLoading} className={field}>
            <option value="">{isLoading ? "Loading players…" : "Select a player"}</option>
            {options.map((p) => <option key={p.id} value={p.id}>{p.text}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className={labelClass}>Label</span>
          <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={60} className={field} />
        </label>
        <fieldset className="space-y-2">
          <legend className={labelClass}>Stats (optional)</legend>
          {stats.map((stat, i) => (
            <div key={i} className="grid grid-cols-[1fr_7rem] gap-2">
              <input aria-label={`Stat ${i + 1} name`} maxLength={12} placeholder={STAT_EXAMPLES[i][0]} value={stat.label} onChange={(e) => setStat(i, { label: e.target.value })} className={field} />
              <input aria-label={`Stat ${i + 1} value`} type="number" step="any" placeholder={STAT_EXAMPLES[i][1]} value={stat.value} onChange={(e) => setStat(i, { value: e.target.value })} className={field} />
            </div>
          ))}
        </fieldset>
      </form>
    </Modal>
  );
}
