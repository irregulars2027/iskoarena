"use client";

import { useState } from "react";
import { CalendarX2, Loader2, Pencil } from "lucide-react";
import type { Match } from "@/types";
import { trpc } from "@/lib/trpc";
import { useRole } from "@/providers/RoleProvider";
import { COLLEGE_IDENTITY } from "@/lib/colleges";
import { formatMatchDate } from "@/lib/format-match-date";
import { pickSportPhoto } from "@/lib/sport-photos";
import { SectionTitle } from "@/components/dashboard/DashboardPrimitives";
import { EmptyState, PageBody, PageHero, PageShell, btn, label, panel } from "@/components/dashboard/PageKit";
import { RemoteImage, initials } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";
import type { College, Player, Sport } from "../types";
import { PlayerFormModal } from "./PlayerFormModal";

export function PlayerProfile({ player, college, sports, onBack }: {
  player: Player;
  college: College;
  sports: Sport[];
  onBack: () => void;
}) {
  const { isAdmin } = useRole();
  const [editing, setEditing] = useState(false);
  const { data, isLoading } = trpc.match.getAll.useQuery();
  const { color, mascot } = COLLEGE_IDENTITY[college.code];
  const sport = player.sport?.name ?? "No sport";
  const [last, ...rest] = player.name.trim().split(/\s+/).reverse();

  const recent = ((data ?? []) as Match[])
    .filter((m) => m.statusType === "completed" && m.league === player.sport?.name && [m.homeTeamId, m.awayTeamId].includes(college.id))
    .slice(0, 6)
    .map((m) => {
      const isHome = m.homeTeamId === college.id;
      const own = (isHome ? m.homeScore : m.awayScore) ?? 0;
      const other = (isHome ? m.awayScore : m.homeScore) ?? 0;
      return { ...m, opponent: isHome ? m.awayTeam : m.homeTeam, own, other };
    });

  const info: [string, string][] = [
    ["College", `${college.code} ${mascot}`],
    ["Sport", sport],
    ["Position", player.position || "Not set"],
    ["Jersey", player.jersey_number != null ? `#${player.jersey_number}` : "Not set"],
  ];

  return (
    <PageShell>
      <PageHero
        eyebrow={`${college.code} · ${sport}`}
        title={rest.length ? rest.reverse().join(" ") : ""}
        accent={last}
        accentColor={color}
        photo={pickSportPhoto(player.sport?.name ?? "", player.id)}
        onBack={onBack}
        backLabel={`${mascot} roster`}
        actions={isAdmin && (
          <button type="button" onClick={() => setEditing(true)} className={btn.primary}><Pencil className="size-4" /> Edit player</button>
        )}
      />
      <PageBody className="grid gap-6 md:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <div className={cn(panel, "mx-auto aspect-[4/5] w-full max-w-[280px] overflow-hidden")}>
            <RemoteImage
              src={player.photo_url}
              alt={player.name}
              className="size-full object-cover"
              fallback={
                <div className="flex size-full items-center justify-center" style={{ background: `linear-gradient(150deg, ${color}40, #060606 80%)` }}>
                  <span className="font-bebas text-8xl italic" style={{ color }}>{initials(player.name)}</span>
                </div>
              }
            />
          </div>
          <dl className={cn(panel, "divide-y divide-white/[0.06]")}>
            {info.map(([name, value]) => (
              <div key={name} className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className={label}>{name}</dt>
                <dd className="text-right text-sm text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <section>
          <SectionTitle>Recent team results</SectionTitle>
          <div className="mt-3.5 space-y-2">
            {isLoading ? (
              <Loader2 className="mx-auto my-10 size-5 animate-spin text-white/40" />
            ) : recent.length === 0 ? (
              <EmptyState icon={CalendarX2} title="No results yet" description={`${college.code} has no completed ${sport} matches.`} />
            ) : (
              recent.map((m) => (
                <div key={m.id} className={cn(panel, "flex items-center gap-4 px-4 py-3")}>
                  <span className={cn("w-6 font-bebas text-2xl italic", m.own > m.other ? "text-ia-gold" : m.own < m.other ? "text-ia-accent" : "text-white/60")}>
                    {m.own > m.other ? "W" : m.own < m.other ? "L" : "D"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">vs {m.opponent}</p>
                    <p className="text-xs text-white/55">{formatMatchDate(m.rawDate)}{m.category ? ` · ${m.category}` : ""}</p>
                  </div>
                  <span className="font-mono font-bold tabular-nums">{m.own}–{m.other}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </PageBody>
      {editing && <PlayerFormModal college={college} sports={sports} player={player} onClose={() => setEditing(false)} />}
    </PageShell>
  );
}
