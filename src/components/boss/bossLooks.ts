import type { BossId } from "@/lib/game/types";

/** Title colour per boss, matched to the glow of its CharacterPortrait. */
export const BOSS_LOOKS: Readonly<Record<BossId, { readonly text: string }>> = {
  auditorOfAshes: { text: "text-amber-300" },
  venomVc: { text: "text-lime-300" },
  hydraOfRivals: { text: "text-red-400" },
  reaperOfRegulators: { text: "text-violet-300" },
};
