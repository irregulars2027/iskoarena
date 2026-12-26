// One match line in the dashboard scoreboard; opens that match's details.
"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { CollegeBadge, StatusPill } from "./DashboardPrimitives";
import { panel } from "./PageKit";
import type { V2Match } from "./dashboard-data";

export function ScoreboardRow({ match }: { match: V2Match }) {
  const live = match.statusType === "live";
  const hasScores = match.homeScore != null && match.awayScore != null;
  const homeLost = hasScores && match.homeScore! < match.awayScore!;
  const awayLost = hasScores && match.awayScore! < match.homeScore!;

  const team = (code: V2Match["homeCo"], name: string, lost: boolean, right = false) => (
    <div className={cn("flex min-w-0 items-center gap-2.5", right && "flex-row-reverse text-right sm:flex-row sm:text-left")}>
      <CollegeBadge code={code} size={28} />
      <span className={cn("truncate font-bebas text-lg leading-none tracking-[0.04em]", lost ? "text-white/55" : "text-white")}>
        <span className="sm:hidden">{code ?? name}</span>
        <span className="hidden sm:inline">{name}</span>
      </span>
    </div>
  );

  return (
    <Link
      href={`/dashboard/matches?match=${match.id}`}
      className={cn(
        panel,
        "grid grid-cols-[1fr_auto_1fr] items-center gap-x-3.5 gap-y-2.5 border-l-[3px] px-4 py-3 transition-colors hover:border-white/25 sm:grid-cols-[110px_1fr_80px_1fr_110px]",
        live ? "border-l-ia-accent" : "border-l-transparent"
      )}
    >
      <div className="col-span-3 flex items-center justify-between gap-2 sm:col-span-1 sm:block">
        <div className="truncate font-bebas text-sm tracking-[0.08em]">{match.sport}</div>
        <div className="sm:mt-1">
          <StatusPill type={live ? "live" : match.statusType === "completed" ? "final" : "upcoming"}>{match.status}</StatusPill>
        </div>
      </div>
      {team(match.homeCo, match.home, homeLost)}
      <div className="text-center font-mono text-xl font-bold tabular-nums">
        {hasScores ? (
          <>
            <span className={homeLost ? "text-white/55" : ""}>{match.homeScore}</span>
            <span className="px-1 text-white/35">–</span>
            <span className={awayLost ? "text-white/55" : ""}>{match.awayScore}</span>
          </>
        ) : (
          <span className="text-sm text-white/50">vs</span>
        )}
      </div>
      {team(match.awayCo, match.away, awayLost, true)}
      <div className="hidden truncate text-right text-xs text-white/55 sm:block">{match.venue}</div>
    </Link>
  );
}
