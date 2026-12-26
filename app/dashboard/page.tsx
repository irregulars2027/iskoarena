"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FileEdit, Image as ImageIcon, Plus } from "lucide-react";
import { useRole } from "@/providers/RoleProvider";
import { trpc } from "@/lib/trpc";
import { HeroFeaturedMatch } from "@/components/dashboard/HeroFeaturedMatch";
import { LiveTicker } from "@/components/dashboard/LiveTicker";
import { ScoreboardRow } from "@/components/dashboard/ScoreboardRow";
import { StandingsWidget } from "@/components/dashboard/StandingsWidget";
import { TopPerformerCard } from "@/components/dashboard/TopPerformerCard";
import { NewsCard } from "@/components/dashboard/NewsCard";
import { MediaPreviewModal, type PreviewMediaItem } from "@/components/dashboard/MediaPreviewModal";
import { SectionTitle } from "@/components/dashboard/DashboardPrimitives";
import { ErrorState, PageBody, PageLoader, PageShell, btn, label, panel } from "@/components/dashboard/PageKit";
import { isToday, isTomorrow, matchToTickerItem, toV2Match, type V2Match } from "@/components/dashboard/dashboard-data";
import { cn } from "@/lib/utils";

const startOf = (m: V2Match) => (m.rawDate ? new Date(m.rawDate).getTime() : 0);

/** Live match first, then the next one to start, then the latest result. */
function pickFeatured(matches: V2Match[]): V2Match | null {
  const live = matches.find((m) => m.statusType === "live");
  if (live) return live;
  const next = matches
    .filter((m) => m.statusType === "upcoming" && startOf(m) >= Date.now())
    .sort((a, b) => startOf(a) - startOf(b))[0];
  if (next) return next;
  return matches.filter((m) => m.statusType === "completed").sort((a, b) => startOf(b) - startOf(a))[0] ?? matches[0] ?? null;
}

const STATUS_ORDER: Record<string, number> = { live: 0, upcoming: 1 };

function Empty({ children }: { children: string }) {
  return <p className={cn(panel, "px-4 py-6 text-sm text-white/55")}>{children}</p>;
}

export default function DashboardPage() {
  const { isAdmin, loading: roleLoading } = useRole();
  const matchesQuery = trpc.match.getAll.useQuery();
  const mediaQuery = trpc.media.getAll.useQuery();
  const [preview, setPreview] = useState<PreviewMediaItem | null>(null);

  const { featured, today, ticker, tickerMode } = useMemo(() => {
    const all = (matchesQuery.data ?? []).map(toV2Match);
    const featured = pickFeatured(all);
    const todayAll = all.filter((m) => isToday(m.rawDate));
    // The ticker covers today while games remain, then tomorrow's schedule.
    const active = todayAll.some((m) => m.statusType !== "completed");
    const tomorrow = all.filter((m) => isTomorrow(m.rawDate) && m.statusType === "upcoming");
    return {
      featured,
      today: todayAll
        .filter((m) => m.id !== featured?.id)
        .sort((a, b) => (STATUS_ORDER[a.statusType] ?? 2) - (STATUS_ORDER[b.statusType] ?? 2) || startOf(a) - startOf(b)),
      ticker: (active ? todayAll : tomorrow).map(matchToTickerItem),
      tickerMode: todayAll.some((m) => m.statusType === "live") ? ("live" as const) : active ? ("today" as const) : ("upcoming" as const),
    };
  }, [matchesQuery.data]);

  if (roleLoading || matchesQuery.isLoading) return <PageLoader text="Loading dashboard" />;

  const headlines = (mediaQuery.data ?? []).slice(0, 3);

  return (
    <PageShell>
      <HeroFeaturedMatch match={featured} />
      {ticker.length > 0 && <LiveTicker items={ticker} mode={tickerMode} />}

      <PageBody className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-8">
          <section>
            <SectionTitle>Scoreboard · Today</SectionTitle>
            <div className="mt-3.5 flex flex-col gap-2.5">
              {matchesQuery.isError ? (
                <ErrorState title="Couldn't load matches" onRetry={() => matchesQuery.refetch()} />
              ) : today.length > 0 ? (
                today.map((m) => <ScoreboardRow key={m.id} match={m} />)
              ) : (
                <Empty>{featured && isToday(featured.rawDate) ? "No other matches today." : "No matches scheduled for today."}</Empty>
              )}
            </div>
          </section>

          <section>
            <SectionTitle>Headlines</SectionTitle>
            <div className="mt-3.5">
              {mediaQuery.isError ? (
                <ErrorState title="Couldn't load headlines" onRetry={() => mediaQuery.refetch()} />
              ) : headlines.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-3">
                  {headlines.map((item) => <NewsCard key={item.id} item={item} onClick={() => setPreview(item)} />)}
                </div>
              ) : (
                <Empty>{mediaQuery.isLoading ? "Loading headlines…" : "No media uploads yet."}</Empty>
              )}
            </div>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <StandingsWidget />
          <TopPerformerCard />
          {isAdmin && (
            <div className={cn(panel, "p-4")}>
              <p className={cn(label, "mb-3 text-ia-gold")}>Admin shortcuts</p>
              <div className="flex flex-col gap-2">
                <Link href="/dashboard/matches?new=1" className={cn(btn.ghost, "justify-start")}><Plus className="size-4 text-ia-gold" /> New match</Link>
                <Link href="/dashboard/matches?status=live" className={cn(btn.ghost, "justify-start")}><FileEdit className="size-4 text-ia-gold" /> Record result</Link>
                <Link href="/dashboard/media?upload=1" className={cn(btn.ghost, "justify-start")}><ImageIcon className="size-4 text-ia-gold" /> Upload media</Link>
              </div>
            </div>
          )}
        </aside>
      </PageBody>

      {preview && <MediaPreviewModal key={preview.id} item={preview} onClose={() => setPreview(null)} />}
    </PageShell>
  );
}
