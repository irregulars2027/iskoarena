"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarX2, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Match } from "@/types";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { useRole } from "@/providers/RoleProvider";
import { CATEGORIES } from "@/lib/constants";
import { COLLEGE_CODES, COLLEGE_IDENTITY } from "@/lib/colleges";
import { formatMatchDate } from "@/lib/format-match-date";
import { Sheet, SheetContent, SheetDescription } from "@/components/ui/sheet";
import {
  ConfirmModal, EmptyState, ErrorState, FilterSelect, PageBody, PageHero,
  PageLoader, PageShell, SearchInput, Toolbar, btn,
} from "@/components/dashboard/PageKit";
import { MatchCard } from "./components/MatchCard";
import { MatchDetailsView } from "./components/MatchDetailsView";
import { MatchFormModal } from "./components/MatchFormModal";
import { FinalizeMatchModal } from "./components/FinalizeMatchModal";

const PAGE_SIZE = 12;
const STATUS_ORDER: Record<string, number> = { live: 0, upcoming: 1, completed: 2 };
const NO_FILTERS = { search: "", sport: "", college: "", category: "", status: "", venue: "" };

/** Page numbers to show: first, last and the ones around the current page. */
function pageWindow(current: number, total: number): (number | "gap")[] {
  const shown = Array.from({ length: total }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === total || Math.abs(n - current) <= 1
  );
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? ["gap" as const, n] : [n]));
}

export default function MatchesPage() {
  const params = useSearchParams();
  const { isAdmin } = useRole();
  const utils = trpc.useUtils();
  const query = trpc.match.getAll.useQuery();
  const { data: sports } = trpc.sport.getAll.useQuery();
  const matches = query.data as Match[] | undefined;

  const [filters, setFilters] = useState({ ...NO_FILTERS, status: params.get("status") ?? "" });
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(params.get("new") === "1");
  const [editing, setEditing] = useState<Match | null>(null);
  const [finalizing, setFinalizing] = useState<Match | null>(null);
  const [deleting, setDeleting] = useState<Match | null>(null);

  // The open match lives in the URL, so it can be linked to and always reads
  // the latest row from the query.
  const selected = matches?.find((m) => m.id === params.get("match")) ?? null;
  const select = (id: string | null) =>
    window.history.replaceState(null, "", id ? `?match=${id}` : window.location.pathname);

  const deleteMatch = trpc.match.deleteMatch.useMutation({
    onSuccess: () => {
      toast.success("Match deleted");
      void utils.match.invalidate();
      setDeleting(null);
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });

  const setFilter = (key: keyof typeof NO_FILTERS) => (value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const filtered = useMemo(() => {
    const text = filters.search.trim().toLowerCase();
    return (matches ?? [])
      .filter(
        (m) =>
          (!text || [m.league, m.homeTeam, m.awayTeam, m.venue].some((v) => v.toLowerCase().includes(text))) &&
          (!filters.sport || m.league === filters.sport) &&
          (!filters.status || m.statusType === filters.status) &&
          (!filters.category || m.category === filters.category) &&
          (!filters.venue || m.venue === filters.venue) &&
          (!filters.college || m.homeTeamOrg === filters.college || m.awayTeamOrg === filters.college)
      )
      .sort((a, b) => {
        const byStatus = (STATUS_ORDER[a.statusType] ?? 3) - (STATUS_ORDER[b.statusType] ?? 3);
        if (byStatus) return byStatus;
        const diff = new Date(a.rawDate ?? 0).getTime() - new Date(b.rawDate ?? 0).getTime();
        return a.statusType === "upcoming" ? diff : -diff; // next game first, then latest result first
      });
  }, [matches, filters]);

  if (query.isLoading) return <PageLoader text="Loading matches" />;

  const venues = [...new Set((matches ?? []).map((m) => m.venue))].sort();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages); // a delete can shrink the list
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <PageShell>
      <PageHero
        eyebrow="IskoLaro · Schedule & results"
        title="The"
        accent="Matches"
        description="Live scores, upcoming games and final results across every sport and college."
        photo="/iskolarobadminton.jpg"
        actions={isAdmin && (
          <button type="button" onClick={() => setCreating(true)} className={btn.primary}>
            <Plus className="size-4" /> New match
          </button>
        )}
      />

      <Toolbar>
        <SearchInput value={filters.search} onChange={setFilter("search")} placeholder="Search teams, sports, venues" />
        <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 lg:flex lg:w-auto lg:flex-1">
          <FilterSelect label="Status" value={filters.status} onChange={setFilter("status")} options={[
            { value: "", label: "All statuses" },
            { value: "live", label: "Live" },
            { value: "upcoming", label: "Upcoming" },
            { value: "completed", label: "Completed" },
          ]} />
          <FilterSelect label="Sport" value={filters.sport} onChange={setFilter("sport")} options={[{ value: "", label: "All sports" }, ...(sports ?? []).map((s) => s.name)]} />
          <FilterSelect label="College" value={filters.college} onChange={setFilter("college")} options={[{ value: "", label: "All colleges" }, ...COLLEGE_CODES.map((c) => ({ value: c, label: `${c} ${COLLEGE_IDENTITY[c].mascot}` }))]} />
          <FilterSelect label="Category" value={filters.category} onChange={setFilter("category")} options={[{ value: "", label: "All categories" }, ...CATEGORIES]} />
          <FilterSelect label="Venue" value={filters.venue} onChange={setFilter("venue")} options={[{ value: "", label: "All venues" }, ...venues]} />
          {hasFilters && (
            <button type="button" onClick={() => { setFilters(NO_FILTERS); setPage(1); }} className={btn.ghost + " h-9"}>
              Clear
            </button>
          )}
        </div>
      </Toolbar>

      <PageBody>
        {query.isError ? (
          <ErrorState title="Couldn't load matches" onRetry={() => query.refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title={hasFilters ? "No matches found" : "No matches scheduled yet"}
            description={hasFilters ? "Try a different search or clear the filters." : "Games will show up here once they are scheduled."}
          />
        ) : (
          <>
            <p className="mb-4 font-mono text-[11px] text-white/55">
              {filtered.length} {filtered.length === 1 ? "match" : "matches"}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  onOpenDetails={() => select(match.id)}
                  {...(isAdmin && {
                    onEdit: () => setEditing(match),
                    onFinalize: () => setFinalizing(match),
                    onDelete: () => setDeleting(match),
                  })}
                />
              ))}
            </div>
            {totalPages > 1 && (
              <nav aria-label="Match pages" className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button type="button" onClick={() => setPage(current - 1)} disabled={current === 1} className={btn.ghost}>Previous</button>
                {pageWindow(current, totalPages).map((n, i) =>
                  n === "gap" ? (
                    <span key={`gap-${i}`} className="px-1 text-white/40">…</span>
                  ) : (
                    <button
                      key={n}
                      type="button"
                      aria-label={`Page ${n}`}
                      aria-current={n === current ? "page" : undefined}
                      onClick={() => setPage(n)}
                      className={(n === current ? btn.primary : btn.ghost) + " w-10 px-0"}
                    >
                      {n}
                    </button>
                  )
                )}
                <button type="button" onClick={() => setPage(current + 1)} disabled={current === totalPages} className={btn.ghost}>Next</button>
              </nav>
            )}
          </>
        )}
      </PageBody>

      <Sheet open={!!selected} onOpenChange={(open) => !open && select(null)}>
        <SheetContent className="w-full overflow-y-auto border-l border-white/10 bg-ia-bg p-0 text-white sm:max-w-2xl">
          <SheetDescription className="sr-only">Score, lineups and notes for this match.</SheetDescription>
          {selected && (
            <MatchDetailsView key={selected.id} match={selected} onFinalize={() => setFinalizing(selected)} />
          )}
        </SheetContent>
      </Sheet>

      {isAdmin && creating && (
        <MatchFormModal onClose={() => {
          setCreating(false);
          select(null);
        }} />
      )}
      {editing && <MatchFormModal key={editing.id} match={editing} onClose={() => setEditing(null)} />}
      {finalizing && <FinalizeMatchModal match={finalizing} onClose={() => setFinalizing(null)} />}
      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMatch.mutate({ id: deleting.id })}
        pending={deleteMatch.isPending}
        title="Delete match?"
        confirmLabel="Delete match"
        description={deleting ? `${deleting.league}: ${deleting.homeTeam} vs ${deleting.awayTeam} on ${formatMatchDate(deleting.rawDate)}. This can't be undone.` : ""}
      />
    </PageShell>
  );
}
