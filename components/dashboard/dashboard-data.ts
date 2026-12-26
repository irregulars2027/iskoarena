// Dashboard V2 — types and the tRPC → V2 match adapter.
//
// Live data sources:
//   - matches:        trpc.match.getAll               (wired via toV2Match)
//   - standings:      trpc.match.getStandings         (consumed by StandingsWidget)
//   - top performer:  trpc.featuredPlayer.getCurrent  (consumed by TopPerformerCard)

import { formatMatchTime } from "@/lib/format-match-date";
import { pickSportPhoto } from "@/lib/sport-photos";

// ── Colleges ─────────────────────────────────────────────────────────────────
import { COLLEGE_IDENTITY, toCollegeCode, type CollegeCode } from "@/lib/colleges";
export { toCollegeCode, type CollegeCode };

const pick = (key: "logo" | "color") =>
  Object.fromEntries(
    Object.values(COLLEGE_IDENTITY).map((c) => [c.code, c[key]])
  ) as Record<CollegeCode, string>;

export const COLLEGE_LOGOS = pick("logo");
export const COLLEGE_COLORS = pick("color");

// ── V2 match shape (consumed by Hero, ScoreboardRow, Ticker) ────────────────
export type StatusType = "live" | "upcoming" | "completed" | "final";

export type V2Match = {
  id: string;
  sport: string;        // 'Basketball', 'Volleyball', ...
  home: string;         // 'CSS Maroons'
  away: string;         // 'COS Scions'
  homeScore: number | null;
  awayScore: number | null;
  status: string;       // 'LIVE' | '4:30 PM' | 'FINAL'
  statusType: StatusType;
  venue: string;
  time: string;         // 'Q3 8:42' | '4:30 PM'
  rawDate: string | null;   // ISO string from DB — used for date-based filtering
  homeCo: CollegeCode | null;
  awayCo: CollegeCode | null;
  img: string | null;   // hero background photo (sport-derived)
};

// ── Date helpers ─────────────────────────────────────────────────────────────

/** Returns true if rawDate (ISO string) falls on the same calendar day as refDate (local). */
export function isSameCalendarDay(rawDate: string | null, refDate: Date): boolean {
  if (!rawDate) return false;
  const d = new Date(rawDate);
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth()    === refDate.getMonth()    &&
    d.getDate()     === refDate.getDate()
  );
}

/** Returns true if rawDate falls on today (local calendar day). */
export function isToday(rawDate: string | null): boolean {
  return isSameCalendarDay(rawDate, new Date());
}

/** Returns true if rawDate falls on tomorrow (local calendar day). */
export function isTomorrow(rawDate: string | null): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return isSameCalendarDay(rawDate, tomorrow);
}

// Sport photo selection is delegated to lib/sport-photos.ts which maps every
// DB sport name to real photos in public/sport/<folder>/.

// Shape returned by trpc.match.getAll. Kept loose because we pull only what we need.
// `time` is no longer on the server response (O8 — locale leaks) — derived from rawDate.
type TrpcMatch = {
  id: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamOrg: string | null;
  awayTeamOrg: string | null;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  statusType: string;
  venue: string;
  rawDate: string | null;
};

/** Adapts a tRPC match record into the V2 broadcast shape, preserving rawDate for date-filtering. */
export function toV2Match(m: TrpcMatch): V2Match {
  // Normalize status to one of the V2 buckets. tRPC may return mixed casing.
  const lower = (m.statusType || m.status || "").toLowerCase();
  const statusType: StatusType =
    lower === "live" ? "live" :
    lower === "completed" || lower === "final" || lower === "finished" ? "completed" :
    "upcoming";

  // Format the wall-clock string client-side from the ISO rawDate so the user's
  // locale drives the output (was server-formatted previously — locale could leak).
  const time = formatMatchTime(m.rawDate);

  // Live matches show their clock; upcoming show wall time; completed show 'FINAL'.
  const statusLabel =
    statusType === "live" ? "LIVE" :
    statusType === "completed" ? "FINAL" :
    time || "TBD";

  return {
    id: m.id,
    sport: m.league || "Unknown",
    home: m.homeTeam,
    away: m.awayTeam,
    // Scheduled matches store 0–0 (or null); only started games have a score.
    homeScore: statusType === "upcoming" ? null : m.homeScore,
    awayScore: statusType === "upcoming" ? null : m.awayScore,
    status: statusLabel,
    statusType,
    venue: m.venue,
    time,
    homeCo: toCollegeCode(m.homeTeamOrg),
    rawDate: m.rawDate,
    awayCo: toCollegeCode(m.awayTeamOrg),
    // Pass match ID as seed → deterministic per-match photo within the sport's folder.
    img: pickSportPhoto(m.league || "", m.id),
  };
}

// ── Ticker items ────────────────────────────────────────────────────────────
export type TickerItem = { sport: string; match: string; status: string };

/** Builds a compact ticker item from a V2Match (used when match feed is non-empty). */
export function matchToTickerItem(m: V2Match): TickerItem {
  const scoreOrVs =
    m.homeScore != null && m.awayScore != null
      ? `${m.homeCo ?? m.home} ${m.homeScore} – ${m.awayScore} ${m.awayCo ?? m.away}`
      : `${m.homeCo ?? m.home} vs ${m.awayCo ?? m.away}`;
  return {
    sport: m.sport,
    match: scoreOrVs,
    status: m.status,
  };
}
