import type { Metadata } from "next";
import Link from "next/link";
import { btn } from "@/components/dashboard/styles";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ia-bg px-6 text-center text-white">
      <p className="font-bebas text-[120px] italic leading-none text-ia-accent">404</p>
      <h1 className="mt-2 font-bebas text-4xl italic">Out of bounds</h1>
      <p className="mt-2 text-sm text-white/60">This page doesn&apos;t exist or has moved.</p>
      <Link href="/" className={`${btn.primary} mt-6`}>Back to IskoArena</Link>
    </main>
  );
}
