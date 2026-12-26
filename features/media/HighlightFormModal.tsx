"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { COLLEGE_CODES, COLLEGE_IDENTITY } from "@/lib/colleges";
import { Modal, btn, field, label } from "@/components/dashboard/PageKit";
import { cn } from "@/lib/utils";
import type { MediaItem } from "./types";
import { removeUploads, uploadMedia } from "./upload";

// Stored in highlights.color as Tailwind classes, so they must appear here in full.
const COLORS = [
  { name: "Maroon", value: "from-[#A91D3A] to-[#741029]" },
  { name: "Red", value: "from-red-700 to-rose-500" },
  { name: "Purple", value: "from-purple-800 to-violet-600" },
  { name: "Gold", value: "from-yellow-700 to-amber-500" },
  { name: "Teal", value: "from-teal-700 to-emerald-500" },
  { name: "Orange", value: "from-red-600 to-orange-500" },
  { name: "Blue", value: "from-blue-800 to-cyan-600" },
];

/** Creates a story highlight, from scratch or from an existing photo post. */
export function HighlightFormModal({ media, onClose }: { media?: MediaItem; onClose: () => void }) {
  const utils = trpc.useUtils();
  const create = trpc.highlight.create.useMutation();
  const createFromMedia = trpc.highlight.createFromMedia.useMutation();
  const [name, setName] = useState(media?.title.slice(0, 30) ?? "");
  const [college, setCollege] = useState("");
  const [color, setColor] = useState(COLORS[0].value);
  const [emoji, setEmoji] = useState("");
  const [text, setText] = useState(media?.title ?? "");
  const [cover, setCover] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const shared = { label: name.trim(), color, college };
    let uploaded: { url: string; fileName: string } | null = null;
    try {
      if (media) {
        await createFromMedia.mutateAsync({ ...shared, mediaId: media.id, emoji: emoji.trim() || null, text: text.trim() });
      } else {
        if (cover) uploaded = await uploadMedia(cover, "highlights/");
        const imageUrl = uploaded?.url ?? null;
        await create.mutateAsync({ ...shared, coverUrl: imageUrl, slides: [{ emoji: emoji.trim() || null, text: text.trim() || null, imageUrl, order: 0 }] });
      }
      toast.success("Highlight added");
      void utils.highlight.invalidate();
      onClose();
    } catch (error) {
      if (uploaded) void removeUploads([uploaded.fileName]);
      toast.error(readableError(error));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => !saving && onClose()}
      title="New highlight"
      description={media ? `From "${media.title}"` : "Shown in the college's story at the top of the media page."}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={saving} className={btn.ghost}>Cancel</button>
          <button type="submit" form="highlight-form" disabled={saving} className={btn.primary}>{saving && <Loader2 className="size-4 animate-spin" />} Add highlight</button>
        </>
      }
    >
      <form id="highlight-form" onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className={label}>Name</span>
            <input required maxLength={30} value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className={label}>College</span>
            <select required value={college} onChange={(e) => setCollege(e.target.value)} className={field}>
              <option value="">Select a college</option>
              {COLLEGE_CODES.map((c) => <option key={c} value={c}>{c} {COLLEGE_IDENTITY[c].mascot}</option>)}
            </select>
          </label>
        </div>
        <div className="grid grid-cols-[5rem_1fr] gap-4">
          <label className="block space-y-1.5">
            <span className={label}>Emoji</span>
            <input maxLength={8} value={emoji} onChange={(e) => setEmoji(e.target.value)} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className={label}>Text</span>
            <input maxLength={150} value={text} onChange={(e) => setText(e.target.value)} className={field} />
          </label>
        </div>
        {!media && (
          <label className="block space-y-1.5">
            <span className={label}>Photo (optional)</span>
            <input type="file" accept="image/*" onChange={(e) => setCover(e.target.files?.[0] ?? null)} className="block w-full text-sm text-white/60 file:mr-3 file:h-10 file:cursor-pointer file:rounded-[3px] file:border file:border-solid file:border-white/15 file:bg-transparent file:px-4 file:font-bebas file:text-sm file:tracking-[0.12em] file:text-white" />
          </label>
        )}
        <fieldset>
          <legend className={cn(label, "mb-2")}>Background</legend>
          <div className="flex flex-wrap gap-2.5">
            {COLORS.map((c) => (
              <button key={c.value} type="button" aria-label={c.name} aria-pressed={color === c.value} onClick={() => setColor(c.value)} className={cn("size-8 rounded-full bg-gradient-to-br", c.value, color === c.value ? "ring-2 ring-white ring-offset-2 ring-offset-ia-card-elev" : "opacity-60 hover:opacity-100")} />
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
