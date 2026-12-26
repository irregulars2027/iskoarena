"use client";

// Shared building blocks for every dashboard page, so headers, toolbars,
// buttons, fields, modals and empty/loading/error states look and behave the
// same everywhere. Colours come only from the ia-* tokens in tailwind.config.ts.

import { useEffect, useRef, type ComponentType, type ReactNode } from "react";
import Image from "next/image";
import { AlertTriangle, ArrowLeft, ChevronDown, Loader2, Search, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Eyebrow } from "./DashboardPrimitives";
import { btn, field, label, panel } from "./styles";

export { btn, field, label, panel };

// ── PageHero ────────────────────────────────────────────────────────────────
// Same header on every page: photo, eyebrow, title with an accent word, copy,
// and an optional action slot. The photo drifts slightly on scroll.
export function PageHero({
  eyebrow,
  title,
  accent,
  description,
  photo,
  photoPosition = "center 30%",
  accentColor,
  actions,
  aside,
  onBack,
  backLabel = "Back",
}: {
  eyebrow: ReactNode;
  title: string;
  accent?: string;
  description?: ReactNode;
  photo?: string | null;
  photoPosition?: string;
  /** Overrides the accent (used for a college's own colour). */
  accentColor?: string;
  actions?: ReactNode;
  aside?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
}) {
  const photoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = Math.min(window.scrollY, 600) * 0.25;
      if (photoRef.current) photoRef.current.style.transform = `translate3d(0, ${offset}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className="relative isolate overflow-hidden border-b border-white/[0.07] bg-black">
      {photo && (
        <div ref={photoRef} className="absolute inset-0 -z-10 will-change-transform" aria-hidden="true">
          <Image
            src={photo}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: photoPosition, filter: "saturate(0.85) contrast(1.1)" }}
          />
        </div>
      )}
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.45) 100%), linear-gradient(180deg, rgba(0,0,0,0.2) 0%, #060606 100%)",
        }}
      />
      <div
        className="absolute left-0 top-0 h-full w-1.5"
        aria-hidden="true"
        style={{ background: `linear-gradient(180deg, ${accentColor ?? "#A91D3A"}, transparent)` }}
      />

      <div className="mx-auto flex min-h-[260px] w-full max-w-[1400px] flex-col justify-end gap-6 px-4 pb-8 pt-8 sm:min-h-[300px] sm:px-10 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          {onBack && (
            <button type="button" onClick={onBack} className={cn(btn.ghost, "mb-6 h-9 bg-black/40 px-3 text-xs")}>
              <ArrowLeft className="size-3.5" /> {backLabel}
            </button>
          )}
          <Eyebrow color="gold" mono className="text-[11px]">{eyebrow}</Eyebrow>
          <h1 className="mt-3 break-words font-bebas text-[52px] italic leading-[0.9] tracking-[0.01em] text-white sm:text-[72px] lg:text-[84px]">
            {title}
            {accent && (
              <>
                {" "}
                <span className="text-ia-accent" style={accentColor ? { color: accentColor } : undefined}>
                  {accent}
                </span>
              </>
            )}
          </h1>
          {description && (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">{description}</p>
          )}
        </div>
        {aside}
        {actions && <div className="flex shrink-0 flex-wrap gap-2.5">{actions}</div>}
      </div>
    </header>
  );
}

// ── Layout ──────────────────────────────────────────────────────────────────
export function PageShell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-ia-bg text-white">{children}</div>;
}

export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1400px] px-4 pb-14 pt-6 sm:px-10", className)}>
      {children}
    </div>
  );
}

/** Filter bar that sticks just below the 64px top bar. */
export function Toolbar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="z-30 border-b border-white/[0.07] bg-ia-bg-alt/95 backdrop-blur md:sticky md:top-16">
      <div className={cn("mx-auto flex w-full max-w-[1400px] flex-wrap items-center gap-2.5 px-4 py-3 sm:px-10", className)}>
        {children}
      </div>
    </div>
  );
}

// ── Controls ────────────────────────────────────────────────────────────────
export function FilterChip({
  active,
  onClick,
  children,
  color,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  color?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 rounded-[3px] border px-3 font-bebas text-[13px] tracking-[0.1em] transition-colors",
        active
          ? "border-ia-accent bg-ia-accent text-white"
          : "border-white/10 bg-transparent text-white/60 hover:border-white/25 hover:text-white"
      )}
    >
      {color && <span className="size-2 rounded-full" style={{ background: color }} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function FilterSelect({
  label: name,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly (string | { value: string; label: string })[];
  className?: string;
}) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <select
        aria-label={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(field, "h-9 cursor-pointer appearance-none truncate pr-8 text-[13px]")}
      >
        {options.map((option) => {
          const o = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={o.value} value={o.value} className="bg-ia-card-elev text-white">
              {o.label}
            </option>
          );
        })}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ia-gold" />
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={cn("relative w-full sm:w-72", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-white/45" />
      <input
        type="text"
        role="searchbox"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(field, "h-9 pl-9 pr-9 text-[13px]")}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center text-white/45 hover:text-white"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function StatTile({ label: name, value, sub, color }: { label: string; value: ReactNode; sub?: ReactNode; color?: string }) {
  return (
    <div className={cn(panel, "px-4 py-4 sm:px-5")}>
      <div className="font-bebas text-4xl italic leading-none text-white" style={color ? { color } : undefined}>
        {value}
      </div>
      <div className={cn(label, "mt-2")}>{name}</div>
      {sub && <div className="mt-1.5 text-xs leading-snug text-white/50">{sub}</div>}
    </div>
  );
}

// ── States ──────────────────────────────────────────────────────────────────
export function PageLoader({ text = "Loading" }: { text?: string }) {
  return (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-ia-bg">
      <Loader2 className="size-8 animate-spin text-ia-accent" />
      <span className={label}>{text}</span>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={cn(panel, "flex flex-col items-center px-6 py-14 text-center")}>
      <Icon className="size-9 text-ia-gold/60" />
      <p className="mt-3 font-bebas text-2xl italic tracking-[0.04em] text-white">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-white/55">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = "Couldn't load this", description, onRetry }: { title?: string; description?: string; onRetry?: () => void }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title={title}
      description={description ?? "Check your connection and try again."}
      action={onRetry && <button type="button" onClick={onRetry} className={btn.ghost}>Try again</button>}
    />
  );
}

// ── Modal ───────────────────────────────────────────────────────────────────
// Radix dialog underneath: focus trap, Escape and backdrop close come for free.
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const width = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-3xl", xl: "max-w-5xl" }[size];
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className={cn(
          "flex max-h-[90dvh] w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden rounded-[3px] border-white/10 bg-ia-card-elev p-0 text-white sm:rounded-[3px]",
          width
        )}
        {...(!description && { "aria-describedby": undefined })}
      >
        <div className="border-b border-white/[0.07] border-t-2 border-t-ia-accent px-5 py-4 pr-12">
          <DialogTitle className="font-bebas text-2xl font-normal italic leading-none tracking-[0.04em] text-white">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="mt-1.5 text-[13px] text-white/55">{description}</DialogDescription>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2.5 border-t border-white/[0.07] bg-black/30 px-5 py-3.5">
            {footer}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Yes/no dialog for destructive actions. */
export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
  pending = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  pending?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={pending} className={btn.ghost}>Cancel</button>
          <button type="button" onClick={onConfirm} disabled={pending} className={btn.primary}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-white/70">{description}</p>
    </Modal>
  );
}
