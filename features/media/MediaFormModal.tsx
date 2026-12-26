"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Film, ImageIcon, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { Modal, btn, field, label } from "@/components/dashboard/PageKit";
import { cn } from "@/lib/utils";
import { TAGS, type MediaItem } from "./types";
import { removeUploads, uploadMedia } from "./upload";

const MAX_PHOTOS = 20;

/** Uploads a photo post or a reel, or edits the details of an existing `item`. */
export function MediaFormModal({ item, initialType = "image", onClose }: { item?: MediaItem; initialType?: MediaItem["type"]; onClose: () => void }) {
  const utils = trpc.useUtils();
  const { data: sports } = trpc.sport.getAll.useQuery();
  const create = trpc.media.create.useMutation();
  const update = trpc.media.update.useMutation();

  const [type, setType] = useState<MediaItem["type"]>(item?.type ?? initialType);
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState(item?.title ?? "");
  const [caption, setCaption] = useState(item?.caption ?? "");
  const [sportId, setSportId] = useState(item?.sportId ?? "");
  const [tag, setTag] = useState(item?.tag ?? "");
  const [progress, setProgress] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const busy = progress !== null;

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const addFiles = (incoming: File[]) => {
    const valid = incoming.filter((f) => f.type.startsWith(`${type}/`));
    if (valid.length < incoming.length) toast.error(type === "image" ? "Only image files can go in a photo post." : "Pick a video file.");
    if (type === "video") {
      if (valid[0]) setFiles([valid[0]]);
      return;
    }
    if (files.length + valid.length > MAX_PHOTOS) toast.error(`A post can hold up to ${MAX_PHOTOS} photos.`);
    setFiles([...files, ...valid].slice(0, MAX_PHOTOS));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const details = { title, caption, sportId: sportId || null, tag: tag || null };
    if (!item && files.length === 0) return void toast.error(type === "image" ? "Add at least one photo." : "Choose a video.");

    const uploaded: { url: string; fileName: string }[] = [];
    try {
      if (item) {
        setProgress("Saving");
        await update.mutateAsync({ id: item.id, ...details });
      } else {
        for (const [i, file] of files.entries()) {
          setProgress(files.length > 1 ? `Uploading ${i + 1} of ${files.length}` : "Uploading");
          uploaded.push(await uploadMedia(file));
        }
        const kb = files.reduce((sum, f) => sum + f.size, 0) / 1024;
        await create.mutateAsync({ type, files: uploaded, size: `${kb.toFixed(0)} KB`, ...details });
      }
      toast.success(item ? "Changes saved" : "Upload complete");
      void utils.media.invalidate();
      onClose();
    } catch (error) {
      void removeUploads(uploaded.map((f) => f.fileName)); // don't leave orphaned files
      toast.error(readableError(error));
      setProgress(null);
    }
  };

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title={item ? "Edit post" : "Upload media"}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className={btn.ghost}>Cancel</button>
          <button type="submit" form="media-form" disabled={busy} className={btn.primary}>
            {busy ? <><Loader2 className="size-4 animate-spin" /> {progress}</> : item ? "Save changes" : "Upload"}
          </button>
        </>
      }
    >
      <form id="media-form" onSubmit={submit} className="space-y-4">
        {!item && (
          <>
            <div role="group" aria-label="Media type" className="grid grid-cols-2 gap-2">
              {([["image", "Photo post", ImageIcon], ["video", "Reel", Film]] as const).map(([value, text, Icon]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={type === value}
                  onClick={() => { setType(value); setFiles([]); setTag(""); }}
                  className={type === value ? btn.primary : btn.ghost}
                >
                  <Icon className="size-4" /> {text}
                </button>
              ))}
            </div>
            <input
              ref={input}
              type="file"
              aria-label={type === "image" ? "Photos" : "Video"}
              accept={`${type}/*`}
              multiple={type === "image"}
              className="hidden"
              onChange={(e) => { addFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }}
            />
            <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(Array.from(e.dataTransfer.files)); }}>
              {files.length === 0 ? (
                <button type="button" onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-1.5 rounded-[3px] border border-dashed border-white/20 px-4 py-10 transition-colors hover:border-white/40">
                  <Plus className="size-6 text-ia-gold/70" />
                  <span className="font-bebas text-lg tracking-[0.05em]">{type === "image" ? "Drop photos here or browse" : "Drop a video here or browse"}</span>
                </button>
              ) : type === "video" ? (
                <div className="relative">
                  <video src={previews[0]} controls className="max-h-64 w-full bg-black object-contain" />
                  <button type="button" onClick={() => setFiles([])} aria-label="Remove video" className={cn(btn.icon, "absolute right-2 top-2 size-8")}><X className="size-4" /></button>
                </div>
              ) : (
                <ul className="grid grid-cols-4 gap-2">
                  {previews.map((url, i) => (
                    <li key={url} className="relative aspect-square">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                      <img src={url} alt={files[i]?.name ?? ""} className="size-full bg-black object-cover" />
                      <button type="button" onClick={() => setFiles(files.filter((_, n) => n !== i))} aria-label={`Remove photo ${i + 1}`} className={cn(btn.icon, "absolute right-1 top-1 size-6 bg-black/80")}><X className="size-3" /></button>
                    </li>
                  ))}
                  <li><button type="button" onClick={() => input.current?.click()} aria-label="Add more photos" className="flex aspect-square w-full items-center justify-center rounded-[3px] border border-dashed border-white/20 hover:border-white/40"><Plus className="size-5 text-ia-gold/70" /></button></li>
                </ul>
              )}
            </div>
          </>
        )}
        <label className="block space-y-1.5">
          <span className={label}>Title</span>
          <input required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} className={field} />
        </label>
        <label className="block space-y-1.5">
          <span className={label}>Caption (optional)</span>
          <textarea rows={3} maxLength={5000} value={caption} onChange={(e) => setCaption(e.target.value)} className={cn(field, "h-auto resize-y py-2.5")} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className={label}>Sport</span>
            <select value={sportId} onChange={(e) => setSportId(e.target.value)} className={field}>
              <option value="">No specific sport</option>
              {sports?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className={label}>Tag</span>
            <select value={tag} onChange={(e) => setTag(e.target.value)} className={field}>
              <option value="">None</option>
              {TAGS[type].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
        </div>
      </form>
    </Modal>
  );
}
