// Cookie-aware Supabase client for server-side tRPC handlers.
// Uses @supabase/ssr so that the auth session stored in cookies is
// readable inside API route context — the plain browser createClient()
// has no cookie handler and always returns null on the server.
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "@/types/supabase";

export async function createCookieSupabaseClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Read-only cookie context — proxy.ts has already refreshed the session.
          }
        },
      },
    }
  );
}
