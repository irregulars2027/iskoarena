import { z } from "zod";
import { router, publicProcedure, adminProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Lenient UUID check: seeded rows don't all carry RFC 4122 version bits.
const uuid = z.string().regex(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, "Invalid id.");

const playerFields = z.object({
  name: z.string().trim().min(1, "Player name is required.").max(120),
  sport_id: uuid,
  position: z.string().trim().max(60).nullable(),
  jersey_number: z.number().int("Jersey number must be a whole number.").min(0).max(999).nullable(),
  photo_url: z.string().trim().url("Photo must be a valid URL.").nullable(),
});

function fail(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

// college_id is missing from the generated types; see the schema note below.
const playersTable = () => supabaseAdmin.from("players") as any;

export const playersRouter = router({
  // Explicit column list + sports join. Two consumer-side reasons:
  //   1. Avoids select("*") leaking any future columns we wouldn't want public.
  //   2. Surfaces the sport NAME (via the join) so client filters can compare
  //      against match.league without an extra round-trip. The schema only
  //      stores sport_id (UUID) — older code that referenced p.sport (text)
  //      had been silently failing since the FK migration; B9 fixes that.
  getAll: publicProcedure.query(async () => {
    // The Supabase client cast is local to the .from() call so the awaited
    // return shape stays typed for tRPC consumers (StatsPage et al). Stale
    // types/supabase.ts doesn't yet know about college_id; remove the cast
    // once the leaderboards teammate regenerates types.
    //
    // SCHEMA NOTE: teams ≡ colleges 1:1 here. players.college_id holds the
    // team UUID (teams.id == college's UUID). players.team_id is vestigial:
    // planned but unwired — all rows have it NULL.
    const result = await (supabaseAdmin.from("players") as any)
      .select(`
        id,
        team_id,
        college_id,
        name,
        jersey_number,
        position,
        photo_url,
        is_active,
        created_at,
        sport:sport_id (id, name)
      `);
    if (result.error) {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: result.error.message });
    }

    // Explicit return type — preserves IntelliSense for tRPC consumers despite
    // the any-cast above. Keep in sync with the select() string.
    type PlayerRow = {
      id: string;
      team_id: string | null;
      college_id: string | null;
      name: string;
      jersey_number: number | null;
      position: string | null;
      photo_url: string | null;
      is_active: boolean | null;
      created_at: string;
      sport: { id: string; name: string } | null;
    };
    return ((result.data ?? []) as PlayerRow[]);
  }),

  create: adminProcedure
    .input(playerFields.extend({ college_id: uuid }))
    .mutation(async ({ input }) => {
      const { error } = await playersTable().insert(input);
      if (error) fail(error.message);
      return { success: true };
    }),

  // One insert, so a CSV import either lands completely or not at all.
  createMany: adminProcedure
    .input(z.object({
      college_id: uuid,
      players: z.array(playerFields.omit({ photo_url: true })).min(1).max(500),
    }))
    .mutation(async ({ input }) => {
      const { error } = await playersTable().insert(
        input.players.map((p) => ({ ...p, college_id: input.college_id }))
      );
      if (error) fail(error.message);
      return { count: input.players.length };
    }),

  update: adminProcedure
    .input(playerFields.extend({ id: uuid }))
    .mutation(async ({ input: { id, ...fields } }) => {
      const { error } = await playersTable().update(fields).eq("id", id).select("id").single();
      if (error) fail(error.message);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: uuid }))
    .mutation(async ({ input }) => {
      const { error } = await playersTable().delete().eq("id", input.id);
      if (error) fail(error.message);
      return { success: true };
    }),
});
