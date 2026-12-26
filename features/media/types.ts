import type { RouterOutputs } from "@/lib/trpc";

export type MediaItem = RouterOutputs["media"]["getAll"][number];
export type Highlight = RouterOutputs["highlight"]["getAll"][number];

export const MEDIA_BUCKET = "media";

export const TAGS = {
  image: ["FINALS", "SEMI-FINALS", "QUARTERFINALS", "RECORD BROKEN", "OPENING", "CLOSING", "DAY 1", "DAY 2", "DAY 3"],
  video: ["HIGHLIGHTS", "COMPILATION", "BEST MOMENTS", "BEHIND THE SCENES", "CEREMONY"],
} as const;

/** Image URLs of a post; older rows only have the top-level url. */
export function imageUrls(item: MediaItem): string[] {
  if (item.images.length > 0) return item.images.map((i) => i.url);
  return item.type === "image" && item.url ? [item.url] : [];
}
