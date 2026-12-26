"use client";

import { useMemo, useState } from "react";
import { Trophy } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { COLLEGE_IDENTITY } from "@/lib/colleges";
import { collegeTotals, eventStandings, POINTS_BY_RANK, type CollegeTotal, type EventStanding } from "@/lib/standings";
import { pickSportPhoto } from "@/lib/sport-photos";
import { CollegeBadge, SectionTitle } from "@/components/dashboard/DashboardPrimitives";
import {
  EmptyState, ErrorState, FilterSelect, PageBody, PageHero, PageLoader,
  PageShell, SearchInput, StatTile, Toolbar, panel,
} from "@/components/dashboard/PageKit";
import { cn } from "@/lib/utils";

const PLACES = ["1st", "2nd", "3rd", "4th"];

function PodiumStep({ college, rank }: { college: CollegeTotal; rank: number }) {
  const { color, mascot } = COLLEGE_IDENTITY[college.code];
  const first = rank === 0;
  return (
    // Source order is 1-2-3; on wide screens the winner moves to the middle.
    <li className={cn("flex flex-col justify-end", ["md:order-2", "md:order-1", "md:order-3"][rank])}>
      <div
        className={cn(
          panel,
          "flex items-center gap-4 border-t-4 p-5 md:flex-col md:justify-center md:text-center",
          first ? "md:min-h-[330px]" : rank === 1 ? "md:min-h-[270px]" : "md:min-h-[230px]",
          first && "border-ia-gold/40"
        )}
        style={{ borderTopColor: color, background: `linear-gradient(180deg, ${color}26, transparent 70%), #0d0d0d` }}
      >
        <span className={cn("font-bebas text-3xl italic leading-none", first ? "text-ia-gold" : "text-white/60")}>{PLACES[rank]}</span>
        <CollegeBadge code={college.code} size={first ? 84 : 64} />
        <div className="min-w-0 flex-1 md:flex-none">
          <p className="font-bebas text-3xl italic leading-none text-white">{college.code}</p>
          <p className="mt-1 text-xs text-white/60">{mascot}</p>
        </div>
        <p className={cn("font-bebas text-5xl italic leading-none tabular-nums", first ? "text-ia-gold" : "text-white")}>
          {college.total}
          <span className="ml-1 text-lg not-italic text-white/50">pts</span>
        </p>
      </div>
    </li>
  );
}

function EventCard({ event }: { event: EventStanding }) {
  const photo = pickSportPhoto(event.sport, event.key);
  return (
    <article className={cn(panel, "overflow-hidden")}>
      <div
        className="flex h-24 flex-col justify-end bg-cover bg-center px-4 pb-3"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.35), #0d0d0d)${photo ? `, url("${encodeURI(photo)}")` : ""}` }}
      >
        <h3 className="font-bebas text-2xl italic leading-none tracking-[0.03em] text-white">{event.sport}</h3>
        {event.category && <p className="mt-1 text-xs text-ia-gold">{event.category}</p>}
      </div>
      {event.places.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-white/50">No results yet</p>
      ) : (
        <ol className="divide-y divide-white/[0.05] px-4 pb-2">
          {event.places.map((p, i) => (
            <li key={p.code} className="flex items-center gap-3 py-2.5">
              <span className={cn("w-8 font-mono text-xs", i === 0 ? "font-bold text-ia-gold" : "text-white/50")}>{PLACES[i]}</span>
              <CollegeBadge code={p.code} size={26} ring={false} />
              <span className="flex-1 font-bebas text-lg leading-none tracking-[0.04em]">{p.code}</span>
              <span className="font-mono text-xs tabular-nums text-white/60" aria-label={`${p.w} wins, ${p.l} losses`}>{p.w}–{p.l}</span>
              <span className="w-14 text-right font-mono text-xs font-bold tabular-nums">{p.points} pts</span>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

export default function StatsPage() {
  const [eventKey, setEventKey] = useState("");
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, refetch } = trpc.match.getAll.useQuery();

  const events = useMemo(() => eventStandings(data ?? []), [data]);
  const totals = useMemo(
    () => collegeTotals(eventKey ? events.filter((e) => e.key === eventKey) : events),
    [events, eventKey]
  );

  if (isLoading) return <PageLoader text="Loading leaderboards" />;

  const text = search.trim().toLowerCase();
  const visible = events.filter((e) => (!eventKey || e.key === eventKey) && e.key.toLowerCase().includes(text));
  const decided = events.filter((e) => e.places.length > 0);
  const overall = collegeTotals(events);
  const mostFirsts = Math.max(...overall.map((c) => c.finishes[0]));
  const unbeaten = decided
    .flatMap((e) => e.places.filter((p) => p.l === 0).map((p) => ({ ...p, event: e.key })))
    .sort((a, b) => b.w - a.w)[0];
  const [top3, fourth] = [totals.slice(0, 3), totals[3]];

  return (
    <PageShell>
      <PageHero
        eyebrow="IskoLaro 2026 · Season standings"
        title="The"
        accent="Leaderboard"
        description={`Each event awards ${POINTS_BY_RANK.join(", ")} points for 1st to 4th place, ranked by win percentage.`}
        photo="/iskolarovolley.jpg"
      />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search events" />
        <FilterSelect
          label="Event"
          value={eventKey}
          onChange={setEventKey}
          className="w-full sm:w-72"
          options={[{ value: "", label: "All events" }, ...events.map((e) => e.key)]}
        />
      </Toolbar>
      <PageBody className="space-y-10">
        {isError ? (
          <ErrorState title="Couldn't load standings" onRetry={() => refetch()} />
        ) : (
          <>
            <section>
              <SectionTitle>{eventKey ? `${eventKey} podium` : "Overall podium"}</SectionTitle>
              <div className="mt-4">
                {totals[0].total === 0 ? (
                  <EmptyState icon={Trophy} title="No results yet" description="The podium fills in as soon as a match is completed." />
                ) : (
                  <>
                    <ol className="grid gap-3 md:grid-cols-3 md:items-end">
                      {top3.map((c, i) => <PodiumStep key={c.code} college={c} rank={i} />)}
                    </ol>
                    <div className={cn(panel, "mt-3 flex items-center gap-4 px-5 py-3.5")}>
                      <span className="font-bebas text-2xl italic text-white/60">4th</span>
                      <CollegeBadge code={fourth.code} size={40} />
                      <span className="flex-1 font-bebas text-2xl italic">
                        {fourth.code} <span className="font-sans text-xs not-italic text-white/60">{COLLEGE_IDENTITY[fourth.code].mascot}</span>
                      </span>
                      <span className="font-bebas text-3xl italic tabular-nums">{fourth.total} <span className="text-base not-italic text-white/50">pts</span></span>
                    </div>
                  </>
                )}
              </div>
            </section>

            {decided.length > 0 && !eventKey && (
              <section>
                <SectionTitle>Season notes</SectionTitle>
                <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <StatTile label="Lead" value={`${overall[0].total - overall[1].total} pts`} sub={`${overall[0].code} over ${overall[1].code}`} />
                  <StatTile label="Most first places" value={mostFirsts} sub={overall.filter((c) => c.finishes[0] === mostFirsts).map((c) => c.code).join(", ")} />
                  <StatTile label="Best unbeaten run" value={unbeaten ? unbeaten.code : "–"} sub={unbeaten ? `${unbeaten.w}–0 in ${unbeaten.event}` : "Every college has lost a match"} />
                  <StatTile label="Events with results" value={`${decided.length}/${events.length}`} sub="Scheduled sport and category events" />
                </div>
              </section>
            )}

            <section>
              <SectionTitle>By event</SectionTitle>
              <div className="mt-4">
                {visible.length === 0 ? (
                  <EmptyState icon={Trophy} title="No events found" description={events.length ? "Try a different search." : "Events show up once matches are scheduled."} />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visible.map((e) => <EventCard key={e.key} event={e} />)}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </PageBody>
    </PageShell>
  );
}
