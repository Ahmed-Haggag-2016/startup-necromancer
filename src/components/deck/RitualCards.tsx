"use client";

import { Wand2 } from "lucide-react";
import { money } from "@/lib/game/format";
import { PILLAR_LABELS } from "@/lib/game/xp";
import type { Ritual, RitualId } from "@/lib/game/types";

export interface RitualCardsProps {
  readonly rituals: readonly Ritual[];
  readonly selected: RitualId | null;
  readonly onSelect: (id: RitualId | null) => void;
}

export function RitualCards({ rituals, selected, onSelect }: RitualCardsProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="font-display text-lg text-amber-200">Dark Rituals (cast one)</legend>
      <div role="radiogroup" aria-label="Dark Ritual" className="space-y-2">
        {rituals.map((r) => {
          const on = selected === r.id;
          return (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onSelect(on ? null : r.id)}
              className={`glow-card w-full rounded border p-2 text-left ${on ? "border-emerald-400 bg-emerald-950/60 shadow-[0_0_18px_rgba(16,185,129,0.45)]" : "border-stone-700 bg-stone-900/80"}`}
            >
              <span className="flex items-center justify-between text-sm font-bold text-amber-100">
                <span className="flex items-center gap-1"><Wand2 size={14} aria-hidden />{r.name}</span>
                <span className="tabular-nums text-red-300">-{money(r.cost)}</span>
              </span>
              <span className="block text-xs text-stone-300">{r.description}</span>
              <span className="block text-[10px] uppercase tracking-wider text-emerald-400">Trains {PILLAR_LABELS[r.pillar]}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
