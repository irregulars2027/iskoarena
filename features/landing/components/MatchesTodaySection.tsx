"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Pause, Play } from "lucide-react";
import { trpc, type RouterOutputs } from "@/lib/trpc";
import { COLLEGE_IDENTITY, toCollegeCode } from "@/lib/colleges";
import { formatMatchTime } from "@/lib/format-match-date";
import { pickSportPhoto } from "@/lib/sport-photos";
import { isToday } from "@/components/dashboard/dashboard-data";
import { CollegeBadge, LiveDot, StatusPill } from "@/components/dashboard/DashboardPrimitives";
import { btn, panel } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "./Section";

type Match = RouterOutputs["match"]["getAll"][number];

function TeamRow({ org, name, score }: { org: string; name: string; score: number | null }) {
  const code = toCollegeCode(org);
  return (
    <div className="flex items-center gap-2.5">
      <CollegeBadge code={code} size={26} />
      <span className="min-w-0 flex-1 truncate font-bebas text-lg leading-none tracking-[0.05em]" style={{ color: code ? COLLEGE_IDENTITY[code].color : undefined }}>{name}</span>
      <span className="font-mono text-xl font-bold tabular-nums">{score ?? "–"}</span>
    </div>
  );
}

function MatchTile({ match: m, hidden }: { match: Match; hidden?: boolean }) {
  const live = m.statusType === "live";
  const photo = pickSportPhoto(m.league, m.id);
  return (
    <article aria-hidden={hidden} className={cn(panel, "relative w-[min(82vw,330px)] shrink-0 overflow-hidden p-5")}>
      {photo && <Image src={photo} alt="" fill sizes="330px" className="object-cover opacity-20" />}
      <div className="absolute inset-0 bg-gradient-to-t from-ia-card-elev via-ia-card-elev/60 to-transparent" />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="truncate font-bebas text-base tracking-[0.06em] text-white/85">{[m.league, m.category].filter(Boolean).join(" · ")}</span>
          <StatusPill type={live ? "live" : "upcoming"}>{live ? "LIVE" : "UPCOMING"}</StatusPill>
        </div>
        <div className="space-y-2.5">
          <TeamRow org={m.homeTeamOrg} name={m.homeTeam} score={live ? m.homeScore ?? 0 : null} />
          <TeamRow org={m.awayTeamOrg} name={m.awayTeam} score={live ? m.awayScore ?? 0 : null} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3 text-xs text-white/65">
          <span className="font-mono">{formatMatchTime(m.rawDate)}</span>
          <span className="flex min-w-0 items-center gap-1"><MapPin className="size-3 shrink-0" /><span className="truncate">{m.venue}</span></span>
        </div>
      </div>
    </article>
  );
}

/** Today's live and upcoming matches. Hidden on days without any. */
export default function MatchesTodaySection() {
  const { data } = trpc.match.getAll.useQuery();
  const [paused, setPaused] = useState(false);

  const matches = (data ?? [])
    .filter((m) => m.rawDate && (m.statusType === "live" || (m.statusType === "upcoming" && isToday(m.rawDate))))
    .sort((a, b) => Number(b.statusType === "live") - Number(a.statusType === "live") || a.rawDate!.localeCompare(b.rawDate!));
  if (matches.length === 0) return null;

  const scrolling = matches.length > 3; // fewer fit on screen as they are
  const live = matches.filter((m) => m.statusType === "live").length;

  return (
    <Section id="matches">
      <SectionHeading
        eyebrow="Matches today"
        title="Live &"
        accent="Upcoming"
        description="Every game on the court, board or arena today."
        action={
          <div className="flex items-center gap-3">
            {live > 0 && <span className="flex items-center gap-2 font-mono text-xs text-white/75"><LiveDot className="text-ia-accent" /> {live} live now</span>}
            {scrolling && (
              <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Resume scrolling" : "Pause scrolling"} className={cn(btn.icon, "motion-reduce:hidden")}>
                {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
              </button>
            )}
          </div>
        }
      />
      <div className="-mx-4 overflow-x-auto px-4 scrollbar-none sm:-mx-10 sm:px-10">
        <div
          className={cn("flex w-max gap-4", scrolling && "hover:[animation-play-state:paused] motion-reduce:!animate-none")}
          style={scrolling ? { animation: `matchesScroll ${matches.length * 7}s linear infinite`, ...(paused && { animationPlayState: "paused" }) } : undefined}
        >
          {matches.map((m) => <MatchTile key={m.id} match={m} />)}
          {scrolling && matches.map((m) => <MatchTile key={`${m.id}-loop`} match={m} hidden />)}
        </div>
      </div>
    </Section>
  );
}
