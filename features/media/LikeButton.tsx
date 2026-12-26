"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { trpc, type RouterOutputs } from "@/lib/trpc";
import { readableError } from "@/lib/password";
import { cn } from "@/lib/utils";

type MediaItem = RouterOutputs["media"]["getAll"][number];

/** Like toggle. Writes to the shared media cache, so every view of an item agrees. */
export function LikeButton({ item, className }: { item: MediaItem; className?: string }) {
  const utils = trpc.useUtils();
  const { data } = trpc.media.getAll.useQuery();
  const { likeCount, userHasLiked } = data?.find((m) => m.id === item.id) ?? item;

  const setLike = (liked: boolean, count: number) =>
    utils.media.getAll.setData(undefined, (items) =>
      items?.map((m) => (m.id === item.id ? { ...m, userHasLiked: liked, likeCount: count } : m))
    );

  const toggle = trpc.media.toggleLike.useMutation({
    onMutate: async () => {
      await utils.media.getAll.cancel();
      setLike(!userHasLiked, likeCount + (userHasLiked ? -1 : 1));
      return { userHasLiked, likeCount };
    },
    onSuccess: (r) => {
      setLike(r.liked, r.count);
    },
    onError: (error, _input, before) => {
      if (before) setLike(before.userHasLiked, before.likeCount);
      toast.error(readableError(error));
    },
  });

  return (
    <button
      type="button"
      onClick={() => toggle.mutate({ mediaId: item.id })}
      disabled={toggle.isPending}
      aria-pressed={userHasLiked}
      aria-label={`Like ${item.title}, ${likeCount} ${likeCount === 1 ? "like" : "likes"}`}
      className={cn("inline-flex h-9 items-center gap-1.5 px-1 font-mono text-sm tabular-nums transition-colors", userHasLiked ? "text-ia-accent" : "text-white/70 hover:text-white", className)}
    >
      <Heart className={cn("size-[18px]", userHasLiked && "fill-current")} />
      {likeCount}
    </button>
  );
}
