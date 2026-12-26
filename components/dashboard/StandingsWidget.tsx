"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toCollegeCode } from "@/lib/colleges";
import { cn } from "@/lib/utils";
import { CollegeBadge } from "./DashboardPrimitives";
import { FilterSelect, panel } from "./PageKit";

// Names must match sports.name and the match_category enum.
const EVENTS = [
  { sport: "Basketball", category: "Men" },
  { sport: "Basketball", category: "Women" },
  { sport: "Volleyball", category: "Men" },
  { sport: "Volleyball", category: "Women" },
] as const;

export function StandingsWidget() {
  const [index, setIndex] = useState(0);
  const { sport, category } = EVENTS[index];
  const { data: rows = [], isLoading, isError } = trpc.match.getStandings.useQuery({ sportNames: [sport], category });
  const played = rows.some((r) => r.w + r.l > 0);

  return (
    <section aria-label="Standings" className={cn(panel, "p-4")}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-bebas text-xl italic tracking-[0.04em]">Standings</h2>
        <FilterSelect
          label="Event"
          value={String(index)}
          onChange={(v) => setIndex(Number(v))}
          className="w-48"
          options={EVENTS.map((e, i) => ({ value: String(i), label: `${e.sport} · ${e.category}` }))}
        />
      </div>
      {isLoading ? (
        <Loader2 className="mx-auto my-16 size-5 animate-spin text-white/40" />
      ) : !played ? (
        <p className="py-14 text-center text-sm text-white/50">{isError ? "Couldn't load standings." : "No completed matches yet"}</p>
      ) : (
        <table className="w-full font-mono text-[13px] tabular-nums">
          <thead className="border-b border-white/[0.07] text-[11px] text-white/50">
            <tr>
              <th className="w-6 py-2 text-left font-normal">#</th>
              <th className="py-2 text-left font-normal">Team</th>
              {["W", "L", "Pct", "GB"].map((h) => <th key={h} className="py-2 text-right font-normal">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {rows.map((row, i) => (
              <tr key={row.code}>
                <td className={cn("py-2", i === 0 ? "text-ia-gold" : "text-white/50")}>{i + 1}</td>
                <td className="py-2"><span className="flex items-center gap-2 font-sans"><CollegeBadge code={toCollegeCode(row.code)} size={22} ring={false} />{row.code}</span></td>
                <td className="py-2 text-right">{row.w}</td>
                <td className="py-2 text-right text-white/60">{row.l}</td>
                <td className={cn("py-2 text-right", i === 0 && "text-ia-gold")}>{row.pct}</td>
                <td className="py-2 text-right text-white/50">{row.gb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Link href="/dashboard/leaderboards" className="mt-3 block border-t border-white/[0.07] pt-3 text-center text-xs text-ia-gold hover:text-white">See all leaderboards</Link>
    </section>
  );
}
