// Season standings, shared by the leaderboard page and the landing page so the
// two can never disagree.
//
// An event is one sport + category. Colleges are ranked by win percentage in
// each event with a decided match, and earn POINTS_BY_RANK for their place.
// A college that hasn't played in an event earns nothing from it.

import { COLLEGE_CODES, toCollegeCode, type CollegeCode } from "./colleges";

export const POINTS_BY_RANK = [20, 15, 10, 5] as const;

type MatchLike = {
  league: string;
  category: string | null;
  statusType: string;
  homeTeamOrg: string;
  awayTeamOrg: string;
  homeScore: number | null;
  awayScore: number | null;
};

export type Placement = { code: CollegeCode; w: number; l: number; points: number };
export type EventStanding = { key: string; sport: string; category: string | null; places: Placement[] };
export type CollegeTotal = { code: CollegeCode; total: number; finishes: [number, number, number, number] };

/** One entry per sport + category, with placements for colleges that have played. */
export function eventStandings(matches: readonly MatchLike[]): EventStanding[] {
  const events = new Map<string, EventStanding & { tally: Map<CollegeCode, { w: number; l: number }> }>();

  for (const m of matches) {
    const key = m.category ? `${m.league} · ${m.category}` : m.league;
    let event = events.get(key);
    if (!event) {
      event = { key, sport: m.league, category: m.category, places: [], tally: new Map() };
      events.set(key, event);
    }
    const home = toCollegeCode(m.homeTeamOrg);
    const away = toCollegeCode(m.awayTeamOrg);
    const { homeScore, awayScore } = m;
    if (m.statusType !== "completed" || !home || !away) continue;
    if (homeScore == null || awayScore == null || homeScore === awayScore) continue; // draws don't count

    for (const [code, won] of [[home, homeScore > awayScore], [away, awayScore > homeScore]] as const) {
      const record = event.tally.get(code) ?? { w: 0, l: 0 };
      if (won) record.w++;
      else record.l++;
      event.tally.set(code, record);
    }
  }

  return [...events.values()]
    .map(({ tally, ...event }) => ({
      ...event,
      places: [...tally]
        .map(([code, r]) => ({ code, ...r }))
        .sort((a, b) => b.w / (b.w + b.l) - a.w / (a.w + a.l) || b.w - a.w || a.code.localeCompare(b.code))
        .map((p, i) => ({ ...p, points: POINTS_BY_RANK[i] })),
    }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

/** All four colleges, highest total first. */
export function collegeTotals(events: readonly EventStanding[]): CollegeTotal[] {
  return COLLEGE_CODES.map((code) => {
    const finishes: CollegeTotal["finishes"] = [0, 0, 0, 0];
    let total = 0;
    for (const { places } of events) {
      const rank = places.findIndex((p) => p.code === code);
      if (rank < 0) continue;
      finishes[rank]++;
      total += places[rank].points;
    }
    return { code, total, finishes };
  }).sort((a, b) => b.total - a.total || b.finishes[0] - a.finishes[0]);
}
