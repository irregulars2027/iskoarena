// Featured match at the top of the dashboard: the shared page hero with a scorebug.
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatMatchDate } from "@/lib/format-match-date";
import { cn } from "@/lib/utils";
import { CollegeBadge } from "./DashboardPrimitives";
import { PageHero, btn } from "./PageKit";
import type { V2Match } from "./dashboard-data";

function TeamLine({ code, name, score, dimmed }: { code: V2Match["homeCo"]; name: string; score: number | null; dimmed: boolean }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <CollegeBadge code={code} size={38} />
      <span className={cn("min-w-0 flex-1 truncate font-bebas text-xl tracking-[0.05em]", dimmed ? "text-white/60" : "text-white")}>{name}</span>
      <span className={cn("font-bebas text-4xl italic leading-none tabular-nums", dimmed ? "text-white/60" : "text-white")}>{score ?? "–"}</span>
    </div>
  );
}

export function HeroFeaturedMatch({ match }: { match: V2Match | null }) {
  if (!match) {
    return (
      <PageHero
        eyebrow="UP Cebu · IskoLaro"
        title="Game day"
        accent="is coming"
        description="The next match will appear here as soon as it is scheduled."
        photo="/iskolarovolley.jpg"
      />
    );
  }

  const status = { live: "Live now", upcoming: "Up next" }[match.statusType as string] ?? "Latest result";
  const home = match.homeScore ?? 0;
  const away = match.awayScore ?? 0;

  return (
    <PageHero
      eyebrow={`${status} · ${match.sport}`}
      title={`${match.homeCo ?? match.home} vs`}
      accent={match.awayCo ?? match.away}
      description={`${formatMatchDate(match.rawDate)}, ${match.time} · ${match.venue}`}
      photo={match.img}
      aside={
        <div className="w-full shrink-0 md:w-[380px]">
          <div className="divide-y divide-white/10 border border-l-4 border-white/10 border-l-ia-accent bg-black/70 backdrop-blur">
            <TeamLine code={match.homeCo} name={match.home} score={match.homeScore} dimmed={home < away} />
            <TeamLine code={match.awayCo} name={match.away} score={match.awayScore} dimmed={away < home} />
          </div>
          <Link href={`/dashboard/matches?match=${match.id}`} className={cn(btn.primary, "mt-3 w-full")}>
            Match details <ArrowRight className="size-4" />
          </Link>
        </div>
      }
    />
  );
}
