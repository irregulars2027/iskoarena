import Image from "next/image";
import { COLLEGE_CODES, COLLEGE_IDENTITY } from "@/lib/colleges";
import { Section, SectionHeading } from "./Section";

export default function CompetingColleges() {
  return (
    <Section id="colleges">
      <SectionHeading centered eyebrow="The contenders" title="Competing" accent="Colleges" description="Four UP Cebu colleges. One champion." />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
        {COLLEGE_CODES.map((code) => {
          const { mascot, name, color, logo } = COLLEGE_IDENTITY[code];
          return (
            <li key={code} className="flex flex-col items-center text-center">
              <div className="relative mb-5 size-[clamp(120px,15vw,176px)] overflow-hidden rounded-full bg-white" style={{ boxShadow: `0 0 0 2px #060606, 0 0 0 4px ${color}, 0 0 36px ${color}33` }}>
                <Image src={logo} alt="" fill sizes="176px" className="object-cover" />
              </div>
              <h3 className="font-bebas text-[clamp(30px,3vw,42px)] italic leading-none tracking-[0.04em]" style={{ color }}>{code}</h3>
              <p className="mt-1.5 font-bebas text-lg tracking-[0.1em] text-white">{mascot}</p>
              <p className="mt-0.5 max-w-[200px] text-xs text-white/55">{name}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
