"use client";

import { trpc } from "@/lib/trpc";
import { formatMatchDate } from "@/lib/format-match-date";
import { RemoteImage } from "@/components/dashboard/RemoteImage";
import { panel } from "@/components/dashboard/styles";
import { imageUrls } from "@/features/media/types";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "./Section";

/** The five latest photo posts. Hidden until there is one. */
export default function NewsSection() {
  const { data } = trpc.media.getAll.useQuery();
  const posts = (data ?? []).filter((m) => m.type === "image" && imageUrls(m).length > 0).slice(0, 5);
  if (posts.length === 0) return null;

  const lead = posts.length >= 3; // first post spans two rows once there's enough to fill beside it

  return (
    <Section id="news" alt>
      <SectionHeading eyebrow="Latest media" title="From the" accent="Arena" description="Fresh photos from game day. Log in for full galleries, reels and comments." />
      <div className={cn("grid gap-4 sm:grid-cols-2", lead && "lg:grid-cols-4 lg:grid-rows-2")}>
        {posts.map((post, i) => (
          <article key={post.id} className={cn(panel, "relative aspect-[4/3] overflow-hidden", lead && i === 0 && "sm:col-span-2 lg:row-span-2 lg:aspect-auto")}>
            <RemoteImage src={imageUrls(post)[0]} alt="" width={i === 0 ? 900 : 480} className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
            {(post.tag || post.sport) && <span className="absolute left-3 top-3 bg-ia-accent px-2 py-0.5 font-bebas text-xs tracking-[0.08em]">{post.tag || post.sport}</span>}
            <div className="absolute inset-x-4 bottom-4">
              <h3 className={cn("line-clamp-2 font-bebas italic leading-[1.05]", lead && i === 0 ? "text-3xl sm:text-4xl" : "text-xl")}>{post.title}</h3>
              <p className="mt-1 text-xs text-white/70">{formatMatchDate(post.createdAt)}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
