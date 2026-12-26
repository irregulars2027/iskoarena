"use client";

import { useState } from "react";
import { Loader2, Pencil, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useRole } from "@/providers/RoleProvider";
import { cn } from "@/lib/utils";
import { FeaturedPlayerModal } from "./FeaturedPlayerModal";
import { btn, panel } from "./PageKit";
import { RemoteImage } from "./RemoteImage";

export function TopPerformerCard() {
  const { isAdmin } = useRole();
  const [editing, setEditing] = useState(false);
  const { data: featured, isLoading, isError } = trpc.featuredPlayer.getCurrent.useQuery();
  const [last, ...first] = (featured?.playerName ?? "").trim().split(/\s+/).reverse();

  return (
    <section aria-label="Top performer" className={cn(panel, "relative overflow-hidden")}>
      {isLoading ? (
        <Loader2 className="mx-auto my-20 size-5 animate-spin text-white/40" />
      ) : !featured ? (
        <div className="flex flex-col items-center gap-3 p-6 text-center">
          <Star className="size-6 text-ia-gold/60" />
          <p className="text-sm text-white/55">{isError ? "Couldn't load the top performer." : "No top performer set yet."}</p>
          {isAdmin && !isError && (
            <button type="button" onClick={() => setEditing(true)} className={btn.gold}><Pencil className="size-3.5" /> Set top performer</button>
          )}
        </div>
      ) : (
        <>
          <div className="relative h-48">
            <RemoteImage
              src={featured.photoUrl}
              alt={featured.playerName}
              width={420}
              className="size-full object-cover object-[center_20%]"
              fallback={<div className="flex size-full items-center justify-center bg-gradient-to-br from-ia-maroon/50 to-black"><Star className="size-10 text-white/15" /></div>}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" aria-hidden="true" />
            <span className="absolute left-3 top-3 max-w-[75%] truncate bg-ia-accent px-2 py-1 font-bebas text-xs tracking-[0.1em]">{featured.label}</span>
            {isAdmin && (
              <button type="button" onClick={() => setEditing(true)} aria-label="Change top performer" className={cn(btn.icon, "absolute right-3 top-2.5 size-8")}>
                <Pencil className="size-3.5" />
              </button>
            )}
            <div className="absolute inset-x-3.5 bottom-3">
              <p className="font-bebas text-3xl italic leading-[0.95]">{first.reverse().join(" ")} <span className="text-ia-gold">{last}</span></p>
              <p className="mt-1 text-xs text-white/65">
                {[featured.collegeOrg, featured.sportName, featured.jerseyNumber != null && `#${featured.jerseyNumber}`].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          {featured.stats.length > 0 && (
            <dl className="flex divide-x divide-white/[0.07] border-t border-white/[0.07]">
              {featured.stats.map((stat, i) => (
                <div key={i} className="flex min-w-0 flex-1 flex-col-reverse px-1.5 py-3 text-center">
                  <dt className="truncate font-mono text-[11px] text-white/55">{stat.label}</dt>
                  <dd className="font-bebas text-2xl leading-none">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </>
      )}
      {editing && <FeaturedPlayerModal onClose={() => setEditing(false)} initial={featured ?? undefined} />}
    </section>
  );
}
