import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { COLLEGE_IDENTITY } from "@/lib/colleges";
import { btn, label, panel } from "@/components/dashboard/PageKit";
import { RemoteImage } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";
import type { College } from "../types";

export function CollegeCard({ college, players, sports, onOpen }: {
  college: College;
  players: number;
  sports: number;
  onOpen: () => void;
}) {
  const { mascot, tagline, color, photo } = COLLEGE_IDENTITY[college.code];

  return (
    <article className={cn(panel, "group relative flex min-h-[300px] flex-col justify-end overflow-hidden transition-colors hover:border-white/25")}>
      <Image
        src={photo}
        alt=""
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover brightness-[0.6] saturate-[0.85] transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" aria-hidden="true" />
      <div className="absolute inset-y-0 left-0 w-1.5" style={{ background: color }} aria-hidden="true" />

      <div className="relative flex flex-col gap-5 p-6 pl-8 sm:p-8 sm:pl-10">
        <div className="flex items-center gap-4">
          <div className="size-16 shrink-0 overflow-hidden rounded-full bg-black sm:size-20" style={{ boxShadow: `0 0 0 2px ${color}` }}>
            <RemoteImage src={college.logo} alt="" className="size-full object-cover" fallback={null} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-white/75">{college.name}</p>
            <h2 className="font-bebas text-5xl italic leading-[0.9] text-white sm:text-6xl">{mascot}</h2>
            <p className="mt-1.5 text-sm" style={{ color }}>{tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <dl className="flex gap-7">
            {[["Players", players], ["Sports", sports]].map(([name, value]) => (
              <div key={name} className="flex flex-col-reverse">
                <dt className={label}>{name}</dt>
                <dd className="font-bebas text-3xl italic leading-none text-white">{value}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={onOpen} aria-label={`View ${mascot} roster`} className={cn(btn.primary, "after:absolute after:inset-0")}>
            View roster <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
