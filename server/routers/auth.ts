import { router, publicProcedure, adminProcedure } from "../trpc";
import { supabaseAdmin, createAnonClient } from "@/lib/supabase/server";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { strongPassword } from "@/lib/password";

export const authRouter = router({
  // Reads ctx.user (resolved once per request in createTRPCContext) instead of
  // re-running auth.getUser() here — keeps the dashboard layout's session
  // query off the redundant-fetch hot path.
  getSession: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) return null;
    const { data: profile } = await ctx.supabase
      .from("profiles")
      .select("*")
      .eq("id", ctx.user.id)
      .maybeSingle();
    return { user: ctx.user, profile };
  }),

  // Public signup — role is always "user" (viewer tier).
  // Self-grant is closed: only an existing admin can promote via promoteToAdmin.
  signup: publicProcedure
    .input(
      z.object({
        full_name: z.string().trim().min(2).max(80),
        email: z.string().trim().toLowerCase().email(),
        password: strongPassword,
      }),
    )
    .mutation(async ({ input }) => {
      // auth.signUp (unlike admin.createUser) sends the confirmation email.
      const { data, error } = await createAnonClient().auth.signUp({
        email: input.email,
        password: input.password,
        options: { data: { full_name: input.full_name } },
      });

      if (error) {
        const alreadyRegistered = error.message.toLowerCase().includes("already");
        throw new TRPCError({
          code: alreadyRegistered ? "CONFLICT" : "BAD_REQUEST",
          message: alreadyRegistered ? "Email already registered." : error.message,
        });
      }

      const user = data.user;
      // With confirmation on, Supabase hides duplicates behind a user that has
      // no identities.
      if (!user || user.identities?.length === 0) {
        throw new TRPCError({ code: "CONFLICT", message: "Email already registered." });
      }

      // Repeat sign-ups for a still-unconfirmed address return the existing
      // user; only touch the profile of an account created by this request.
      const isNewUser = Date.now() - new Date(user.created_at).getTime() < 60_000;
      if (isNewUser) {
        // Upsert because the on_auth_user_created trigger may already have
        // inserted the row. RLS policies must check role = 'admin' positively.
        const { error: profileErr } = await supabaseAdmin.from("profiles").upsert({
          id: user.id,
          email: input.email,
          full_name: input.full_name,
          role: "user",
        }, { onConflict: "id" });

        if (profileErr) {
          console.error("Profile insert error:", profileErr.message);
          // Remove the orphan auth user so the email can be used again.
          await supabaseAdmin.auth.admin.deleteUser(user.id);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Could not create profile. Please try again.",
          });
        }
      }

      return { success: true, needsConfirmation: !data.session };
    }),

  // Admin-only — promotes an existing user to the 'admin' role.
  // Protected by adminProcedure: caller must already be an admin (two-role model:
  // 'admin' | 'user'). There is no super_admin or college_admin tier.
  promoteToAdmin: adminProcedure
    .input(
      z.object({
        userId: z.string().uuid(),
        role: z.enum(["admin"]),
      }),
    )
    .mutation(async ({ input }) => {
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ role: input.role })
        .eq("id", input.userId);
      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message,
        });
      }
      return { success: true };
    }),
});
