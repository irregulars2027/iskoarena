"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { trpc } from "@/lib/trpc";
import { COLLEGE_IDENTITY } from "@/lib/colleges";
import { collegeTotals, eventStandings } from "@/lib/standings";
import { CollegeBadge } from "@/components/dashboard/DashboardPrimitives";
import { label } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "./Section";

/** Season points per college, the same totals as the leaderboard. Hidden until a match is decided. */
export default function RivalrySection() {
  const { data: matches = [] } = trpc.match.getAll.useQuery();
  const events = eventStandings(matches).filter((e) => e.places.length > 0);
  if (events.length === 0) return null;

  const totals = collegeTotals(events);
  const stats = [
    { name: "Total points", value: totals.reduce((sum, t) => sum + t.total, 0) },
    { name: "Events decided", value: events.length },
    { name: "Lead over second", value: totals[0].total - totals[1].total },
  ];

  return (
    <Section id="rivalry" alt className="max-w-4xl">
      <SectionHeading centered eyebrow="Overall standings" title="College" accent="Rivalry" description="Season points across all sports. Who lifts the IskoLaro cup this year?" />
      <Bars totals={totals} />
      <dl className="mt-12 grid grid-cols-3 gap-4 text-center">
        {stats.map((s) => (
          <div key={s.name} className="flex flex-col-reverse justify-end">
            <dt className={label}>{s.name}</dt>
            <dd className="font-bebas text-4xl italic text-ia-gold">{s.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function Bars({ totals }: { totals: ReturnType<typeof collegeTotals> }) {
  const ref = useRef<HTMLOListElement>(null);
  const shown = useInView(ref, { once: true, amount: 0.3 });
  return (
    <ol ref={ref} className="space-y-5">
      {totals.map(({ code, total }, i) => {
        const { color, mascot } = COLLEGE_IDENTITY[code];
        return (
          <li key={code} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 sm:grid-cols-[13rem_1fr_4.5rem]">
            <div className="flex items-center gap-3">
              <span className={cn("w-6 font-bebas text-4xl italic leading-none", i === 0 ? "text-ia-gold" : "text-white/50")}>{i + 1}</span>
              <CollegeBadge code={code} size={40} />
              <div>
                <p className="font-bebas text-xl leading-none tracking-[0.05em]" style={{ color }}>{code}</p>
                <p className="mt-1 text-xs text-white/60">{mascot}</p>
              </div>
            </div>
            <div className="order-last col-span-3 h-5 overflow-hidden rounded-[3px] bg-white/[0.06] sm:order-none sm:col-span-1 sm:h-7">
              <div className="h-full transition-[width] duration-1000 ease-out motion-reduce:transition-none" style={{ width: shown ? `${(total / totals[0].total) * 100}%` : 0, background: color }} />
            </div>
            <p className="col-start-3 text-right font-mono text-2xl font-bold tabular-nums">{total}<span className="ml-1 text-xs font-normal text-white/55">pts</span></p>
          </li>
        );
      })}
    </ol>
  );
}
