"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { COLLEGE_IDENTITY } from "@/lib/colleges";
import { POSITIONS_BY_SPORT } from "@/lib/constants";
import { Modal, btn, field, label } from "@/components/dashboard/PageKit";
import type { College, Player, Sport } from "../types";
import { PlayerPhotoUploader } from "./PlayerPhotoUploader";

/** Adds a player to a college, or edits one when `player` is given. */
export function PlayerFormModal({ college, sports, player, defaultSportId = "", onClose }: {
  college: College;
  sports: Sport[];
  player?: Player;
  defaultSportId?: string;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const [name, setName] = useState(player?.name ?? "");
  const [sportId, setSportId] = useState(player?.sport?.id ?? defaultSportId);
  const [position, setPosition] = useState(player?.position ?? "");
  const [jersey, setJersey] = useState(player?.jersey_number?.toString() ?? "");
  const [photoUrl, setPhotoUrl] = useState(player?.photo_url ?? null);

  const callbacks = {
    onSuccess: () => {
      toast.success(player ? "Player updated" : `${name.trim()} added to ${college.code}`);
      void utils.players.invalidate();
      void utils.featuredPlayer.invalidate();
      onClose();
    },
    onError: (error: unknown) => {
      toast.error(readableError(error));
    },
  };
  const create = trpc.players.create.useMutation(callbacks);
  const update = trpc.players.update.useMutation(callbacks);
  const pending = create.isPending || update.isPending;

  const sportName = sports.find((s) => s.id === sportId)?.name ?? "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const fields = {
      name: name.trim(),
      sport_id: sportId,
      position: position.trim() || null,
      jersey_number: jersey === "" ? null : Number(jersey),
      photo_url: photoUrl,
    };
    if (player) update.mutate({ id: player.id, ...fields });
    else create.mutate({ college_id: college.id, ...fields });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={player ? "Edit player" : "Add player"}
      description={`${college.code} ${COLLEGE_IDENTITY[college.code].mascot}`}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={pending} className={btn.ghost}>Cancel</button>
          <button type="submit" form="player-form" disabled={pending} className={btn.primary}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {player ? "Save changes" : "Add player"}
          </button>
        </>
      }
    >
      <form id="player-form" onSubmit={submit} className="space-y-4">
        <PlayerPhotoUploader
          currentUrl={photoUrl}
          playerName={name}
          accentColor={COLLEGE_IDENTITY[college.code].color}
          onUploaded={setPhotoUrl}
        />
        <label className="block space-y-1.5">
          <span className={label}>Full name</span>
          <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={field} />
        </label>
        <label className="block space-y-1.5">
          <span className={label}>Sport</span>
          <select required value={sportId} onChange={(e) => setSportId(e.target.value)} className={field}>
            <option value="">Select a sport</option>
            {sports.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-[1fr_7rem] gap-4">
          <label className="block space-y-1.5">
            <span className={label}>Position</span>
            <input list="positions" maxLength={60} value={position} onChange={(e) => setPosition(e.target.value)} className={field} />
            <datalist id="positions">
              {(POSITIONS_BY_SPORT[sportName] ?? []).map((p) => <option key={p} value={p} />)}
            </datalist>
          </label>
          <label className="block space-y-1.5">
            <span className={label}>Jersey no.</span>
            <input type="number" min={0} max={999} step={1} value={jersey} onChange={(e) => setJersey(e.target.value)} className={field} />
          </label>
        </div>
      </form>
    </Modal>
  );
}
