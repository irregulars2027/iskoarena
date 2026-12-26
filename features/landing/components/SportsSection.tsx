"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { isToday } from "@/components/dashboard/dashboard-data";
import { StatusPill } from "@/components/dashboard/DashboardPrimitives";
import { btn, panel } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";
import { SPORTS, type SportItem } from "./data";
import { Section, SectionHeading } from "./Section";

const FILTERS: ("All" | SportItem["cat"])[] = ["All", "Traditional", "Esports", "Mind & Culture"];

export default function SportsSection() {
  const [filter, setFilter] = useState(FILTERS[0]);
  const { data: matches = [] } = trpc.match.getAll.useQuery();

  const live = new Set(matches.filter((m) => m.statusType === "live").map((m) => m.league));
  const today = new Set(matches.filter((m) => m.statusType === "upcoming" && isToday(m.rawDate)).map((m) => m.league));
  const visible = SPORTS.filter((s) => filter === "All" || s.cat === filter);

  return (
    <Section id="sports">
      <SectionHeading
        eyebrow="Full coverage"
        title={`${SPORTS.length} sports.`}
        accent="One arena."
        description="From basketball to chess, MLBB to cosplay: every IskoLaro event in one place."
        action={
          <div role="group" aria-label="Sport type" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn(filter === f ? btn.primary : btn.ghost, "h-9 px-3.5")}>{f}</button>
            ))}
          </div>
        }
      />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {visible.map((s) => (
          <li key={s.name} className={cn(panel, "flex min-h-32 flex-col justify-between p-4")}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-2xl leading-none" aria-hidden="true">{s.icon}</span>
              {live.has(s.name) ? <StatusPill type="live">LIVE</StatusPill> : today.has(s.name) && <StatusPill type="upcoming">TODAY</StatusPill>}
            </div>
            <div>
              <h3 className="font-bebas text-lg leading-tight tracking-[0.05em]">{s.name}</h3>
              <p className="text-xs text-white/55">{s.cat}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
