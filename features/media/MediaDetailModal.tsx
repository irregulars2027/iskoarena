"use client";

import { useState } from "react";
import { BookMarked, ChevronLeft, ChevronRight, ImageOff, Pencil, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Modal, btn } from "@/components/dashboard/PageKit";
import { RemoteImage } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";
import { Comments } from "./Comments";
import { LikeButton } from "./LikeButton";
import { imageUrls, type MediaItem } from "./types";

export type MediaActions = { onEdit: () => void; onDelete: () => void; onHighlight?: () => void };

export function AdminActions({ item, actions, className }: { item: MediaItem; actions: MediaActions; className?: string }) {
  const buttons = [
    { icon: BookMarked, name: `Add ${item.title} to highlights`, run: actions.onHighlight },
    { icon: Pencil, name: `Edit ${item.title}`, run: actions.onEdit },
    { icon: Trash2, name: `Delete ${item.title}`, run: actions.onDelete },
  ];
  return (
    <div className={cn("flex gap-1.5", className)}>
      {buttons.map(({ icon: Icon, name, run }) => run && (
        <button key={name} type="button" onClick={run} aria-label={name} title={name} className={cn(btn.icon, "size-8")}><Icon className="size-3.5" /></button>
      ))}
    </div>
  );
}

export function MediaDetailModal({ item, onClose, actions }: { item: MediaItem; onClose: () => void; actions?: MediaActions }) {
  const [index, setIndex] = useState(0);
  const images = imageUrls(item);
  const age = formatDistanceToNow(new Date(item.createdAt), { addSuffix: true });

  return (
    <Modal open onClose={onClose} size="xl" title={item.title} description={[item.sport, item.tag, age].filter(Boolean).join(" · ")}>
      <div className="grid gap-5 md:grid-cols-[1.35fr_1fr]">
        <div className="relative flex min-h-48 items-center justify-center bg-black">
          {item.type === "video" ? (
            <video src={item.url} controls autoPlay playsInline className="max-h-[65vh] w-full object-contain" />
          ) : (
            <RemoteImage
              key={images[index]}
              src={images[index]}
              alt={images.length > 1 ? `${item.title}, photo ${index + 1} of ${images.length}` : item.title}
              width={900}
              className="max-h-[65vh] w-full object-contain"
              fallback={<ImageOff className="my-20 size-10 text-white/30" />}
            />
          )}
          {images.length > 1 && (
            <>
              <button type="button" onClick={() => setIndex(index - 1)} disabled={index === 0} aria-label="Previous photo" className={cn(btn.icon, "absolute left-2 top-1/2 -translate-y-1/2")}><ChevronLeft className="size-4" /></button>
              <button type="button" onClick={() => setIndex(index + 1)} disabled={index === images.length - 1} aria-label="Next photo" className={cn(btn.icon, "absolute right-2 top-1/2 -translate-y-1/2")}><ChevronRight className="size-4" /></button>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-[3px] bg-black/75 px-2 py-0.5 font-mono text-xs">{index + 1}/{images.length}</span>
            </>
          )}
        </div>
        <div className="flex min-h-0 min-w-0 flex-col gap-3">
          <div className="flex items-center justify-between">
            <LikeButton item={item} />
            {actions && <AdminActions item={item} actions={actions} />}
          </div>
          {item.caption && <p className="max-h-52 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-white/80">{item.caption}</p>}
          <Comments key={item.id} mediaId={item.id} />
        </div>
      </div>
    </Modal>
  );
}
