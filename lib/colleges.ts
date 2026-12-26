// Single source of truth for college identity (code, names, colour, logo, photo).
// teams.org in the database holds the same codes.

export type CollegeCode = "COS" | "CSS" | "CCAD" | "SOM";

export const COLLEGE_CODES: readonly CollegeCode[] = ["COS", "CSS", "CCAD", "SOM"];

export type CollegeIdentity = {
  code: CollegeCode;
  name: string;
  mascot: string;
  tagline: string;
  /** Matches `college.*` in tailwind.config.ts. */
  color: string;
  logo: string;
  photo: string;
};

export const COLLEGE_IDENTITY: Record<CollegeCode, CollegeIdentity> = {
  COS: {
    code: "COS",
    name: "College of Science",
    mascot: "Scions",
    tagline: "Built in the lab. Born in the arena.",
    color: "#3B82F6",
    logo: "/colleges/cos_logo.jpg",
    photo: "/sport/basketball/IMG_7166.JPG",
  },
  CSS: {
    code: "CSS",
    name: "College of Social Sciences",
    mascot: "Stallions",
    tagline: "Hooves down. Eyes up. Forever first.",
    color: "#10B981",
    logo: "/colleges/css_logo.jpg",
    photo: "/sport/volleyball/IMG_5987.JPG",
  },
  CCAD: {
    code: "CCAD",
    name: "College of Communication, Art and Design",
    mascot: "Phoenix",
    tagline: "Rise. Burn. Rise again.",
    color: "#A78BFA",
    logo: "/colleges/ccad_logo.jpg",
    photo: "/sport/cheerdance/IMG_3555.jpg",
  },
  SOM: {
    code: "SOM",
    name: "School of Management",
    mascot: "Tycoons",
    tagline: "Every point is profit.",
    color: "#F59E0B",
    logo: "/colleges/som_logo.jpg",
    photo: "/sport/soccer/DSC_5696.jpg",
  },
};

/** Narrows an unknown string to CollegeCode | null. */
export function toCollegeCode(value: string | null | undefined): CollegeCode | null {
  const upper = (value ?? "").trim().toUpperCase() as CollegeCode;
  return COLLEGE_CODES.includes(upper) ? upper : null;
}
