"use client";

import { trpc } from "@/lib/trpc";
import { COLLEGE_IDENTITY, toCollegeCode } from "@/lib/colleges";
import { CollegeBadge } from "@/components/dashboard/DashboardPrimitives";
import { RemoteImage, initials } from "@/components/dashboard/RemoteImage";
import { label, panel } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "./Section";

/** The top performer an admin picked on the dashboard. Hidden until there is one. */
export default function SpotlightSection() {
  const { data: featured } = trpc.featuredPlayer.getCurrent.useQuery();
  if (!featured) return null;

  const code = toCollegeCode(featured.collegeOrg);
  const color = code ? COLLEGE_IDENTITY[code].color : "#A91D3A";
  const [last, ...first] = featured.playerName.trim().split(/\s+/).reverse();

  return (
    <Section id="spotlight" className="grid items-center gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
      <div className={cn(panel, "relative aspect-[4/5] w-full max-w-md overflow-hidden")} style={{ borderColor: `${color}55`, background: `linear-gradient(135deg, ${color}33, #0a0a0a 70%)` }}>
        <RemoteImage
          src={featured.photoUrl}
          alt={featured.playerName}
          width={480}
          className="absolute inset-0 size-full object-cover"
          fallback={<span className="absolute inset-0 flex items-center justify-center font-bebas text-[140px] italic opacity-25" style={{ color }}>{initials(featured.playerName)}</span>}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        <span className="absolute left-4 top-4 rounded-[3px] border border-ia-gold/40 bg-black/70 px-2.5 py-1 font-bebas text-sm tracking-[0.1em] text-ia-gold">{featured.label}</span>
        {featured.jerseyNumber != null && <span className="absolute right-5 top-3 font-bebas text-7xl italic leading-none text-white/90">#{featured.jerseyNumber}</span>}
        <p className="absolute inset-x-5 bottom-5 font-bebas text-[clamp(38px,5vw,56px)] italic leading-[0.92]">
          {first.reverse().join(" ")} <span className="block" style={{ color }}>{last}</span>
        </p>
      </div>

      <div>
        <SectionHeading
          className="!mb-6"
          eyebrow="Player spotlight"
          title="Isko of"
          accent="the week"
          description={<><strong className="text-white">{featured.playerName}</strong> is this week&apos;s featured student-athlete, picked by the committee{featured.sportName ? ` for a standout run in ${featured.sportName}` : ""}.</>}
        />
        {code && (
          <p className="mb-7 flex items-center gap-3 text-sm text-white/75"><CollegeBadge code={code} size={32} /> {code} {COLLEGE_IDENTITY[code].mascot}</p>
        )}
        {featured.stats.length > 0 && (
          <dl className="grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
            {featured.stats.map((s) => (
              <div key={s.label} className={cn(panel, "flex flex-col-reverse px-4 py-3.5")}>
                <dt className={cn(label, "mt-1 truncate")}>{s.label}</dt>
                <dd className="font-mono text-2xl font-bold tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Section>
  );
}
