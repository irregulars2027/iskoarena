"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Match } from "@/types";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { categoriesForSport, type Category } from "@/lib/constants";
import { Modal, btn, field, label } from "@/components/dashboard/PageKit";

type MatchStatus = "upcoming" | "live" | "completed";

/** ISO timestamp → value for <input type="datetime-local"> in local time. */
function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className={label}>{name}</span>
      {children}
    </label>
  );
}

/** Creates a match, or edits one when `match` is given. Mount it only while open. */
export function MatchFormModal({ match, onClose }: { match?: Match; onClose: () => void }) {
  const utils = trpc.useUtils();
  const sports = trpc.sport.getAll.useQuery(undefined, { enabled: !match });
  const teams = trpc.team.getAll.useQuery(undefined, { enabled: !match });
  const venues = trpc.venue.getAll.useQuery();

  const [sportId, setSportId] = useState("");
  const [homeId, setHomeId] = useState("");
  const [awayId, setAwayId] = useState("");
  const [venueId, setVenueId] = useState(match?.venueId ?? "");
  const [when, setWhen] = useState(toLocalInput(match?.rawDate));
  const [category, setCategory] = useState(match?.category ?? "");
  const [status, setStatus] = useState<MatchStatus>((match?.statusType as MatchStatus) ?? "upcoming");
  const [homeScore, setHomeScore] = useState(String(match?.homeScore ?? 0));
  const [awayScore, setAwayScore] = useState(String(match?.awayScore ?? 0));

  const done = (message: string) => {
    toast.success(message);
    void utils.match.invalidate();
    onClose();
  };
  const onError = (error: unknown) => {
    toast.error(readableError(error));
  };
  const addMatch = trpc.match.addMatch.useMutation({ onSuccess: () => done("Match scheduled"), onError });
  const updateMatch = trpc.match.updateMatch.useMutation({ onSuccess: () => done("Match updated"), onError });
  const pending = addMatch.isPending || updateMatch.isPending;

  const sportName = match ? match.league : sports.data?.find((s) => s.id === sportId)?.name;
  const categories = categoriesForSport(sportName);
  const loadError = sports.error ?? teams.error ?? venues.error;
  const loading = venues.isLoading || sports.isLoading || teams.isLoading;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const date = new Date(when);
    if (Number.isNaN(date.getTime())) return void toast.error("Pick a valid date and time.");
    const chosenCategory = categories.length > 0 ? { category: category as Category } : {};

    if (!match) {
      if (homeId === awayId) return void toast.error("Home and away teams must be different.");
      addMatch.mutate({
        sport_id: sportId,
        home_team_id: homeId,
        away_team_id: awayId,
        venue_id: venueId,
        match_date: date.toISOString(),
        status: "upcoming",
        ...chosenCategory,
      });
      return;
    }

    updateMatch.mutate({
      id: match.id,
      status,
      match_date: date.toISOString(),
      ...(venueId ? { venue_id: venueId } : {}),
      // A match that hasn't started has no score to record.
      ...(status !== "upcoming" ? { home_score: Number(homeScore), away_score: Number(awayScore) } : {}),
      ...chosenCategory,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={match ? "Edit match" : "New match"}
      description={match ? `${match.league} · ${match.homeTeam} vs ${match.awayTeam}` : "Schedule a game for the IskoLaro calendar."}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={pending} className={btn.ghost}>Cancel</button>
          <button type="submit" form="match-form" disabled={pending || loading} className={btn.primary}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {match ? "Save changes" : "Schedule match"}
          </button>
        </>
      }
    >
      <form id="match-form" onSubmit={submit} className="space-y-4">
        {loadError && (
          <p role="alert" className="border border-ia-accent/40 bg-ia-accent/10 px-3 py-2 text-sm text-white">
            Couldn&apos;t load the form options: {readableError(loadError)}
          </p>
        )}

        {!match && (
          <>
            <Field name="Sport">
              <select
                required
                value={sportId}
                onChange={(e) => {
                  setSportId(e.target.value);
                  setCategory("");
                }}
                className={field}
              >
                <option value="">Select a sport</option>
                {sports.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="Home team">
                <select
                  required
                  value={homeId}
                  onChange={(e) => {
                    setHomeId(e.target.value);
                    if (e.target.value === awayId) setAwayId("");
                  }}
                  className={field}
                >
                  <option value="">Select a team</option>
                  {teams.data?.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </Field>
              <Field name="Away team">
                <select required value={awayId} onChange={(e) => setAwayId(e.target.value)} className={field}>
                  <option value="">Select a team</option>
                  {teams.data?.filter((t) => t.id !== homeId).map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </Field>
            </div>
          </>
        )}

        {match && (
          <Field name="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as MatchStatus)} className={field}>
              <option value="upcoming">Upcoming</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
            </select>
          </Field>
        )}

        {match && status !== "upcoming" && (
          <div className="grid grid-cols-2 gap-4">
            <Field name={`${match.homeTeam} score`}>
              <input type="number" required min={0} step={1} value={homeScore} onChange={(e) => setHomeScore(e.target.value)} className={field} />
            </Field>
            <Field name={`${match.awayTeam} score`}>
              <input type="number" required min={0} step={1} value={awayScore} onChange={(e) => setAwayScore(e.target.value)} className={field} />
            </Field>
          </div>
        )}

        {categories.length > 0 && (
          <Field name="Category">
            <select required value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
              <option value="">Select a category</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="Date and time">
            <input type="datetime-local" required value={when} onChange={(e) => setWhen(e.target.value)} className={field} />
          </Field>
          <Field name="Venue">
            <select required={!match} value={venueId} onChange={(e) => setVenueId(e.target.value)} className={field}>
              <option value="">Select a venue</option>
              {venues.data?.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  );
}
