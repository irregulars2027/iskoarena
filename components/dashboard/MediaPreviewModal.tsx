// Quick look at a headline; liking and downloading live on the media page.
"use client";

import Link from "next/link";
import { ArrowRight, ImageOff } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { RouterOutputs } from "@/lib/trpc";
import { LikeButton } from "@/features/media/LikeButton";
import { Modal, btn } from "./PageKit";
import { RemoteImage } from "./RemoteImage";

export type PreviewMediaItem = RouterOutputs["media"]["getAll"][number];

export function MediaPreviewModal({ item, onClose }: { item: PreviewMediaItem; onClose: () => void }) {
  const age = formatDistanceToNow(new Date(item.createdAt), { addSuffix: true });
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={item.title}
      description={[item.sport, age].filter(Boolean).join(" · ")}
      footer={
        <>
          <LikeButton item={item} className="mr-auto" />
          <Link href={`/dashboard/media?item=${item.id}`} className={btn.primary}>View in media <ArrowRight className="size-4" /></Link>
        </>
      }
    >
      {item.type === "video" ? (
        <video src={item.url} controls className="max-h-[55vh] w-full bg-black object-contain" />
      ) : (
        <RemoteImage
          src={item.images[0]?.url ?? item.url}
          alt={item.title}
          width={900}
          className="max-h-[55vh] w-full bg-black object-contain"
          fallback={<ImageOff className="mx-auto my-16 size-10 text-white/30" />}
        />
      )}
    </Modal>
  );
}
