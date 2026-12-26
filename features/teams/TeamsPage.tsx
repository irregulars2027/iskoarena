"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { COLLEGE_CODES, COLLEGE_IDENTITY, toCollegeCode, type CollegeCode } from "@/lib/colleges";
import { EmptyState, ErrorState, FilterChip, PageBody, PageHero, PageLoader, PageShell, Toolbar } from "@/components/dashboard/PageKit";
import { CollegeCard } from "./components/CollegeCard";
import { CollegeProfile } from "./components/CollegeProfile";
import { PlayerProfile } from "./components/PlayerProfile";
import type { College } from "./types";

export default function TeamsPage() {
  // ?college=COS&player=<id> selects the roster and the player, so both can be
  // linked to and the browser's Back button works.
  const params = useSearchParams();
  const teamsQuery = trpc.team.getAll.useQuery();
  const playersQuery = trpc.players.getAll.useQuery();
  const sportsQuery = trpc.sport.getAll.useQuery();
  const [tab, setTab] = useState<CollegeCode | null>(null);

  const colleges = useMemo<College[]>(() => {
    const rows = (teamsQuery.data ?? []).flatMap((t: Record<string, any>) => {
      const code = toCollegeCode(t.org);
      if (!code) return [];
      return [{
        id: t.id as string,
        code,
        name: t.college || COLLEGE_IDENTITY[code].name,
        established: t.established ? String(t.established) : null,
        status: t.status || "Active",
        logo: t.logo_url || COLLEGE_IDENTITY[code].logo,
      }];
    });
    return rows.sort((a, b) => COLLEGE_CODES.indexOf(a.code) - COLLEGE_CODES.indexOf(b.code));
  }, [teamsQuery.data]);

  const go = (college?: string, player?: string) => {
    const next = new URLSearchParams({ ...(college && { college }), ...(player && { player }) }).toString();
    window.history.pushState(null, "", next ? `?${next}` : window.location.pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const queries = [teamsQuery, playersQuery, sportsQuery];
  if (queries.some((q) => q.isLoading)) return <PageLoader text="Loading colleges" />;

  const players = playersQuery.data ?? [];
  const sports = sportsQuery.data ?? [];
  const college = colleges.find((c) => c.code === toCollegeCode(params.get("college")));
  const player = college && players.find((p) => p.id === params.get("player") && p.college_id === college.id);

  if (college && player) {
    return <PlayerProfile key={player.id} player={player} college={college} sports={sports} onBack={() => go(college.code)} />;
  }
  if (college) {
    return (
      <CollegeProfile
        key={college.code}
        college={college}
        players={players.filter((p) => p.college_id === college.id)}
        sports={sports}
        onBack={() => go()}
        onOpenPlayer={(id) => go(college.code, id)}
      />
    );
  }

  const visible = colleges.filter((c) => !tab || c.code === tab);

  return (
    <PageShell>
      <PageHero
        eyebrow="UP Cebu · IskoLaro"
        title="The"
        accent="Colleges"
        description="Four colleges, four mascots, one scoreboard."
        photo="/iskolarofrisbee.jpg"
      />
      <Toolbar>
        <FilterChip active={!tab} onClick={() => setTab(null)}>All</FilterChip>
        {COLLEGE_CODES.map((code) => (
          <FilterChip key={code} active={tab === code} onClick={() => setTab(code)} color={COLLEGE_IDENTITY[code].color}>
            {code} {COLLEGE_IDENTITY[code].mascot}
          </FilterChip>
        ))}
      </Toolbar>
      <PageBody>
        {queries.some((q) => q.isError) ? (
          <ErrorState title="Couldn't load colleges" onRetry={() => queries.forEach((q) => q.refetch())} />
        ) : visible.length === 0 ? (
          <EmptyState icon={ShieldOff} title="No colleges found" description="College teams will show up here once they are set up." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {visible.map((c) => {
              const roster = players.filter((p) => p.college_id === c.id);
              return (
                <CollegeCard
                  key={c.id}
                  college={c}
                  players={roster.length}
                  sports={new Set(roster.map((p) => p.sport?.id).filter(Boolean)).size}
                  onOpen={() => go(c.code)}
                />
              );
            })}
          </div>
        )}
      </PageBody>
    </PageShell>
  );
}
