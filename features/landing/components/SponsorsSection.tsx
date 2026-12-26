import { panel } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";
import { SPONSORS, type SponsorTier } from "./data";
import { Section, SectionHeading } from "./Section";

const TIER_COLOR: Record<SponsorTier, string> = {
  Host: "#D4AF37",
  Platinum: "#E5E4E2",
  Gold: "#D4AF37",
  Esports: "#E0526E",
  Silver: "#C0C0C0",
  Partner: "rgba(255,255,255,0.65)",
};

export default function SponsorsSection() {
  return (
    <Section id="sponsors" alt>
      <SectionHeading centered eyebrow="Powered by" title="Our" accent="Sponsors" description="IskoLaro 2026 is made possible by partners who believe in UP Cebu's student-athletes." />
      {/* The list is rendered twice so the marquee loops without a seam. */}
      <div className="-mx-4 overflow-x-auto scrollbar-none [mask-image:linear-gradient(90deg,transparent,#000_60px,#000_calc(100%-60px),transparent)] sm:-mx-10">
        <div className="ia-ticker-marquee flex w-max animate-[iaTicker_50s_linear_infinite] hover:[animation-play-state:paused]">
          {[...SPONSORS, ...SPONSORS].map((s, i) => (
            <div key={i} aria-hidden={i >= SPONSORS.length} className={cn(panel, "mr-4 flex aspect-[1.6/1] w-[clamp(170px,20vw,220px)] shrink-0 flex-col justify-between p-4")}>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: TIER_COLOR[s.tier] }}>{s.tier}</span>
              <span className="text-center font-bebas text-3xl leading-none tracking-[0.08em]">{s.mono}</span>
              <span className="truncate text-xs text-white/55">{s.name}</span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
