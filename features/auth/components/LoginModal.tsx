"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { supabase } from "@/lib/supabase/client";
import { Modal } from "@/components/dashboard/PageKit";
import { btn, field, label } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";

export default function LoginModal({ onClose, onSignup }: { onClose: () => void; onSignup: () => void }) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setError(error.message);
      setPending(false);
      return;
    }
    await utils.invalidate(); // drop anything cached while signed out
    router.push("/dashboard");
  };

  return (
    <Modal open onClose={onClose} size="sm" title="Log in" description="Follow your college, or manage the games if you're an admin.">
      <form onSubmit={submit} className="space-y-4">
        {error && <p role="alert" className="rounded-[3px] border border-ia-accent/60 bg-ia-accent/15 px-3 py-2.5 text-sm">{error}</p>}
        <label className="block space-y-1.5">
          <span className={label}>Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </label>
        <label className="block space-y-1.5">
          <span className={label}>Password</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        </label>
        <button type="submit" disabled={pending} className={cn(btn.primary, "h-11 w-full text-base")}>{pending && <Loader2 className="size-4 animate-spin" />} Log in</button>
        <p className="text-center text-sm text-white/65">No account? <button type="button" onClick={onSignup} className="font-semibold text-ia-gold hover:underline">Sign up</button></p>
      </form>
    </Modal>
  );
}
