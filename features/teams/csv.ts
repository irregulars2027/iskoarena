import type { Sport } from "./types";

export type ImportRow = {
  name: string;
  sport: string;
  sportId: string | null;
  position: string;
  jersey: string;
  error: string | null;
};

/** Splits CSV text into rows of cells, honouring quotes and CRLF line ends. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (src[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  row.push(cell);
  rows.push(row);
  return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some(Boolean));
}

/** Reads player rows and marks the ones that can't be imported. */
export function readPlayers(text: string, sports: Sport[]): ImportRow[] {
  const [header, ...lines] = parseCsv(text);
  if (!header) return [];
  const column = (...names: string[]) => header.findIndex((h) => names.includes(h.toLowerCase()));
  const at = {
    name: column("name", "player"),
    sport: column("sport"),
    position: column("position", "pos"),
    jersey: column("jersey_number", "jersey", "number"),
  };
  const sportByName = new Map(sports.map((s) => [s.name.toLowerCase(), s]));

  return lines.map((cells) => {
    const name = cells[at.name] ?? "";
    const sportName = cells[at.sport] ?? "";
    const jersey = cells[at.jersey] ?? "";
    const sport = sportByName.get(sportName.toLowerCase());
    const error =
      !name ? "Missing name"
      : !sportName ? "Missing sport"
      : !sport ? "Unknown sport"
      : jersey && !/^\d{1,3}$/.test(jersey) ? "Jersey must be 0–999"
      : null;
    return { name, sport: sport?.name ?? sportName, sportId: sport?.id ?? null, position: cells[at.position] ?? "", jersey, error };
  });
}
