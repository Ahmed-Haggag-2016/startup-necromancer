import { Biohazard, ScrollText, Skull, Swords, type LucideIcon } from "lucide-react";
import type { BossId } from "@/lib/game/types";

interface Look {
  readonly Icon: LucideIcon;
  readonly ring: string;
  readonly glow: string;
  readonly text: string;
}

export const BOSS_LOOKS: Readonly<Record<BossId, Look>> = {
  auditorOfAshes: { Icon: ScrollText, ring: "border-amber-500", glow: "shadow-[0_0_40px_rgba(245,158,11,0.55)]", text: "text-amber-300" },
  venomVc: { Icon: Biohazard, ring: "border-lime-500", glow: "shadow-[0_0_40px_rgba(132,204,22,0.55)]", text: "text-lime-300" },
  hydraOfRivals: { Icon: Swords, ring: "border-red-600", glow: "shadow-[0_0_40px_rgba(220,38,38,0.6)]", text: "text-red-400" },
  reaperOfRegulators: { Icon: Skull, ring: "border-violet-500", glow: "shadow-[0_0_40px_rgba(139,92,246,0.6)]", text: "text-violet-300" },
};


export function BossPortrait({ bossId, size = "lg" }: { readonly bossId: BossId; readonly size?: "sm" | "lg" }) {
  const { Icon, ring, glow, text } = BOSS_LOOKS[bossId];
  const box = size === "lg" ? "h-32 w-32" : "h-16 w-16";
  const icon = size === "lg" ? 64 : 32;
  return (
    <div className={`anim-pulse flex ${box} shrink-0 items-center justify-center rounded-full border-4 bg-black ${ring} ${glow}`} aria-hidden>
      <Icon size={icon} className={text} />
    </div>
  );
}
