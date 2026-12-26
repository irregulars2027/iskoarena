"use client";

import { useState, type ReactNode } from "react";
import { Clock, Flag, Loader2, MapPin, Pencil } from "lucide-react";
import { toast } from "sonner";
import type { Match } from "@/types";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { useRole } from "@/providers/RoleProvider";
import { COLLEGE_IDENTITY, toCollegeCode } from "@/lib/colleges";
import { formatMatchDate, formatMatchTime } from "@/lib/format-match-date";
import { CollegeBadge, SectionTitle } from "@/components/dashboard/DashboardPrimitives";
import { btn, field, panel } from "@/components/dashboard/PageKit";
import { SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { MatchStatusPill } from "./MatchStatusPill";

function Side({ org, name, score, won }: { org: string; name: string; score: number | null; won: boolean }) {
  const code = toCollegeCode(org);
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-3 text-center">
      <CollegeBadge code={code} size={76} />
      <div>
        <p className="font-bebas text-2xl leading-none tracking-[0.04em] text-white">{name}</p>
        {code && <p className="mt-1 text-xs text-white/55">{COLLEGE_IDENTITY[code].name}</p>}
      </div>
      <p className={cn("font-bebas text-6xl italic leading-none tabular-nums", won ? "text-ia-gold" : "text-white")}>
        {score ?? "–"}
      </p>
    </div>
  );
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-3">
        <div className="flex-1"><SectionTitle>{title}</SectionTitle></div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function MatchDetailsView({ match, onFinalize }: { match: Match; onFinalize: () => void }) {
  const { isAdmin } = useRole();
  const utils = trpc.useUtils();
  const [draft, setDraft] = useState<string | null>(null);
  const { data: players, isLoading: playersLoading } = trpc.players.getAll.useQuery();

  const updateNotes = trpc.match.updateNotes.useMutation({
    onSuccess: async () => {
      await utils.match.getAll.invalidate();
      setDraft(null);
      toast.success("Notes saved");
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });

  const started = match.statusType !== "upcoming";
  const home = started ? match.homeScore ?? 0 : null;
  const away = started ? match.awayScore ?? 0 : null;

  // players.college_id holds the team's id: colleges and teams are 1:1.
  const roster = (teamId: string | null | undefined) =>
    (players ?? []).filter((p) => p.college_id === teamId && p.sport?.name === match.league);

  return (
    <div className="min-h-full bg-ia-bg text-white">
      <div className="border-b border-white/[0.07] px-5 pb-4 pr-14 pt-6 sm:px-7">
        <div className="mb-2 flex flex-wrap items-center gap-2.5">
          <MatchStatusPill status={match.statusType} />
          <SheetTitle className="font-bebas text-2xl font-normal italic leading-none tracking-[0.04em] text-ia-gold">
            {match.league}{match.category ? ` · ${match.category}` : ""}
          </SheetTitle>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/60">
          <span className="flex items-center gap-1.5"><Clock className="size-3.5" />{formatMatchDate(match.rawDate)} · {formatMatchTime(match.rawDate)}</span>
          <span className="flex items-center gap-1.5"><MapPin className="size-3.5" />{match.venue}</span>
        </div>
      </div>

      <div className="flex items-start gap-3 border-b border-white/[0.07] bg-ia-card px-5 py-8 sm:px-7">
        <Side org={match.homeTeamOrg} name={match.homeTeam} score={home} won={home != null && home > away!} />
        <span className="pt-7 font-bebas text-xl italic text-ia-accent">VS</span>
        <Side org={match.awayTeamOrg} name={match.awayTeam} score={away} won={away != null && away > home!} />
      </div>

      <div className="space-y-8 px-5 py-7 sm:px-7">
        {isAdmin && match.statusType === "live" && (
          <button type="button" onClick={onFinalize} className={cn(btn.primary, "w-full")}>
            <Flag className="size-4" /> Record final score
          </button>
        )}

        <Section title="Lineups">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { id: match.homeTeamId, org: match.homeTeamOrg, name: match.homeTeam },
              { id: match.awayTeamId, org: match.awayTeamOrg, name: match.awayTeam },
            ].map((team, i) => {
              const list = roster(team.id);
              return (
                <div key={i} className={panel}>
                  <div className="flex items-center gap-2 border-b border-white/[0.07] px-3 py-2.5">
                    <CollegeBadge code={toCollegeCode(team.org)} size={20} ring={false} />
                    <span className="min-w-0 flex-1 truncate font-bebas tracking-[0.05em]">{team.name}</span>
                    <span className="font-mono text-[11px] text-white/50">{list.length}</span>
                  </div>
                  {playersLoading ? (
                    <Loader2 className="mx-auto my-6 size-4 animate-spin text-white/40" />
                  ) : list.length === 0 ? (
                    <p className="px-3 py-6 text-center text-xs text-white/50">No registered players yet</p>
                  ) : (
                    <ul className="max-h-72 divide-y divide-white/[0.05] overflow-y-auto">
                      {list.map((p) => (
                        <li key={p.id} className="flex items-center gap-2.5 px-3 py-2 text-[13px]">
                          <span className="w-7 shrink-0 font-mono text-[11px] text-white/50">
                            {p.jersey_number != null ? `#${p.jersey_number}` : "–"}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{p.name}</span>
                          <span className="max-w-[40%] truncate text-[11px] text-white/50">{p.position}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </Section>

        <Section
          title="Match notes"
          action={isAdmin && draft === null && (
            <button type="button" onClick={() => setDraft(match.notes ?? "")} className={cn(btn.ghost, "h-8 px-3 text-xs")}>
              <Pencil className="size-3" /> Edit
            </button>
          )}
        >
          {draft !== null ? (
            <div className="space-y-3">
              <textarea
                aria-label="Match notes"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={2000}
                rows={5}
                placeholder="Recap, key plays, attendance…"
                className={cn(field, "h-auto resize-y py-2.5 leading-relaxed")}
              />
              <div className="flex justify-end gap-2.5">
                <button type="button" onClick={() => setDraft(null)} disabled={updateNotes.isPending} className={btn.ghost}>Cancel</button>
                <button
                  type="button"
                  onClick={() => updateNotes.mutate({ id: match.id, notes: draft })}
                  disabled={updateNotes.isPending}
                  className={btn.primary}
                >
                  {updateNotes.isPending && <Loader2 className="size-4 animate-spin" />} Save notes
                </button>
              </div>
            </div>
          ) : (
            <p className={cn(panel, "whitespace-pre-wrap p-4 text-sm leading-relaxed", match.notes ? "text-white/80" : "text-white/50")}>
              {match.notes || "No notes for this match yet."}
            </p>
          )}
        </Section>
      </div>
    </div>
  );
}
