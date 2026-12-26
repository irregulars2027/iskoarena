"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { btn } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";

const LINKS = [
  { name: "Colleges", href: "#colleges" },
  { name: "Matches", href: "#matches" },
  { name: "Standings", href: "#standings" },
  { name: "Spotlight", href: "#spotlight" },
  { name: "News", href: "#news" },
  { name: "Sports", href: "#sports" },
  { name: "Team", href: "#team" },
];

/** `available` holds the ids of sections that are on the page; some hide while they have no data. */
export default function Nav({ available, onLoginClick }: { available: ReadonlySet<string>; onLoginClick: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const links = LINKS.filter((l) => available.has(l.href.slice(1)));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll(); // the browser may restore a scrolled position
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn("fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300", scrolled || open ? "border-white/[0.08] bg-ia-bg/95 backdrop-blur" : "border-transparent")}>
      <nav aria-label="Main" className="mx-auto max-w-[1280px] px-4 sm:px-10">
        <div className="flex h-16 items-center justify-between gap-4">
          <a href="#top" onClick={() => setOpen(false)} className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="" width={36} height={36} className="object-contain" />
            <span className="font-bebas text-2xl tracking-[0.05em] text-white">Isko<span className="italic text-ia-accent">Arena</span></span>
          </a>
          <ul className="hidden gap-6 lg:flex">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} className="py-2 font-bebas text-base tracking-[0.1em] text-white/75 transition-colors hover:text-white">{l.name}</a></li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onLoginClick} className={btn.primary}>Log in</button>
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} className={cn(btn.icon, "size-10 lg:hidden")}>
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <ul className="border-t border-white/[0.08] py-2 lg:hidden">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} onClick={() => setOpen(false)} className="block py-3 font-bebas text-xl tracking-[0.08em] text-white/85 hover:text-white">{l.name}</a></li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
