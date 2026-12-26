// Class recipes for buttons, panels and fields. Kept out of PageKit.tsx (a client
// module) so server components can read them too.

const buttonBase =
  "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[3px] font-bebas text-sm tracking-[0.12em] whitespace-nowrap transition-colors disabled:opacity-40 disabled:pointer-events-none";

export const btn = {
  primary: `${buttonBase} bg-ia-accent text-white hover:bg-ia-maroon`,
  ghost: `${buttonBase} border border-white/15 text-white/80 hover:text-white hover:border-white/30 hover:bg-white/[0.05]`,
  gold: `${buttonBase} border border-ia-gold/40 bg-ia-gold/10 text-ia-gold hover:bg-ia-gold/20`,
  danger: `${buttonBase} border border-ia-accent/50 text-white hover:bg-ia-accent`,
  icon: "inline-flex items-center justify-center size-9 shrink-0 rounded-[3px] border border-white/15 bg-black/50 text-white/80 hover:text-white hover:border-white/35 transition-colors disabled:opacity-40",
} as const;

export const panel = "bg-ia-card-elev border border-white/[0.07] rounded-[3px]";
export const label = "block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/55";
export const field =
  "w-full h-10 px-3 rounded-[3px] border border-white/[0.12] bg-black/50 text-sm text-white placeholder:text-white/35 outline-none transition-colors focus:border-ia-gold/60 disabled:opacity-50 [color-scheme:dark]";
