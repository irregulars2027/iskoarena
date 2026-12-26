"use client";

import { useEffect, useRef, useState } from "react";
import LoginModal from "@/features/auth/components/LoginModal";
import SignupModal from "@/features/auth/components/SignupModal";
import CompetingColleges from "./components/CompetingColleges";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import MatchesTodaySection from "./components/MatchesTodaySection";
import Nav from "./components/Nav";
import NewsSection from "./components/NewsSection";
import RivalrySection from "./components/RivalrySection";
import SponsorsSection from "./components/SponsorsSection";
import SportsSection from "./components/SportsSection";
import SpotlightSection from "./components/SpotlightSection";
import StandingsSection from "./components/StandingsSection";
import TeamSection from "./components/TeamSection";

/** Ids of the sections on the page. Some only appear once their data has loaded. */
function useSectionIds() {
  const ref = useRef<HTMLElement>(null);
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set(["colleges", "sponsors", "standings", "sports", "team"]));
  useEffect(() => {
    const main = ref.current;
    if (!main) return;
    const read = () => setIds(new Set(Array.from(main.children, (el) => el.id)));
    read();
    const observer = new MutationObserver(read);
    observer.observe(main, { childList: true });
    return () => observer.disconnect();
  }, []);
  return [ref, ids] as const;
}

export default function LandingPage() {
  const [modal, setModal] = useState<"login" | "signup" | null>(null);
  const [main, sections] = useSectionIds();
  const login = () => setModal("login");

  return (
    <div className="min-h-screen bg-ia-bg text-white">
      <Nav available={sections} onLoginClick={login} />
      <main ref={main}>
        <Hero onLoginClick={login} />
        <CompetingColleges />
        <SponsorsSection />
        <MatchesTodaySection />
        <StandingsSection />
        <SpotlightSection />
        <NewsSection />
        <SportsSection />
        <RivalrySection />
        <TeamSection />
      </main>
      <Footer available={sections} onLoginClick={login} />
      {modal === "login" && <LoginModal onClose={() => setModal(null)} onSignup={() => setModal("signup")} />}
      {modal === "signup" && <SignupModal onClose={() => setModal(null)} onLogin={login} />}
    </div>
  );
}
