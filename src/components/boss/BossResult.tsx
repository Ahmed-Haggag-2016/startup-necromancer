"use client";

import { useEffect } from "react";
import { Crown, Skull } from "lucide-react";
import { getDilemma } from "@/data/dilemmas";
import { getRelic } from "@/data/relics";
import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import { BurstCanvas } from "@/components/ui/BurstCanvas";
import { BTN_GOLD, BTN_RED } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { bossExpression } from "@/lib/game/portrait";
import { BOSS_DEFEAT_CASH_PENALTY, BOSS_DEFEAT_MORALE_PENALTY } from "@/lib/game/bosses";
import type { Boss, BossOutcome } from "@/lib/game/types";

export interface BossResultProps {
  readonly boss: Boss;
  readonly outcome: BossOutcome;
  readonly isFinal: boolean;
  readonly onContinue: () => void;
}

export function BossResult({ boss, outcome, isFinal, onContinue }: BossResultProps) {
  const face = bossExpression(outcome.victory ? "defeated" : "playerFailed");
  const relic = outcome.relic ? getRelic(outcome.relic) : undefined;
  const dilemma = getDilemma(boss.dilemmaId);
  const chosen = dilemma && outcome.optionIndex !== null ? dilemma.options[outcome.optionIndex] : undefined;
  const best = dilemma?.options.find((o) => o.quality === "best");

  useEffect(() => {
    playSfx(outcome.victory ? "levelUp" : "defeat");
    if (outcome.victory) {
      const t = setTimeout(() => playSfx("coinCombo", { intensity: 4 }), 700);
      return () => clearTimeout(t);
    }
    // Fire once when the result appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative space-y-4" role="alert">
      {outcome.victory ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80" aria-hidden>
          <BurstCanvas />
        </div>
      ) : (
        <div aria-hidden className="anim-defeat-pulse defeat-vignette pointer-events-none fixed inset-0 z-40" />
      )}
      <div className="flex items-center gap-4">
        <div className="shrink-0 text-center">
          <CharacterPortrait character={boss.id} expression={face} size={208} className="h-auto max-w-[36vw]" />
          <div data-testid="boss-result-mood" className="text-[10px] font-bold uppercase tracking-widest text-stone-300">{face}</div>
        </div>
        <div>
          <h2 className={`font-display text-5xl ${outcome.victory ? "text-amber-300 drop-shadow-[0_0_14px_rgba(245,158,11,0.8)]" : "text-red-400"}`}>
            {outcome.victory ? "VICTORY" : "DEFEAT"}
          </h2>
          <p className="text-stone-200">
            {outcome.victory
              ? `${boss.name} crumbles. The boardroom falls silent.`
              : `${boss.name} laughs. Your venture takes the hit, but the run continues.`}
          </p>
        </div>
      </div>

      <ul className="space-y-1 text-sm">
        {boss.thresholds.map((t, i) => (
          <li key={t.label} className={outcome.thresholdsMet[i] ? "text-emerald-300" : "text-red-300"}>
            {outcome.thresholdsMet[i] ? "✔" : "✘"} {t.label}
          </li>
        ))}
        <li className={outcome.answer === "best" ? "text-emerald-300" : outcome.answer === "partial" ? "text-amber-300" : "text-red-300"}>
          {outcome.answer === "timeout" ? "✘ Time ran out on the dilemma" : `Dilemma answer: ${outcome.answer}`}
        </li>
      </ul>

      {outcome.victory ? (
        <div className="flex flex-wrap items-center gap-4">
          <div className="text-2xl font-bold tabular-nums text-amber-300">+{outcome.xp} XP</div>
          {relic ? (
            <div className="anim-loot-drop flex items-center gap-3 rounded-lg border-2 border-amber-400 bg-gradient-to-b from-amber-900/70 to-black p-3 shadow-[0_0_32px_rgba(245,158,11,0.7)]">
              <Crown className="text-amber-300" size={32} aria-hidden />
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-amber-400">Legendary Relic loot</div>
                <div className="font-display text-xl text-amber-100">{relic.name}</div>
                <div className="text-xs text-stone-300">{relic.description}</div>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="flex items-center gap-2 text-sm text-red-300">
          <Skull size={16} aria-hidden /> Penalty: -{BOSS_DEFEAT_CASH_PENALTY * 100}% cash and -{BOSS_DEFEAT_MORALE_PENALTY} morale.
        </p>
      )}

      {chosen ? (
        <div className="rounded border border-stone-700 bg-black/40 p-3 text-sm">
          <div className="font-bold text-amber-100">Your answer: {chosen.text}</div>
          <div className="text-stone-300">{chosen.explanation}</div>
        </div>
      ) : null}
      {best && chosen !== best ? (
        <div className="rounded border border-emerald-800 bg-emerald-950/30 p-3 text-sm">
          <div className="font-bold text-emerald-300">Best play: {best.text}</div>
          <div className="text-stone-300">{best.explanation}</div>
        </div>
      ) : null}

      <div className="rounded border border-amber-700 bg-amber-950/30 p-3">
        <div className="text-xs uppercase tracking-widest text-amber-400">Economic lesson</div>
        <p className="text-stone-100">{boss.lesson}</p>
      </div>

      <button type="button" onClick={onContinue} className={`${outcome.victory ? BTN_GOLD : BTN_RED} w-full`}>
        {isFinal ? "Read the Post-Mortem" : "Continue"}
      </button>
    </div>
  );
}
