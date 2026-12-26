import { StatusPill } from "@/components/dashboard/DashboardPrimitives";

/** Same status colours everywhere: live = accent, upcoming = gold, final = grey. */
export function MatchStatusPill({ status }: { status: string }) {
  if (status === "live") return <StatusPill type="live">LIVE</StatusPill>;
  if (status === "completed") return <StatusPill type="final">FINAL</StatusPill>;
  return <StatusPill type="upcoming">UPCOMING</StatusPill>;
}
