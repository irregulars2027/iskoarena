"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { COLLEGE_IDENTITY, toCollegeCode } from "@/lib/colleges";
import { CollegeBadge } from "@/components/dashboard/DashboardPrimitives";
import { btn, panel } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "./Section";

// Must match sports.name in the database. Men's and women's records are combined
// here; the leaderboard page splits them.
const SPORTS = ["Basketball", "Volleyball", "MLBB", "Chess"];
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_repeat(4,minmax(0,1fr))] items-center px-4 sm:px-6";

export default function StandingsSection() {
  const [sport, setSport] = useState(SPORTS[0]);
  const { data: rows, isLoading, isError } = trpc.match.getStandings.useQuery({ sportNames: [sport] });
  const played = rows?.some((r) => r.w + r.l > 0);

  return (
    <Section id="standings" alt className="grid items-start gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
      <div>
        <SectionHeading className="!mb-7" eyebrow="Standings" title="College" accent="Rankings" description="See how COS, CSS, CCAD and SOM stack up in each sport." />
        <div role="group" aria-label="Sport" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {SPORTS.map((name) => (
            <button key={name} type="button" aria-pressed={sport === name} onClick={() => setSport(name)} className={cn(sport === name ? btn.primary : btn.ghost, "h-11 justify-start text-base")}>
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className={cn(panel, "overflow-hidden")}>
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-4 sm:px-6">
          <h3 className="font-bebas text-xl italic tracking-[0.05em]">{sport}</h3>
          <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-ia-gold">SEASON 2026</span>
        </div>
        {isLoading ? (
          <Loader2 className="mx-auto my-20 size-5 animate-spin text-white/40" />
        ) : !played ? (
          <p className="px-6 py-20 text-center text-sm text-white/55">{isError ? "Standings couldn't be loaded." : "No completed matches yet."}</p>
        ) : (
          <div role="table" aria-label={`${sport} standings`}>
            <div role="row" className={cn(COLUMNS, "border-b border-white/[0.07] py-3 font-mono text-[10px] font-bold tracking-[0.14em] text-white/55")}>
              {["COLLEGE", "W", "L", "PCT", "GB"].map((h, i) => <span key={h} role="columnheader" className={i ? "text-center" : ""}>{h}</span>)}
            </div>
            {rows!.map((row, i) => {
              const code = toCollegeCode(row.code);
              return (
                <div key={row.code} role="row" className={cn(COLUMNS, "border-b border-white/[0.05] py-4 last:border-b-0", i === 0 && "bg-ia-gold/[0.06]")}>
                  <div role="cell" className="flex min-w-0 items-center gap-3">
                    <span className={cn("w-4 font-mono text-xs", i === 0 ? "text-ia-gold" : "text-white/50")}>{i + 1}</span>
                    <CollegeBadge code={code} size={32} />
                    <span className="min-w-0">
                      <span className="block font-bebas text-lg leading-none tracking-[0.05em]" style={{ color: code ? COLLEGE_IDENTITY[code].color : undefined }}>{row.code}</span>
                      <span className="hidden truncate text-xs text-white/55 sm:block">{code && COLLEGE_IDENTITY[code].mascot}</span>
                    </span>
                  </div>
                  {[row.w, row.l, row.pct, row.gb].map((value, j) => (
                    <span key={j} role="cell" className={cn("text-center font-mono text-sm tabular-nums", j === 0 ? "font-bold text-white" : "text-white/70")}>{value}</span>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Section>
  );
}
