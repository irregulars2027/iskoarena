"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Match } from "@/types";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { toCollegeCode } from "@/lib/colleges";
import { CollegeBadge } from "@/components/dashboard/DashboardPrimitives";
import { Modal, btn, field, label } from "@/components/dashboard/PageKit";
import { cn } from "@/lib/utils";

/** Records the final score and completes the match. Mount it only while open. */
export function FinalizeMatchModal({ match, onClose }: { match: Match; onClose: () => void }) {
  const utils = trpc.useUtils();
  const [homeScore, setHomeScore] = useState(match.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match.awayScore ?? 0);

  const finalize = trpc.match.updateScore.useMutation({
    onSuccess: () => {
      toast.success("Final score recorded");
      void utils.match.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });

  const sides = [
    { name: match.homeTeam, org: match.homeTeamOrg, score: homeScore, set: setHomeScore, wins: homeScore > awayScore },
    { name: match.awayTeam, org: match.awayTeamOrg, score: awayScore, set: setAwayScore, wins: awayScore > homeScore },
  ];
  const winner = sides.find((s) => s.wins);

  return (
    <Modal
      open
      onClose={onClose}
      title="Final score"
      description={`${match.league} · ${match.venue}`}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={finalize.isPending} className={btn.ghost}>Cancel</button>
          <button
            type="button"
            onClick={() => finalize.mutate({ id: match.id, homeScore, awayScore })}
            disabled={finalize.isPending}
            className={btn.primary}
          >
            {finalize.isPending && <Loader2 className="size-4 animate-spin" />}
            End match
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        {sides.map((side, i) => (
          <label key={i} className="flex flex-col items-center gap-2.5 text-center">
            <CollegeBadge code={toCollegeCode(side.org)} size={44} />
            <span className={label}>{side.name}</span>
            <input
              type="number"
              min={0}
              value={side.score}
              onChange={(e) => side.set(Math.max(0, Math.trunc(Number(e.target.value)) || 0))}
              className={cn(field, "h-16 text-center font-bebas text-4xl tabular-nums", side.wins && "border-ia-gold/60 text-ia-gold")}
            />
          </label>
        ))}
      </div>
      <p className="mt-5 text-center text-sm text-white/70">
        {winner ? <><span className="text-ia-gold">{winner.name}</span> wins.</> : "The match ends in a draw."}{" "}
        Standings update as soon as you confirm.
      </p>
    </Modal>
  );
}
