"use client";

// Landing page for the links in Supabase's sign-up and email-change emails:
//   /auth/confirm?token_hash=<hash>&type=signup|email|email_change

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import { ErrorState, PageLoader, btn } from "@/components/dashboard/PageKit";

function ConfirmHandler() {
  const router = useRouter();
  const params = useSearchParams();
  const handled = useRef(false); // the token works once; Strict Mode runs effects twice
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    void (async () => {
      const tokenHash = params.get("token_hash");
      const type = params.get("type") as EmailOtpType | null;
      if (!tokenHash || !type) return setFailed(true);

      const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (error || !data.user) return setFailed(true);
      if (type !== "email_change") return router.replace("/dashboard");

      // Supabase only updates its own user record; keep our profile in step.
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ email: data.user.email, updated_at: new Date().toISOString() })
        .eq("id", data.user.id);
      if (profileError) console.error("Profile email update failed:", profileError.message);
      router.replace("/dashboard/profile?emailChanged=1");
    })();
  }, [params, router]);

  if (!failed) return <PageLoader text="Confirming your email" />;
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <ErrorState title="This link didn't work" description="It may have expired or been used already. If your email is confirmed, just log in." />
      <Link href="/" className={`${btn.primary} mt-4 w-full`}>Back to IskoArena</Link>
    </div>
  );
}

export default function AuthConfirmPage() {
  return (
    <main className="min-h-screen bg-ia-bg text-white">
      <Suspense fallback={<PageLoader text="Confirming your email" />}>
        <ConfirmHandler />
      </Suspense>
    </main>
  );
}
