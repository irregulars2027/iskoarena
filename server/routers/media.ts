import { router, publicProcedure, adminProcedure, protectedProcedure } from "../trpc";
import { z } from "zod";
import { supabaseAdmin as supabase } from "@/lib/supabase/server";
import { TRPCError } from "@trpc/server";

const MAX_FILES = 20;

// What an admin can set on a post, both when creating and when editing it.
const editableFields = {
  title:   z.string().trim().min(1, "Title is required.").max(150),
  caption: z.string().trim().max(5000).nullable().optional(),
  sportId: z.string().nullable().optional(),
  tag:     z.string().nullable().optional(),
};

export const mediaRouter = router({
  getAll: publicProcedure.query(async ({ ctx }) => {
    const { data, error } = await supabase
      .from("media")
      .select(`
        id, title, type, url, file_name, images, caption, tag, size, created_at,
        sport:sport_id ( id, name ),
        match:match_id ( id )
      `)
      .order("created_at", { ascending: false });

    if (error)
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });

    const items = data ?? [];
    const mediaIds = items.map((m: any) => m.id);

    // One query for all like rows — group client-side into count + set
    const { data: likeRows, error: likesErr } = mediaIds.length
      ? await supabase.from("media_likes").select("media_id, user_id").in("media_id", mediaIds)
      : { data: [], error: null };
    if (likesErr) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `media_likes: ${likesErr.message}` });

    const likeCountMap = new Map<string, number>();
    const likersByMedia = new Map<string, Set<string>>();
    for (const row of likeRows ?? []) {
      likeCountMap.set(row.media_id, (likeCountMap.get(row.media_id) ?? 0) + 1);
      if (!likersByMedia.has(row.media_id)) likersByMedia.set(row.media_id, new Set());
      likersByMedia.get(row.media_id)!.add(row.user_id);
    }

    // ctx.user is resolved once per request in createTRPCContext via the shared
    // cookie client — reliable for both authenticated and anonymous requests.
    const currentUserId = ctx.user?.id ?? null;

    return items.map((item: any) => ({
      id:           item.id,
      title:        item.title,
      type:         item.type as "image" | "video",
      url:          item.url,
      fileName:     item.file_name,
      images:       (item.images as any[] ?? []).map((img: any) => ({ url: img.url, fileName: img.fileName ?? img.file_name ?? "" })),
      caption:      item.caption     ?? null,
      tag:          item.tag         ?? null,
      size:         item.size        ?? null,
      sport:        item.sport?.name ?? null,
      sportId:      item.sport?.id   ?? null,
      matchId:      item.match?.id   ?? null,
      createdAt:    item.created_at,
      likeCount:    likeCountMap.get(item.id) ?? 0,
      userHasLiked: currentUserId ? (likersByMedia.get(item.id)?.has(currentUserId) ?? false) : false,
    }));
  }),

  // Uses supabaseAdmin (service role) so no RLS policy is needed on media_likes.
  // ctx.user is guaranteed non-null by protectedProcedure.
  toggleLike: protectedProcedure
    .input(z.object({ mediaId: z.guid() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      const { data: existing } = await supabase
        .from("media_likes")
        .select("id")
        .eq("media_id", input.mediaId)
        .eq("user_id", userId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from("media_likes")
          .delete()
          .eq("media_id", input.mediaId)
          .eq("user_id", userId);
        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      } else {
        const { error } = await supabase
          .from("media_likes")
          .insert({ media_id: input.mediaId, user_id: userId });
        if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      }

      const { count } = await supabase
        .from("media_likes")
        .select("id", { count: "exact", head: true })
        .eq("media_id", input.mediaId);

      return { liked: !existing, count: count ?? 0 };
    }),

  create: adminProcedure
    .input(z.object({
      type:    z.enum(["image", "video"]),
      files:   z.array(z.object({ url: z.string().url(), fileName: z.string().min(1) })).min(1).max(MAX_FILES),
      size:    z.string().nullable().optional(),
      ...editableFields,
    }))
    .mutation(async ({ input }) => {
      const [cover] = input.files;
      const { error } = await supabase.from("media").insert({
        title:     input.title,
        type:      input.type,
        url:       cover.url,
        file_name: cover.fileName,
        images:    input.type === "image" ? input.files : [],
        caption:   input.caption || null,
        sport_id:  input.sportId || null,
        tag:       input.tag || null,
        size:      input.size ?? null,
      });
      if (error) throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
      return { success: true };
    }),

  update: adminProcedure
    .input(z.object({ id: z.guid(), ...editableFields }))
    .mutation(async ({ input }) => {
      const { error } = await supabase
        .from("media")
        .update({
          title:    input.title,
          caption:  input.caption || null,
          sport_id: input.sportId || null,
          tag:      input.tag || null,
        })
        .eq("id", input.id)
        .select("id")
        .single();
      if (error) throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
      return { success: true };
    }),

  // Removes the row first: a leftover file is harmless, a post whose files are
  // gone is not.
  delete: adminProcedure
    .input(z.object({ id: z.guid() }))
    .mutation(async ({ input }) => {
      const { data, error } = await supabase
        .from("media")
        .delete()
        .eq("id", input.id)
        .select("file_name, images")
        .single();
      if (error) throw new TRPCError({ code: "BAD_REQUEST", message: error.message });

      const files = new Set([data.file_name, ...(data.images ?? []).map((img) => img.fileName)].filter(Boolean));
      const { error: storageError } = await supabase.storage.from("media").remove([...files]);
      if (storageError) console.warn("Storage delete warning:", storageError.message);
      return { success: true };
    }),
});
