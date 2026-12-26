import Image from "next/image";
import { panel } from "@/components/dashboard/styles";
import { cn } from "@/lib/utils";
import { TEAM } from "./data";
import { Section, SectionHeading } from "./Section";

export default function TeamSection() {
  return (
    <Section id="team">
      <SectionHeading centered eyebrow="About us" title="Built by" accent="Iskos" description="The UP Cebu student team behind IskoArena." />
      <ul className="flex flex-wrap justify-center gap-4 sm:gap-5">
        {TEAM.map((m) => (
          <li key={m.name} className="w-[calc(50%-0.5rem)] max-w-[220px] text-center sm:w-[200px]">
            <div className={cn(panel, "relative mb-3 aspect-square overflow-hidden")}>
              <Image src={m.photo} alt="" fill sizes="220px" className="object-cover" />
            </div>
            <h3 className="font-bebas text-xl leading-tight tracking-[0.05em]">{m.name}</h3>
            <p className="mt-0.5 text-xs text-ia-gold">{m.role}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
