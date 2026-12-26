"use client";

import Image from "next/image";
import { Clock, Flag, MapPin, Pencil, Trash2 } from "lucide-react";
import type { Match } from "@/types";
import { formatMatchDate, formatMatchTime } from "@/lib/format-match-date";
import { pickSportPhoto } from "@/lib/sport-photos";
import { toCollegeCode } from "@/lib/colleges";
import { CollegeBadge } from "@/components/dashboard/DashboardPrimitives";
import { btn, panel } from "@/components/dashboard/PageKit";
import { cn } from "@/lib/utils";
import { MatchStatusPill } from "./MatchStatusPill";

export function MatchCard({
  match,
  onOpenDetails,
  onEdit,
  onFinalize,
  onDelete,
}: {
  match: Match;
  onOpenDetails: () => void;
  /** Admin actions; the buttons only show when these are passed. */
  onEdit?: () => void;
  onFinalize?: () => void;
  onDelete?: () => void;
}) {
  const started = match.statusType !== "upcoming";
  const home = match.homeScore ?? 0;
  const away = match.awayScore ?? 0;
  const photo = pickSportPhoto(match.league, match.id) ?? "/iskolarovolley.jpg";
  const title = `${match.homeTeam} vs ${match.awayTeam}`;

  const teams = [
    { name: match.homeTeam, org: match.homeTeamOrg, score: home, lost: home < away },
    { name: match.awayTeam, org: match.awayTeamOrg, score: away, lost: away < home },
  ];

  return (
    <article className={cn(panel, "group relative flex flex-col overflow-hidden transition-colors hover:border-white/25", match.statusType === "live" && "border-ia-accent/60")}>
      <div className="relative h-36 overflow-hidden bg-black">
        <Image
          src={photo}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover brightness-75 transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ia-card-elev to-transparent" aria-hidden="true" />
        <div className="absolute right-3 top-3"><MatchStatusPill status={match.statusType} /></div>
        <div className="absolute bottom-2 left-4 right-4 truncate font-bebas text-xl italic tracking-[0.04em] text-ia-gold">
          {match.league}
          {match.category && <span className="text-white/70"> · {match.category}</span>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 pb-4 pt-3">
        {teams.map((team, i) => (
          <div key={i} className="flex items-center gap-3">
            <CollegeBadge code={toCollegeCode(team.org)} size={28} />
            <span className={cn("min-w-0 flex-1 truncate font-bebas text-xl leading-none tracking-[0.03em]", started && team.lost ? "text-white/50" : "text-white")}>
              {team.name}
            </span>
            <span className={cn("font-mono text-xl font-bold tabular-nums", !started ? "text-white/30" : team.lost ? "text-white/50" : "text-white")}>
              {started ? team.score : "–"}
            </span>
          </div>
        ))}

        <div className="mt-auto space-y-1.5 border-t border-white/[0.07] pt-3 text-xs text-white/60">
          <div className="flex items-center gap-2">
            <Clock className="size-3.5 shrink-0 text-white/40" />
            {formatMatchDate(match.rawDate)} · {formatMatchTime(match.rawDate)}
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="size-3.5 shrink-0 text-white/40" />
            <span className="truncate">{match.venue}</span>
          </div>
        </div>
      </div>

      {/* Covers the card so the whole tile opens the details drawer. */}
      <button type="button" onClick={onOpenDetails} aria-label={`View ${match.league}: ${title}`} className="absolute inset-0" />

      {(onEdit || onDelete) && (
        <div className="relative flex items-center gap-2 border-t border-white/[0.07] px-4 py-2.5">
          {onEdit && (
            <button type="button" onClick={onEdit} aria-label={`Edit ${title}`} className={btn.icon}>
              <Pencil className="size-3.5" />
            </button>
          )}
          {onDelete && (
            <button type="button" onClick={onDelete} aria-label={`Delete ${title}`} className={btn.icon}>
              <Trash2 className="size-3.5" />
            </button>
          )}
          {onFinalize && match.statusType === "live" && (
            <button type="button" onClick={onFinalize} className={cn(btn.gold, "ml-auto h-9 px-3 text-[13px]")}>
              <Flag className="size-3.5" /> Final score
            </button>
          )}
        </div>
      )}
    </article>
  );
}
