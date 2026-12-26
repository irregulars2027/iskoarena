// Dashboard headline card for one media upload.
"use client";

import { formatDistanceToNow } from "date-fns";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { panel } from "./PageKit";
import { RemoteImage } from "./RemoteImage";
import type { PreviewMediaItem } from "./MediaPreviewModal";

export function NewsCard({ item, onClick }: { item: PreviewMediaItem; onClick: () => void }) {
  const isVideo = item.type === "video";
  return (
    <button type="button" onClick={onClick} className={cn(panel, "group w-full overflow-hidden text-left transition-colors hover:border-white/25")}>
      <div className="relative h-36 overflow-hidden bg-black">
        {isVideo ? (
          <>
            <video src={`${item.url}#t=0.1`} preload="metadata" muted playsInline className="size-full object-cover" />
            <Play className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 fill-white text-white drop-shadow" />
          </>
        ) : (
          <RemoteImage
            src={item.images[0]?.url ?? item.url}
            alt=""
            width={420}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            fallback={<div className="size-full bg-gradient-to-br from-ia-maroon/60 to-black" />}
          />
        )}
        {item.sport && (
          <span className="absolute left-2 top-2 bg-ia-accent px-2 py-0.5 font-bebas text-xs tracking-[0.1em] text-white">{item.sport}</span>
        )}
      </div>
      <div className="p-3.5">
        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-white">{item.title}</p>
        <p className="mt-2 text-xs text-white/50">{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</p>
      </div>
    </button>
  );
}
