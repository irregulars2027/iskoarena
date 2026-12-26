"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { COLLEGE_CODES, COLLEGE_IDENTITY, toCollegeCode, type CollegeCode } from "@/lib/colleges";
import { CollegeBadge } from "@/components/dashboard/DashboardPrimitives";
import {
  EmptyState, ErrorState, FilterChip, FilterSelect, PageBody, PageHero, PageLoader,
  PageShell, SearchInput, StatTile, Toolbar, btn, panel,
} from "@/components/dashboard/PageKit";
import { RemoteImage, initials } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";

// Read-only directory; players are managed from their college page.
export default function PlayersPage() {
  const [search, setSearch] = useState("");
  const [college, setCollege] = useState<CollegeCode | "">("");
  const [sport, setSport] = useState("");
  const playersQuery = trpc.players.getAll.useQuery();
  const teamsQuery = trpc.team.getAll.useQuery();

  const players = useMemo(() => {
    const codeByTeam = new Map((teamsQuery.data ?? []).map((t) => [t.id as string, toCollegeCode(t.org)]));
    return (playersQuery.data ?? [])
      .map((p) => ({ ...p, code: codeByTeam.get(p.college_id ?? "") ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [playersQuery.data, teamsQuery.data]);

  if (playersQuery.isLoading || teamsQuery.isLoading) return <PageLoader text="Loading players" />;

  const sports = [...new Set(players.flatMap((p) => p.sport?.name ?? []))].sort();
  const text = search.trim().toLowerCase();
  const visible = players.filter(
    (p) => (!text || p.name.toLowerCase().includes(text)) && (!college || p.code === college) && (!sport || p.sport?.name === sport)
  );

  return (
    <PageShell>
      <PageHero
        eyebrow="UP Cebu · IskoLaro"
        title="The"
        accent="Players"
        description="Every registered athlete, across all colleges and sports."
        photo="/iskolarosocer.jpg"
      />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search players" />
        <FilterSelect label="Sport" value={sport} onChange={setSport} className="w-full sm:w-52" options={[{ value: "", label: "All sports" }, ...sports]} />
        <FilterChip active={!college} onClick={() => setCollege("")}>All</FilterChip>
        {COLLEGE_CODES.map((code) => (
          <FilterChip key={code} active={college === code} onClick={() => setCollege(code)} color={COLLEGE_IDENTITY[code].color}>{code}</FilterChip>
        ))}
      </Toolbar>
      <PageBody>
        {playersQuery.isError || teamsQuery.isError ? (
          <ErrorState title="Couldn't load players" onRetry={() => { void playersQuery.refetch(); void teamsQuery.refetch(); }} />
        ) : (
          <>
            <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
              <div className="col-span-2 md:col-span-1"><StatTile label="All players" value={players.length} /></div>
              {COLLEGE_CODES.map((code) => (
                <StatTile key={code} label={`${code} ${COLLEGE_IDENTITY[code].mascot}`} value={players.filter((p) => p.code === code).length} color={COLLEGE_IDENTITY[code].color} />
              ))}
            </div>
            {visible.length === 0 ? (
              <EmptyState
                icon={Users}
                title={players.length ? "No players found" : "No players registered yet"}
                description={players.length ? "Try a different name or filter." : "Players are added from each college's page."}
                action={!players.length && <Link href="/dashboard/teams" className={btn.ghost}>Go to colleges</Link>}
              />
            ) : (
              <div className={panel}>
                <div className="hidden grid-cols-[2fr_1fr_1fr_1fr] gap-4 border-b border-white/[0.07] px-4 py-3 font-mono text-[11px] text-white/55 md:grid">
                  <span>Player ({visible.length})</span><span>College</span><span>Sport</span><span>Position</span>
                </div>
                <ul className="divide-y divide-white/[0.05]">
                  {visible.map((p) => {
                    const color = p.code ? COLLEGE_IDENTITY[p.code].color : "#A91D3A";
                    const row = (
                      <>
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-black font-bebas text-lg" style={{ color, boxShadow: `inset 0 0 0 1px ${color}66` }}>
                            <RemoteImage src={p.photo_url} alt="" className="size-full object-cover" fallback={initials(p.name)} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm text-white">{p.name}</span>
                            {p.jersey_number != null && <span className="font-mono text-[11px] text-white/50">#{p.jersey_number}</span>}
                          </span>
                        </span>
                        <span className="flex items-center gap-2 text-sm text-white/75"><CollegeBadge code={p.code} size={20} ring={false} />{p.code ?? "Unassigned"}</span>
                        <span className="truncate text-sm text-white/75">{p.sport?.name ?? "–"}</span>
                        <span className="hidden truncate text-sm text-white/60 md:block">{p.position || "–"}</span>
                      </>
                    );
                    const layout = "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[2fr_1fr_1fr_1fr] [&>*:nth-child(3)]:col-span-2 [&>*:nth-child(3)]:pl-[52px] md:[&>*:nth-child(3)]:col-span-1 md:[&>*:nth-child(3)]:pl-0";
                    return (
                      <li key={p.id}>
                        {p.code
                          ? <Link href={`/dashboard/teams?college=${p.code}&player=${p.id}`} className={cn(layout, "transition-colors hover:bg-white/[0.04]")}>{row}</Link>
                          : <div className={layout}>{row}</div>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </>
        )}
      </PageBody>
    </PageShell>
  );
}
