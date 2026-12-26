import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TITLE = "font-bebas italic leading-[0.92] tracking-[0.01em] text-white text-[clamp(44px,6.5vw,84px)]";

/** Heading used by every landing section; the same type treatment as the dashboard's PageHero. */
export function SectionHeading({ eyebrow, title, accent, description, action, centered, className }: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: ReactNode;
  action?: ReactNode;
  centered?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-12", centered && "justify-center text-center", className)}>
      <div className="min-w-0">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-ia-gold">{eyebrow}</p>
        <h2 className={TITLE}>
          {title} {accent && <span className="text-ia-accent">{accent}</span>}
        </h2>
        {description && <p className={cn("mt-4 max-w-xl text-[15px] leading-relaxed text-white/65", centered && "mx-auto")}>{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Full-width landing section; `alt` gives it the raised background. */
export function Section({ id, alt, className, children }: { id: string; alt?: boolean; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("relative scroll-mt-16 overflow-hidden px-4 py-20 sm:px-10 sm:py-24", alt && "border-y border-white/[0.07] bg-ia-bg-alt")}>
      <div className={cn("relative mx-auto max-w-[1280px]", className)}>{children}</div>
    </section>
  );
}
