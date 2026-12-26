import type { CollegeCode } from "@/lib/colleges";
import type { RouterOutputs } from "@/lib/trpc";

/** A college is the same row as its team: teams and colleges are 1:1. */
export interface College {
  id: string;
  code: CollegeCode;
  name: string;
  established: string | null;
  status: string;
  logo: string;
}

export type Player = RouterOutputs["players"]["getAll"][number];
export type Sport = RouterOutputs["sport"]["getAll"][number];
