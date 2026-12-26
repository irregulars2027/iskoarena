// Running ticker under the dashboard hero. The iaTicker marquee lives in
// app/globals.css and stops for prefers-reduced-motion.
"use client";

import { cn } from "@/lib/utils";
import { LiveDot } from "./DashboardPrimitives";
import type { TickerItem } from "./dashboard-data";

const MODES = { live: "LIVE", today: "TODAY", upcoming: "TOMORROW" } as const;

export function LiveTicker({ items, mode }: { items: TickerItem[]; mode: keyof typeof MODES }) {
  // Two identical halves make the -50% loop seamless; each must fill the screen.
  const half = Array.from({ length: Math.ceil(8 / items.length) }, () => items).flat();

  return (
    <div className="relative flex h-10 items-center overflow-hidden border-b border-white/[0.07] bg-black">
      <div
        className={cn("z-[2] flex h-full shrink-0 items-center gap-2 pl-4 pr-6 font-bebas text-sm tracking-[0.14em]", mode === "live" ? "bg-ia-accent text-white" : "bg-ia-gold text-black")}
        style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%)" }}
      >
        {mode === "live" && <LiveDot size={8} />}
        {MODES[mode]}
      </div>
      <div className="ia-ticker-marquee flex shrink-0 animate-[iaTicker_40s_linear_infinite] whitespace-nowrap font-mono text-[13px] tabular-nums">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
            {half.map((it, i) => (
              <span key={i} className="inline-flex items-center gap-2.5 pl-9" aria-hidden={i >= items.length}>
                <span className={cn("text-[11px] font-bold", it.status === "LIVE" ? "text-ia-accent" : "text-ia-gold")}>{it.status}</span>
                <span className="text-[11px] text-white/55">{it.sport}</span>
                <span>{it.match}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
