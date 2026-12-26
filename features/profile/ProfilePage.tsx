"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc, type RouterOutputs } from "@/lib/trpc";
import { supabase } from "@/lib/supabase/client";
import { PASSWORD_HINT, passwordProblem, readableError } from "@/lib/password";
import { SectionTitle } from "@/components/dashboard/DashboardPrimitives";
import { ErrorState, PageBody, PageHero, PageLoader, PageShell, btn, field, label, panel } from "@/components/dashboard/PageKit";
import { RemoteImage, initials } from "@/components/dashboard/RemoteImage";
import { cn } from "@/lib/utils";

type Profile = RouterOutputs["profile"]["getMyProfile"];
const AVATARS_BUCKET = "avatars";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={cn(panel, "p-5 sm:p-6")}>
      <SectionTitle>{title}</SectionTitle>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function SubmitButton({ pending, disabled, children }: { pending: boolean; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={pending || disabled} className={btn.primary}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

function AvatarUploader({ profile }: { profile: Profile }) {
  const utils = trpc.useUtils();
  const update = trpc.profile.updateProfile.useMutation();
  const [uploading, setUploading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Pick an image file.");
    if (file.size > 5 * 1024 * 1024) return void toast.error("Photo must be under 5 MB.");
    setUploading(true);
    try {
      // One fixed path per user, so a new photo replaces the old one.
      const path = `${profile.id}/avatar`;
      const bucket = supabase.storage.from(AVATARS_BUCKET);
      const { error } = await bucket.upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw error;
      await update.mutateAsync({ avatar_url: `${bucket.getPublicUrl(path).data.publicUrl}?t=${Date.now()}` });
      void utils.profile.invalidate();
      void utils.auth.getSession.invalidate(); // the top bar shows the photo too
      toast.success("Photo updated");
    } catch (error) {
      toast.error(readableError(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-5">
      <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ia-gold/50 bg-black">
        <RemoteImage src={profile.avatar_url} alt="" width={96} className="size-full object-cover" fallback={<span className="font-bebas text-4xl italic text-white/70">{initials(profile.full_name ?? "") || "?"}</span>} />
        {uploading && <div className="absolute inset-0 flex items-center justify-center bg-black/70"><Loader2 className="size-5 animate-spin" /></div>}
      </div>
      <div>
        <button type="button" disabled={uploading} onClick={() => input.current?.click()} className={btn.ghost}><Camera className="size-4" /> Change photo</button>
        <p className="mt-2 text-xs text-white/50">JPG, PNG or WebP, up to 5 MB</p>
      </div>
      <input ref={input} type="file" accept="image/*" aria-label="Profile photo" className="hidden" onChange={handleFile} />
    </div>
  );
}

function DetailsForm({ profile }: { profile: Profile }) {
  const utils = trpc.useUtils();
  const [name, setName] = useState(profile.full_name ?? "");
  const [handle, setHandle] = useState(profile.college_affiliation ?? "");
  const update = trpc.profile.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated");
      void utils.profile.invalidate();
      void utils.auth.getSession.invalidate();
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });
  const unchanged = name.trim() === (profile.full_name ?? "") && handle.trim() === (profile.college_affiliation ?? "");

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); update.mutate({ full_name: name.trim(), college_affiliation: handle.trim() || null }); }}
      className="mt-6 space-y-4"
    >
      <label className="block space-y-1.5">
        <span className={label}>Display name</span>
        <input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </label>
      <label className="block space-y-1.5">
        <span className={label}>Handle</span>
        <input maxLength={30} value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="Letters, numbers, spaces, _ - ." className={field} />
      </label>
      <SubmitButton pending={update.isPending} disabled={unchanged}>Save profile</SubmitButton>
    </form>
  );
}

function EmailForm({ current }: { current: string }) {
  const [email, setEmail] = useState(current);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // The signed-in client makes Supabase send the confirmation email.
    const { error } = await supabase.auth.updateUser({ email: email.trim() });
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Confirmation link sent. Check your new inbox.");
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-1.5">
        <span className={label}>Email address</span>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        <span className="block text-xs text-white/50">Your email changes once you open the link we send to the new address.</span>
      </label>
      <SubmitButton pending={saving} disabled={email.trim() === current}>Change email</SubmitButton>
    </form>
  );
}

function PasswordForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const change = trpc.profile.changePassword.useMutation({
    onSuccess: async () => {
      toast.success("Password changed. Log in with the new one.");
      await new Promise((resolve) => setTimeout(resolve, 1800)); // time to read the message
      await supabase.auth.signOut();
      router.replace("/");
      queryClient.clear();
    },
    onError: (error) => {
      toast.error(readableError(error));
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = passwordProblem(next) ?? (next !== confirm ? "Passwords don't match." : null);
    if (problem) return void toast.error(problem);
    change.mutate({ currentPassword: current, password: next });
  };

  const fields = [
    { name: "Current password", value: current, set: setCurrent, autoComplete: "current-password" },
    { name: "New password", value: next, set: setNext, autoComplete: "new-password", hint: PASSWORD_HINT },
    { name: "Confirm new password", value: confirm, set: setConfirm, autoComplete: "new-password" },
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      {fields.map((f) => (
        <label key={f.name} className="block space-y-1.5">
          <span className={label}>{f.name}</span>
          <input type={visible ? "text" : "password"} required autoComplete={f.autoComplete} value={f.value} onChange={(e) => f.set(e.target.value)} className={field} />
          {f.hint && <span className="block text-xs text-white/50">{f.hint}</span>}
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pending={change.isPending || change.isSuccess}>Update password</SubmitButton>
        <button type="button" onClick={() => setVisible(!visible)} className={btn.ghost}>
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {visible ? "Hide" : "Show"}
        </button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { data: profile, isLoading, refetch } = trpc.profile.getMyProfile.useQuery();

  // /auth/confirm sends people back here after an email change.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("emailChanged") !== "1") return;
    toast.success("Email address updated");
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (isLoading) return <PageLoader text="Loading profile" />;
  if (!profile) return <div className="mx-auto max-w-xl px-4 py-24"><ErrorState title="Couldn't load your profile" onRetry={() => refetch()} /></div>;

  const [last, ...first] = (profile.full_name || "My profile").trim().split(/\s+/).reverse();

  return (
    <PageShell>
      <PageHero
        eyebrow={profile.role === "admin" ? "Your account · Admin" : "Your account"}
        title={first.reverse().join(" ")}
        accent={last}
        description={profile.email}
        photo="/iskolarobaseball.jpg"
      />
      <PageBody className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Profile">
          <AvatarUploader profile={profile} />
          <DetailsForm profile={profile} />
        </Card>
        <div className="space-y-5">
          <Card title="Email"><EmailForm key={profile.email} current={profile.email ?? ""} /></Card>
          <Card title="Password"><PasswordForm /></Card>
        </div>
      </PageBody>
    </PageShell>
  );
}
