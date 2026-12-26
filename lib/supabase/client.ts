import { createBrowserClient } from "@supabase/ssr";
import { Database } from "@/types/supabase";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase environment variables are missing or invalid. Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.");
}

// Keeps the session in cookies using the same encoding and chunking as the
// server clients (proxy.ts and server-client.ts), so a token refreshed on
// either side stays readable on the other.
export const supabase = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
