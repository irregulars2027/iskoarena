import Image from "next/image";
import { btn } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";

export default function Hero({ onLoginClick }: { onLoginClick: () => void }) {
  return (
    <section id="top" className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-28 text-center">
      <Image src="/sport/basketball/IMG_7168.JPG" alt="" fill priority sizes="100vw" className="object-cover brightness-[0.45] contrast-[1.05] saturate-[0.6]" />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 40%, rgba(128,0,0,0.35), transparent 70%), linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0.35) 50%, #060606)" }} />

      <div className="relative flex flex-col items-center">
        <Image src="/logo.png" alt="" width={96} height={96} priority className="mb-6 object-contain" />
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.3em] text-ia-gold">UP Cebu IskoLaro 2026</p>
        <h1 className="font-bebas text-[clamp(76px,17vw,240px)] leading-[0.85] tracking-[0.01em] text-white">
          Isko<span className="italic text-ia-accent">Arena</span>
        </h1>
        <p className="mt-6 max-w-xl text-[clamp(15px,1.4vw,18px)] leading-relaxed text-white/75">
          The official home of UP Cebu Intramurals. Live scores, standings and full coverage of every sport.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onLoginClick} className={cn(btn.primary, "h-12 px-7 text-base")}>Enter the arena</button>
          <a href="#standings" className={cn(btn.ghost, "h-12 bg-black/40 px-7 text-base")}>View standings</a>
        </div>
      </div>
    </section>
  );
}
