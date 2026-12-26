"use client";

import { useState } from "react";
import { FileUp, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { useRole } from "@/providers/RoleProvider";
import { COLLEGE_IDENTITY } from "@/lib/colleges";
import {
  ConfirmModal, EmptyState, FilterSelect, PageBody, PageHero, PageShell,
  SearchInput, StatTile, Toolbar, btn, panel,
} from "@/components/dashboard/PageKit";
import { RemoteImage, initials } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";
import type { College, Player, Sport } from "../types";
import { PlayerFormModal } from "./PlayerFormModal";
import { PlayerImportModal } from "./PlayerImportModal";

function PlayerCard({ player, color, onOpen, onDelete }: { player: Player; color: string; onOpen: () => void; onDelete?: () => void }) {
  return (
    <article className={cn(panel, "group relative aspect-[4/5] overflow-hidden transition-colors hover:border-white/25")}>
      <RemoteImage
        src={player.photo_url}
        alt=""
        className="absolute inset-0 size-full object-cover"
        fallback={
          <div className="absolute inset-0 flex items-center justify-center pb-16" style={{ background: `linear-gradient(150deg, ${color}40, #060606 75%)` }}>
            <span className="font-bebas text-7xl italic" style={{ color }}>{initials(player.name)}</span>
          </div>
        }
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" aria-hidden="true" />
      <div className="absolute inset-y-0 left-0 w-1" style={{ background: color }} aria-hidden="true" />
      {player.jersey_number != null && (
        <span className="absolute right-3 top-3 rounded-[3px] bg-black/70 px-2 py-1 font-mono text-sm font-bold text-white">
          #{player.jersey_number}
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="truncate text-xs" style={{ color }}>{player.sport?.name}</p>
        <h3 className="mt-0.5 break-words font-bebas text-2xl italic leading-none text-white">{player.name}</h3>
        {player.position && <p className="mt-1 truncate text-xs text-white/65">{player.position}</p>}
      </div>
      <button type="button" onClick={onOpen} aria-label={`View ${player.name}`} className="absolute inset-0" />
      {onDelete && (
        <button type="button" onClick={onDelete} aria-label={`Remove ${player.name}`} className={cn(btn.icon, "absolute left-3 top-3 size-8")}>
          <Trash2 className="size-3.5" />
        </button>
      )}
    </article>
  );
}

export function CollegeProfile({ college, players, sports, onBack, onOpenPlayer }: {
  college: College;
  players: Player[];
  sports: Sport[];
  onBack: () => void;
  onOpenPlayer: (id: string) => void;
}) {
  const { isAdmin } = useRole();
  const utils = trpc.useUtils();
  const { mascot, tagline, color, photo } = COLLEGE_IDENTITY[college.code];
  const [sportId, setSportId] = useState("");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);
  const [deleting, setDeleting] = useState<Player | null>(null);

  const deletePlayer = trpc.players.delete.useMutation({
    onSuccess: () => {
      toast.success("Player removed");
      void utils.players.invalidate();
      setDeleting(null);
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });

  const countFor = (id: string) => players.filter((p) => p.sport?.id === id).length;
  const text = search.trim().toLowerCase();
  const visible = players.filter(
    (p) => (!sportId || p.sport?.id === sportId) && (!text || p.name.toLowerCase().includes(text))
  );
  const activeSports = new Set(players.map((p) => p.sport?.id).filter(Boolean)).size;

  return (
    <PageShell>
      <PageHero
        eyebrow={college.name}
        title={college.code}
        accent={mascot}
        accentColor={color}
        description={tagline}
        photo={photo}
        onBack={onBack}
        backLabel="All colleges"
        actions={isAdmin && (
          <>
            <button type="button" onClick={() => setImporting(true)} className={cn(btn.ghost, "bg-black/40")}>
              <FileUp className="size-4" /> Import CSV
            </button>
            <button type="button" onClick={() => setAdding(true)} className={btn.primary}>
              <Plus className="size-4" /> Add player
            </button>
          </>
        )}
      />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search players" />
        <FilterSelect
          label="Sport"
          value={sportId}
          onChange={setSportId}
          className="w-full sm:w-64"
          options={[
            { value: "", label: `All sports (${players.length})` },
            ...sports.map((s) => ({ value: s.id, label: `${s.name} (${countFor(s.id)})` })),
          ]}
        />
      </Toolbar>
      <PageBody>
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatTile label="Players" value={players.length} color={color} />
          <StatTile label="Sports entered" value={activeSports} />
          <div className="col-span-2 sm:col-span-1">
            <StatTile label="Status" value={college.status} sub={college.established ? `Established ${college.established}` : undefined} />
          </div>
        </div>
        {visible.length === 0 ? (
          <EmptyState
            icon={Users}
            title={text ? "No players found" : "No roster yet"}
            description={text ? "Try a different name or sport." : `No ${sports.find((s) => s.id === sportId)?.name ?? ""} players are registered for ${college.code}.`.replace("  ", " ")}
            action={isAdmin && !text && (
              <button type="button" onClick={() => setAdding(true)} className={btn.primary}><Plus className="size-4" /> Add player</button>
            )}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map((p) => (
              <PlayerCard
                key={p.id}
                player={p}
                color={color}
                onOpen={() => onOpenPlayer(p.id)}
                onDelete={isAdmin ? () => setDeleting(p) : undefined}
              />
            ))}
          </div>
        )}
      </PageBody>

      {adding && <PlayerFormModal college={college} sports={sports} defaultSportId={sportId} onClose={() => setAdding(false)} />}
      {importing && <PlayerImportModal college={college} sports={sports} onClose={() => setImporting(false)} />}
      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deletePlayer.mutate({ id: deleting.id })}
        pending={deletePlayer.isPending}
        title="Remove player?"
        confirmLabel="Remove player"
        description={`${deleting?.name ?? ""} will be removed from the ${college.code} roster. This can't be undone.`}
      />
    </PageShell>
  );
}
