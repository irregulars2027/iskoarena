import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...next,
  ...typescript,
  // Supabase's generated types can't describe joined rows, so some mappers use any.
  { rules: { "@typescript-eslint/no-explicit-any": "warn" } },
];

export default config;
