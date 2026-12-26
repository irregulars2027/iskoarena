"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { RemoteImage, initials } from "@/components/dashboard/RemoteImage";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const NAV = [
  { label: "Dashboard", url: "/dashboard" },
  { label: "Matches", url: "/dashboard/matches" },
  { label: "Leaderboards", url: "/dashboard/leaderboards" },
  { label: "Media", url: "/dashboard/media" },
  { label: "Colleges", url: "/dashboard/teams" },
  { label: "Players", url: "/dashboard/players" },
];

export function TopBar({ onLogout, avatarUrl, displayName }: {
  onLogout: () => void;
  avatarUrl?: string | null;
  displayName?: string;
}) {
  const pathname = usePathname();
  const current = (url: string) => (pathname === url ? ("page" as const) : undefined);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-white/[0.09] bg-ia-bg/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1400px] items-center gap-3 px-4 sm:px-10">
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5" aria-label="IskoArena dashboard">
          <Image src="/logo.png" width={36} height={36} alt="" className="size-9 rounded-full" />
          <span className="font-bebas text-[22px] tracking-[0.06em] text-white md:hidden lg:inline">Isko<span className="italic text-ia-accent">Arena</span></span>
        </Link>

        <nav aria-label="Main" className="hidden h-full flex-1 items-center justify-center gap-5 md:flex lg:gap-8">
          {NAV.map((item) => (
            <Link
              key={item.url}
              href={item.url}
              aria-current={current(item.url)}
              className={cn(
                "flex h-full items-center border-b-2 pt-0.5 font-bebas text-[15px] tracking-[0.08em] transition-colors",
                current(item.url) ? "border-ia-accent text-white" : "border-transparent text-white/65 hover:text-white"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <NotificationBell />
          <Link
            href="/dashboard/profile"
            aria-label="My profile"
            title="My profile"
            aria-current={current("/dashboard/profile")}
            className="mx-1 flex size-9 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-ia-card-elev text-xs font-bold text-white transition-colors hover:border-ia-gold"
          >
            <RemoteImage src={avatarUrl} alt="" width={36} className="size-full object-cover" fallback={initials(displayName ?? "") || <User className="size-4" />} />
          </Link>
          <button type="button" onClick={onLogout} aria-label="Log out" title="Log out" className="hidden size-9 items-center justify-center text-white/65 transition-colors hover:text-white md:flex">
            <LogOut className="size-[18px]" />
          </button>

          <Sheet>
            <SheetTrigger aria-label="Open menu" className="flex size-9 items-center justify-center text-white md:hidden">
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 border-white/10 bg-ia-bg-alt p-0 text-white">
              <SheetTitle className="border-b border-white/[0.07] px-6 py-5 font-bebas text-xl font-normal tracking-[0.06em] text-white">Menu</SheetTitle>
              <SheetDescription className="sr-only">Go to a page or log out.</SheetDescription>
              <nav aria-label="Mobile" className="flex flex-col py-2">
                {NAV.map((item) => (
                  <SheetClose asChild key={item.url}>
                    <Link
                      href={item.url}
                      aria-current={current(item.url)}
                      className={cn(
                        "border-l-[3px] px-6 py-3.5 font-bebas text-xl tracking-[0.05em]",
                        current(item.url) ? "border-ia-accent bg-white/[0.04] text-white" : "border-transparent text-white/70"
                      )}
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                <button type="button" onClick={onLogout} className="mt-2 flex items-center gap-2.5 border-t border-white/[0.07] px-7 py-4 font-bebas text-xl tracking-[0.05em] text-white/70">
                  <LogOut className="size-[18px]" /> Log out
                </button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
