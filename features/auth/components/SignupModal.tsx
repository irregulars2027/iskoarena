"use client";

// Sign-up always creates a viewer; admins are promoted afterwards (auth.promoteToAdmin).

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PASSWORD_HINT, passwordProblem, readableError } from "@/lib/password";
import { Modal } from "@/components/dashboard/PageKit";
import { btn, field, label } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";

export default function SignupModal({ onClose, onLogin }: { onClose: () => void; onLogin: () => void }) {
  const signup = trpc.auth.signup.useMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const error = problem ?? (signup.error && readableError(signup.error));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const issue = passwordProblem(password);
    setProblem(issue);
    if (!issue) signup.mutate({ full_name: name, email, password });
  };

  if (signup.data) {
    return (
      <Modal
        open
        onClose={onClose}
        size="sm"
        title={signup.data.needsConfirmation ? "Check your email" : "Account created"}
        description={signup.data.needsConfirmation ? `We sent a confirmation link to ${email}. Open it, then log in.` : "You can log in now."}
      >
        <button type="button" onClick={onLogin} className={cn(btn.primary, "h-11 w-full text-base")}>Go to log in</button>
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} size="sm" title="Create account" description="Like posts, comment and follow every match.">
      <form onSubmit={submit} className="space-y-4">
        {error && <p role="alert" className="rounded-[3px] border border-ia-accent/60 bg-ia-accent/15 px-3 py-2.5 text-sm">{error}</p>}
        <label className="block space-y-1.5">
          <span className={label}>Full name</span>
          <input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
        </label>
        <label className="block space-y-1.5">
          <span className={label}>Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </label>
        <label className="block space-y-1.5">
          <span className={label}>Password</span>
          <input type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          <span className="block text-xs text-white/55">{PASSWORD_HINT}</span>
        </label>
        <button type="submit" disabled={signup.isPending} className={cn(btn.primary, "h-11 w-full text-base")}>{signup.isPending && <Loader2 className="size-4 animate-spin" />} Create account</button>
        <p className="text-center text-sm text-white/65">Already registered? <button type="button" onClick={onLogin} className="font-semibold text-ia-gold hover:underline">Log in</button></p>
      </form>
    </Modal>
  );
}
