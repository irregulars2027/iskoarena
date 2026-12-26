"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Film, Grid3X3, ImageOff, Images, LayoutList, MessageCircle, Play, Plus, Upload } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { useRole } from "@/providers/RoleProvider";
import { COLLEGE_CODES, COLLEGE_IDENTITY, toCollegeCode, type CollegeCode } from "@/lib/colleges";
import { SectionTitle } from "@/components/dashboard/DashboardPrimitives";
import {
  ConfirmModal, EmptyState, ErrorState, FilterChip, FilterSelect, PageBody, PageHero,
  PageLoader, PageShell, SearchInput, Toolbar, btn, panel,
} from "@/components/dashboard/PageKit";
import { RemoteImage } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";
import { HighlightFormModal } from "./HighlightFormModal";
import { HighlightViewer } from "./HighlightViewer";
import { LikeButton } from "./LikeButton";
import { AdminActions, MediaDetailModal, type MediaActions } from "./MediaDetailModal";
import { MediaFormModal } from "./MediaFormModal";
import { imageUrls, type Highlight, type MediaItem } from "./types";

type CardProps = { item: MediaItem; onOpen: () => void; actions?: MediaActions };

function Photo({ item, className }: { item: MediaItem; className?: string }) {
  return (
    <RemoteImage
      src={imageUrls(item)[0]}
      alt=""
      width={640}
      className={cn("size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none", className)}
      fallback={<div className="flex size-full items-center justify-center"><ImageOff className="size-8 text-white/25" /></div>}
    />
  );
}

/** Square tile for photos, tall tile for reels. */
function MediaTile({ item, onOpen, actions }: CardProps) {
  const video = item.type === "video";
  const count = imageUrls(item).length;
  return (
    <article className={cn(panel, "group relative overflow-hidden transition-colors hover:border-white/25")}>
      <div className={cn("relative overflow-hidden bg-black", video ? "aspect-[9/16]" : "aspect-square")}>
        {video ? (
          <>
            <video src={`${item.url}#t=0.1`} preload="metadata" muted playsInline className="size-full object-cover" />
            <Play className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 fill-white text-white drop-shadow-lg" />
          </>
        ) : (
          <Photo item={item} />
        )}
        {item.tag && <span className="absolute left-2 top-2 max-w-[70%] truncate bg-ia-accent px-2 py-0.5 font-bebas text-xs tracking-[0.08em]">{item.tag}</span>}
        {count > 1 && <span className="absolute right-2 top-2 flex items-center gap-1 rounded-[3px] bg-black/75 px-1.5 py-0.5 font-mono text-xs"><Images className="size-3" />{count}</span>}
        <button type="button" onClick={onOpen} aria-label={`Open ${item.title}`} className="absolute inset-0" />
        {actions && <AdminActions item={item} actions={actions} className="absolute bottom-2 right-2" />}
      </div>
      <div className="flex items-center gap-2 px-3 py-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base leading-tight tracking-[0.03em] text-white">{item.title}</h3>
          <p className="truncate text-[11px] text-white/50">{item.sport ?? "IskoLaro"}</p>
        </div>
        <LikeButton item={item} />
      </div>
    </article>
  );
}

function FeedCard({ item, onOpen, actions }: CardProps) {
  const count = imageUrls(item).length;
  return (
    <article className={cn(panel, "overflow-hidden")}>
      <div className="flex items-start gap-3 px-4 py-3.5">
        <div className="min-w-0 flex-1">
          <h3 className="font-bebas text-xl leading-tight tracking-[0.03em]">{item.title}</h3>
          <p className="mt-0.5 text-xs text-white/55">
            {[item.sport, item.tag, formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })].filter(Boolean).join(" · ")}
          </p>
        </div>
        {actions && <AdminActions item={item} actions={actions} />}
      </div>
      {item.caption && <p className="whitespace-pre-wrap px-4 pb-3.5 text-sm leading-relaxed text-white/80">{item.caption}</p>}
      <button type="button" onClick={onOpen} aria-label={`Open ${item.title}`} className="group relative block aspect-[4/3] w-full overflow-hidden bg-black">
        <Photo item={item} />
        {count > 1 && <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-[3px] bg-black/75 px-2 py-1 font-mono text-xs"><Images className="size-3.5" />{count} photos</span>}
      </button>
      <div className="flex items-center gap-5 px-4 py-2">
        <LikeButton item={item} />
        <button type="button" onClick={onOpen} className="inline-flex h-9 items-center gap-1.5 text-sm text-white/70 hover:text-white"><MessageCircle className="size-[18px]" /> Comments</button>
      </div>
    </article>
  );
}

export default function MediaPage() {
  const params = useSearchParams();
  const { isAdmin } = useRole();
  const utils = trpc.useUtils();
  const mediaQuery = trpc.media.getAll.useQuery();
  const highlightsQuery = trpc.highlight.getAll.useQuery();

  const [tab, setTab] = useState<MediaItem["type"]>("image");
  const [feed, setFeed] = useState(false);
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("");
  const [uploading, setUploading] = useState(params.get("upload") === "1");
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState<MediaItem | null>(null);
  const [highlightFor, setHighlightFor] = useState<MediaItem | "new" | null>(null);
  const [story, setStory] = useState<CollegeCode | null>(null);
  const [deletingHighlight, setDeletingHighlight] = useState<Highlight | null>(null);

  const open = (id: string | null) => window.history.replaceState(null, "", id ? `?item=${id}` : window.location.pathname);

  const onError = (error: unknown) => {
    toast.error(readableError(error));
  };
  const deleteMedia = trpc.media.delete.useMutation({
    onSuccess: () => {
      toast.success("Post deleted");
      void utils.media.invalidate();
      setDeleting(null);
    },
    onError,
  });
  const deleteHighlight = trpc.highlight.delete.useMutation({
    onSuccess: () => {
      toast.success("Highlight deleted");
      void utils.highlight.invalidate();
      setDeletingHighlight(null);
    },
    onError,
  });

  if (mediaQuery.isLoading) return <PageLoader text="Loading media" />;

  const media = mediaQuery.data ?? [];
  const highlights = highlightsQuery.data ?? [];
  const storyFor = (code: CollegeCode) => highlights.filter((h) => toCollegeCode(h.college) === code && h.slides.length > 0);
  const stories = COLLEGE_CODES.filter((code) => storyFor(code).length > 0);
  const sports = [...new Set(media.flatMap((m) => m.sport ?? []))].sort();
  const text = search.trim().toLowerCase();
  const count = (type: MediaItem["type"]) => media.filter((m) => m.type === type).length;
  const visible = media.filter(
    (m) => m.type === tab && (!sport || m.sport === sport) && (!text || [m.title, m.sport, m.tag, m.caption].some((v) => v?.toLowerCase().includes(text)))
  );
  const selected = media.find((m) => m.id === params.get("item"));

  const actionsFor = (item: MediaItem): MediaActions | undefined =>
    isAdmin
      ? {
          onEdit: () => { open(null); setEditing(item); },
          onDelete: () => { open(null); setDeleting(item); },
          onHighlight: item.type === "image" ? () => { open(null); setHighlightFor(item); } : undefined,
        }
      : undefined;

  const uploadButton = isAdmin && (
    <button type="button" onClick={() => setUploading(true)} className={btn.primary}><Upload className="size-4" /> Upload</button>
  );

  return (
    <PageShell>
      <PageHero
        eyebrow="IskoLaro · Photos & reels"
        title="The"
        accent="Media"
        description="Highlights, match photos and recaps from every arena."
        photo="/iskolarosocer.jpg"
        actions={uploadButton}
      />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search media" />
        <FilterSelect label="Sport" value={sport} onChange={setSport} className="w-full sm:w-48" options={[{ value: "", label: "All sports" }, ...sports]} />
        <FilterChip active={tab === "image"} onClick={() => setTab("image")}><Grid3X3 className="size-3.5" /> Posts {count("image")}</FilterChip>
        <FilterChip active={tab === "video"} onClick={() => setTab("video")}><Film className="size-3.5" /> Reels {count("video")}</FilterChip>
        {tab === "image" && (
          <button type="button" onClick={() => setFeed(!feed)} className={cn(btn.ghost, "ml-auto h-9 px-3")}>
            {feed ? <Grid3X3 className="size-3.5" /> : <LayoutList className="size-3.5" />} {feed ? "Grid view" : "Feed view"}
          </button>
        )}
      </Toolbar>

      <PageBody className="space-y-8">
        {(stories.length > 0 || isAdmin) && (
          <section>
            <SectionTitle>Highlights</SectionTitle>
            <div className="mt-4 flex gap-5 overflow-x-auto px-1 pb-1 pt-1 scrollbar-none">
              {stories.map((code) => {
                const [latest] = storyFor(code);
                const { color, logo, mascot } = COLLEGE_IDENTITY[code];
                return (
                  <button key={code} type="button" onClick={() => setStory(code)} aria-label={`Play ${mascot} highlights`} className="flex shrink-0 flex-col items-center gap-2">
                    <span className="size-[72px] overflow-hidden rounded-full bg-black" style={{ boxShadow: `0 0 0 2px #060606, 0 0 0 4px ${color}` }}>
                      <RemoteImage src={latest.coverUrl ?? logo} alt="" width={72} className="size-full object-cover" fallback={null} />
                    </span>
                    <span className="font-bebas text-sm tracking-[0.06em]">{code}</span>
                  </button>
                );
              })}
              {isAdmin && (
                <button type="button" onClick={() => setHighlightFor("new")} className="flex shrink-0 flex-col items-center gap-2 text-white/70 hover:text-white">
                  <span className="flex size-[72px] items-center justify-center rounded-full border border-dashed border-white/30"><Plus className="size-5 text-ia-gold" /></span>
                  <span className="font-bebas text-sm tracking-[0.06em]">New</span>
                </button>
              )}
            </div>
          </section>
        )}

        <section>
          <SectionTitle>{tab === "image" ? "Posts" : "Reels"}</SectionTitle>
          <div className="mt-4">
            {mediaQuery.isError ? (
              <ErrorState title="Couldn't load media" onRetry={() => mediaQuery.refetch()} />
            ) : visible.length === 0 ? (
              <EmptyState
                icon={tab === "image" ? Images : Film}
                title={text || sport ? "Nothing found" : tab === "image" ? "No posts yet" : "No reels yet"}
                description={text || sport ? "Try a different search or sport." : "Uploads from game day will show up here."}
                action={!text && !sport && uploadButton}
              />
            ) : tab === "image" && feed ? (
              <div className="mx-auto max-w-2xl space-y-5">
                {visible.map((m) => <FeedCard key={m.id} item={m} onOpen={() => open(m.id)} actions={actionsFor(m)} />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {visible.map((m) => <MediaTile key={m.id} item={m} onOpen={() => open(m.id)} actions={actionsFor(m)} />)}
              </div>
            )}
          </div>
        </section>
      </PageBody>

      {selected && <MediaDetailModal key={selected.id} item={selected} onClose={() => open(null)} actions={actionsFor(selected)} />}
      {isAdmin && uploading && <MediaFormModal initialType={tab} onClose={() => { setUploading(false); open(null); }} />}
      {editing && <MediaFormModal item={editing} onClose={() => setEditing(null)} />}
      {highlightFor && <HighlightFormModal media={highlightFor === "new" ? undefined : highlightFor} onClose={() => setHighlightFor(null)} />}
      {story && (
        <HighlightViewer
          highlights={storyFor(story)}
          onClose={() => setStory(null)}
          onDelete={isAdmin ? (h) => { setStory(null); setDeletingHighlight(h); } : undefined}
        />
      )}
      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMedia.mutate({ id: deleting.id })}
        pending={deleteMedia.isPending}
        title="Delete post?"
        confirmLabel="Delete post"
        description={`"${deleting?.title ?? ""}" and its files will be removed. This can't be undone.`}
      />
      <ConfirmModal
        open={!!deletingHighlight}
        onClose={() => setDeletingHighlight(null)}
        onConfirm={() => deletingHighlight && deleteHighlight.mutate({ id: deletingHighlight.id })}
        pending={deleteHighlight.isPending}
        title="Delete highlight?"
        confirmLabel="Delete highlight"
        description={`"${deletingHighlight?.label ?? ""}" will be removed from the story. This can't be undone.`}
      />
    </PageShell>
  );
}
