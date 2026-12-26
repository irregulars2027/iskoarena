"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Trash2, X } from "lucide-react";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { Content } from "@radix-ui/react-dialog";
import { btn } from "@/components/dashboard/PageKit";
import { RemoteImage } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";
import type { Highlight } from "./types";

const SLIDE_MS = 4000;

/** Full-screen story player for one college's highlights. */
export function HighlightViewer({ highlights, onClose, onDelete }: {
  highlights: Highlight[];
  onClose: () => void;
  onDelete?: (highlight: Highlight) => void;
}) {
  const slides = highlights.flatMap((highlight) =>
    highlight.slides.map((slide, i) => ({ highlight, slide, position: i + 1 }))
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const next = useCallback(() => {
    if (index < count - 1) setIndex(index + 1);
    else onClose();
  }, [index, count, onClose]);
  const previous = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [next, paused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, previous]);

  const current = slides[index];
  if (!current) return null;
  const { highlight, slide, position } = current;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogPortal>
        <DialogOverlay className="bg-black/95" />
        <Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 aspect-[9/16] h-[min(88dvh,calc((100vw-2rem)*16/9),700px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[3px] border border-white/10 text-white outline-none">
          <div className={cn("absolute inset-0 bg-gradient-to-br", highlight.color)} />
          <RemoteImage key={slide.id} src={slide.imageUrl ?? highlight.coverUrl} alt="" width={480} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/10 to-black/80" />

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-12 text-center">
            {slide.emoji && <span className="text-7xl">{slide.emoji}</span>}
            {slide.text && <p className="font-bebas text-3xl italic leading-tight">{slide.text}</p>}
          </div>

          <button type="button" onClick={previous} disabled={index === 0} aria-label="Previous slide" className="absolute inset-y-0 left-0 flex w-1/3 items-center justify-start pl-2 text-white/60 hover:text-white disabled:opacity-0"><ChevronLeft className="size-7" /></button>
          <button type="button" onClick={next} aria-label="Next slide" className="absolute inset-y-0 right-0 flex w-1/3 items-center justify-end pr-2 text-white/60 hover:text-white"><ChevronRight className="size-7" /></button>

          <div className="absolute inset-x-3 top-3 space-y-3">
            <div className="flex gap-1" aria-hidden="true">
              {slides.map((s, i) => (
                <span key={s.slide.id} className={cn("h-0.5 flex-1 transition-colors", i <= index ? "bg-ia-gold" : "bg-white/25")} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate font-bebas text-xl font-normal leading-none tracking-[0.04em]">{highlight.label}</DialogTitle>
                <p className="mt-1 text-xs text-white/70">{highlight.college} · {position} of {highlight.slides.length}</p>
              </div>
              <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play" : "Pause"} className={cn(btn.icon, "size-8")}>
                {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
              </button>
              {onDelete && (
                <button type="button" onClick={() => onDelete(highlight)} aria-label={`Delete highlight ${highlight.label}`} className={cn(btn.icon, "size-8")}><Trash2 className="size-3.5" /></button>
              )}
              <button type="button" onClick={onClose} aria-label="Close" className={cn(btn.icon, "size-8")}><X className="size-3.5" /></button>
            </div>
          </div>
        </Content>
      </DialogPortal>
    </Dialog>
  );
}
