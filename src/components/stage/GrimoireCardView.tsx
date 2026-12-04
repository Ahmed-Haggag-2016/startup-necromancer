import { Lock, ScrollText } from "lucide-react";
import { PILLAR_LABELS } from "@/lib/game/xp";
import type { GrimoireCard } from "@/lib/game/types";

export interface GrimoireCardViewProps {
  readonly card: GrimoireCard;
  readonly isNew?: boolean;
  readonly heading?: string;
}

/** The "Founder Rule" insight card: rule, formula and a worked example. */
export function GrimoireCardView({ card, isNew = false, heading = "Founder Rule" }: GrimoireCardViewProps) {
  return (
    <article
      className={`glow-card relative rounded-lg border-2 bg-gradient-to-b from-amber-100 to-amber-200 p-4 text-stone-900 ${isNew ? "anim-card-reveal border-amber-500 shadow-[0_0_28px_rgba(245,158,11,0.55)]" : "border-amber-700"}`}
    >
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-amber-900">
        <span className="flex items-center gap-1"><ScrollText size={14} aria-hidden />{heading}</span>
        <span>{PILLAR_LABELS[card.pillar]}</span>
      </div>
      <h3 className="font-display mt-1 text-2xl text-stone-900">{card.title}</h3>
      <p className="mt-2 text-base font-semibold leading-snug">{card.rule}</p>
      {card.formula ? (
        <p className="mt-2 rounded border border-amber-800/50 bg-amber-50/70 px-2 py-1 font-mono text-sm text-emerald-900">{card.formula}</p>
      ) : null}
      <p className="mt-2 text-sm italic text-stone-800">Example: {card.example}</p>
      {isNew ? <span className="absolute -right-2 -top-2 rounded bg-emerald-700 px-2 py-0.5 text-xs font-bold text-emerald-50">NEW</span> : null}
    </article>
  );
}

export function LockedCard({ hint }: { readonly hint: string }) {
  return (
    <div className="flex items-center gap-2 rounded border border-dashed border-stone-700 bg-black/40 p-3 text-stone-400">
      <Lock size={16} aria-hidden />
      <span className="text-sm">Locked: {hint}</span>
    </div>
  );
}
