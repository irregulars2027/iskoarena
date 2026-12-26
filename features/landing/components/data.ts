// Static content for the landing page. Everything else on it is live data.

// Mock sponsor list — typographic placeholders until marketing supplies real
// logos. Tiers drive the accent colours in the carousel.
export type SponsorTier = "Host" | "Platinum" | "Gold" | "Esports" | "Silver" | "Partner";

export interface Sponsor {
  name: string;  // Full company name (small caps below the wordmark)
  mono: string;  // Short typographic wordmark (Bebas Neue, large)
  tier: SponsorTier;
}

// TODO real-data hook: swap to a CMS-driven list (Supabase `sponsors` table or
// a JSON file managed by marketing) once approved sponsors arrive.
export const SPONSORS: Sponsor[] = [
  { name: "UP Cebu",       mono: "UPC",      tier: "Host" },
  { name: "Globe Telecom", mono: "GLOBE",    tier: "Platinum" },
  { name: "Smart Sports",  mono: "SMART",    tier: "Platinum" },
  { name: "Jollibee",      mono: "JOLLIBEE", tier: "Gold" },
  { name: "San Miguel",    mono: "SMC",      tier: "Gold" },
  { name: "Cebu Pacific",  mono: "CEB",      tier: "Gold" },
  { name: "Mineski",       mono: "MINESKI",  tier: "Esports" },
  { name: "PLDT Home",     mono: "PLDT",     tier: "Silver" },
  { name: "BPI",           mono: "BPI",      tier: "Silver" },
  { name: "Coca-Cola",     mono: "COKE",     tier: "Silver" },
  { name: "7-Eleven",      mono: "7-11",     tier: "Partner" },
  { name: "Ayala Cebu",    mono: "AYALA",    tier: "Partner" },
];

export interface TeamMember {
  name: string;
  role: string;
  photo: string; // path under /public
}

export const TEAM: TeamMember[] = [
  { name: "Dominique Himaya", role: "Team Lead",            photo: "/dom.jpg"   },
  { name: "Francis Betonio",  role: "Full Stack Developer", photo: "/ako.jpg"   },
  { name: "Andre Arañas",      role: "Full Stack Developer", photo: "/andre.jpg" },
  { name: "Jonel Dinopol",    role: "Full Stack Developer", photo: "/jonel.jpg" },
  { name: "Rex Escarro",      role: "Full Stack Developer", photo: "/rex.jpg"   },
];

export interface SportItem {
  name: string; // must match sports.name in the database for the live badge to show
  cat: "Traditional" | "Esports" | "Mind & Culture";
  icon: string;
}

export const SPORTS: SportItem[] = [
  { name: "Basketball",        cat: "Traditional",    icon: "🏀" },
  { name: "Volleyball",        cat: "Traditional",    icon: "🏐" },
  { name: "Badminton",         cat: "Traditional",    icon: "🏸" },
  { name: "Table Tennis",      cat: "Traditional",    icon: "🏓" },
  { name: "Soccer",            cat: "Traditional",    icon: "⚽" },
  { name: "Softball",          cat: "Traditional",    icon: "🥎" },
  { name: "Pickleball",        cat: "Traditional",    icon: "🎾" },
  { name: "Petanque",          cat: "Traditional",    icon: "⚙️" },
  { name: "Frisbee",           cat: "Traditional",    icon: "🥏" },
  { name: "MLBB",              cat: "Esports",        icon: "⚔️" },
  { name: "CODM",              cat: "Esports",        icon: "🎯" },
  { name: "Valorant",          cat: "Esports",        icon: "◈" },
  { name: "Dota 2",            cat: "Esports",        icon: "🔮" },
  { name: "Chess",             cat: "Mind & Culture", icon: "♟️" },
  { name: "Scrabble",          cat: "Mind & Culture", icon: "🔤" },
  { name: "Sudoku",            cat: "Mind & Culture", icon: "#" },
  { name: "Tetris",            cat: "Mind & Culture", icon: "▦" },
  // Names below match sports.name in the DB exactly — required for the
  // live/upcoming status overlay in SportsSection to resolve correctly.
  { name: "Rubiks Cube",       cat: "Mind & Culture", icon: "⬛" },
  { name: "Block Blast",       cat: "Mind & Culture", icon: "💥" },
  { name: "Cosplay",           cat: "Mind & Culture", icon: "🎭" },
  { name: "Dancesports",       cat: "Mind & Culture", icon: "💃" },
  { name: "Cheerdance",        cat: "Mind & Culture", icon: "📣" },
  { name: "Mr. & Ms. Fitness", cat: "Mind & Culture", icon: "🏋" },
  { name: "Pinoy Games",       cat: "Mind & Culture", icon: "🪅" },
];
