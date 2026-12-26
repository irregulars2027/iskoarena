import Image from "next/image";
import { btn, label } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";

const COLUMNS = [
  { title: "Coverage", links: [["Matches", "#matches"], ["Standings", "#standings"], ["Sports", "#sports"]] },
  { title: "Community", links: [["News", "#news"], ["Spotlight", "#spotlight"], ["Rivalry", "#rivalry"]] },
  { title: "IskoArena", links: [["Colleges", "#colleges"], ["The team", "#team"], ["Sponsors", "#sponsors"]] },
];

export default function Footer({ available, onLoginClick }: { available: ReadonlySet<string>; onLoginClick: () => void }) {
  return (
    <footer className="border-t border-white/[0.07] bg-ia-bg-alt">
      <div className="px-4 py-20 text-center sm:px-10" style={{ background: "radial-gradient(ellipse 60% 100% at 50% 0%, #800000, #2A0407 60%, #080808)" }}>
        <h2 className="font-bebas text-[clamp(44px,6.5vw,84px)] italic leading-[0.92]">Ready for game day?</h2>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/75">Every match, every score, every Isko story in one place.</p>
        <button type="button" onClick={onLoginClick} className={cn(btn.primary, "mt-7 h-12 bg-white px-8 text-base text-ia-maroon hover:bg-white/85")}>Log in to IskoArena</button>
      </div>

      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-10 md:grid-cols-[1.6fr_2fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="" width={36} height={36} className="object-contain" />
            <span className="font-bebas text-2xl tracking-[0.05em]">Isko<span className="italic text-ia-accent">Arena</span></span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">The official home of UP Cebu Intramurals, built by Iskos, for Iskos.</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h3 className={`${label} mb-3 !text-ia-gold`}>{c.title}</h3>
              <ul>
                {c.links.filter(([, href]) => available.has(href.slice(1))).map(([name, href]) => (
                  <li key={href}><a href={href} className="block py-1.5 text-sm text-white/65 transition-colors hover:text-white">{name}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p className="border-t border-white/[0.07] px-4 py-6 text-center text-xs text-white/55">© 2026 IskoArena · UP Cebu Intramurals</p>
    </footer>
  );
}
