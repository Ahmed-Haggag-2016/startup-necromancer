import { Gem } from "lucide-react";
import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import { getClass } from "@/data/classes";
import { getRelic } from "@/data/relics";
import { selectArchetype } from "@/lib/game/archetype";
import { money } from "@/lib/game/format";
import { founderCardExpression } from "@/lib/game/portrait";
import type { GameState, RunOutcome } from "@/lib/game/types";
import { rankFor, totalXp } from "@/lib/game/xp";

const RARITY: Readonly<Record<"common" | "rare" | "legendary", string>> = {
  common: "border-stone-400 shadow-[0_0_14px_rgba(168,162,158,0.3)]",
  rare: "border-emerald-400 shadow-[0_0_22px_rgba(16,185,129,0.6)]",
  legendary: "border-amber-400 shadow-[0_0_34px_rgba(245,158,11,0.85)]",
};

export function FounderCard({ state, outcome }: { readonly state: GameState; readonly outcome: RunOutcome }) {
  const a = selectArchetype(state, outcome);
  const cls = getClass(state.classId);
  const last = state.history[state.history.length - 1];
  const total = totalXp(state.xp);
  return (
    <article className={`anim-card-reveal mx-auto aspect-[5/7] w-64 rounded-xl border-4 bg-gradient-to-b from-amber-100 via-amber-200 to-amber-300 p-4 text-stone-900 ${RARITY[a.rarity]}`} aria-label="Founder trading card">
      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-amber-900">
        <span>{cls.title}</span>
        <span>{a.rarity}</span>
      </div>
      <div className="mt-1 flex justify-center rounded bg-gradient-to-b from-stone-900 to-zinc-950 py-1">
        <CharacterPortrait character="founder" expression={founderCardExpression(outcome)} size={120} />
      </div>
      <h3 className="font-display mt-2 text-2xl leading-tight">{a.name}</h3>
      <p className="mt-1 text-xs italic">{a.blurb}</p>
      <dl className="mt-3 space-y-1 text-xs">
        <div className="flex justify-between"><dt>Final cash</dt><dd className="font-bold tabular-nums">{money(state.venture.cash)}</dd></div>
        <div className="flex justify-between"><dt>Months</dt><dd className="font-bold tabular-nums">{state.history.length} / 12</dd></div>
        <div className="flex justify-between"><dt>Bosses slain</dt><dd className="font-bold tabular-nums">{state.bossesDefeated.length} / 4</dd></div>
        <div className="flex justify-between"><dt>LTV:CAC</dt><dd className="font-bold tabular-nums">{last ? last.metrics.ltvToCac.toFixed(1) : "0"}:1</dd></div>
        <div className="flex justify-between"><dt>Business IQ</dt><dd className="font-bold tabular-nums">{total} XP</dd></div>
      </dl>
      <div className="mt-3 text-center text-sm font-bold text-emerald-900">{rankFor(total).title}</div>
      <div className="mt-3 flex flex-wrap justify-center gap-1" aria-label="Relics">
        {state.relics.map((id) => (
          <span key={id} title={getRelic(id)?.name} className="rounded-full border border-amber-800 bg-amber-50 p-1"><Gem size={14} className="text-amber-700" aria-hidden /></span>
        ))}
      </div>
    </article>
  );
}
