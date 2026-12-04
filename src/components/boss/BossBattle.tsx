"use client";

import { useEffect } from "react";
import { Swords } from "lucide-react";
import { getBoss } from "@/data/bosses";
import { getDilemma } from "@/data/dilemmas";
import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import { Tablet } from "@/components/ui/Tablet";
import { BTN_RED } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { gradeAnswer } from "@/lib/game/bosses";
import { thresholdMet } from "@/lib/game/metrics";
import { bossExpression, bossPhase } from "@/lib/game/portrait";
import type { BossId, BossStep, TurnResult } from "@/lib/game/types";
import { BossHpBar } from "./BossHpBar";
import { BOSS_LOOKS } from "./bossLooks";
import { BossResult } from "./BossResult";
import { DilemmaTimer } from "./DilemmaTimer";

export interface BossBattleProps {
  readonly bossId: BossId;
  readonly step: BossStep;
  readonly turn: TurnResult;
  readonly month: number;
  readonly onShake: () => void;
  readonly onBegin: () => void;
  readonly onAnswer: (optionIndex: number | null) => void;
  readonly onContinue: () => void;
}

export function BossBattle({ bossId, step, turn, month, onShake, onBegin, onAnswer, onContinue }: BossBattleProps) {
  const boss = getBoss(bossId);
  const dilemma = getDilemma(boss.dilemmaId);
  const look = BOSS_LOOKS[bossId];
  const live = boss.thresholds.map((t) => thresholdMet(t, turn.venture, turn.metrics));
  const face = bossExpression(bossPhase(step, live));

  useEffect(() => {
    playSfx("bossAlarm");
    onShake();
    // Alarm and shake once when the battle starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answer = (idx: number | null): void => {
    if (dilemma) {
      const quality = gradeAnswer(dilemma, idx);
      playSfx(quality === "best" ? "critical" : quality === "partial" ? "hit" : "defeat");
      onShake();
    }
    onAnswer(idx);
  };

  if (step.kind === "result") {
    return (
      <Tablet className="relative overflow-hidden" aria-label="Boss result">
        <div className="mb-4 flex items-center gap-4">
          <div>
            <div className={`font-display text-2xl ${look.text}`}>{boss.name}</div>
            <div className="text-xs text-stone-400">{boss.title}</div>
          </div>
        </div>
        <BossHpBar boss={boss} thresholdsMet={step.outcome.thresholdsMet} dilemmaCleared={step.outcome.answer === "best" || step.outcome.answer === "partial"} flash />
        <div className="mt-4">
          <BossResult boss={boss} outcome={step.outcome} isFinal={month >= 12} onContinue={onContinue} />
        </div>
      </Tablet>
    );
  }

  return (
    <Tablet className="space-y-4 border-red-900" aria-label="Boardroom Boss Battle">
      <div className="text-xs uppercase tracking-[0.3em] text-red-400">Boardroom Boss Battle, Month {boss.month}</div>
      <div className="flex items-center gap-5">
        <div className="shrink-0 text-center">
          <CharacterPortrait character={bossId} expression={face} size={step.kind === "intro" ? 260 : 176} className="h-auto max-w-[38vw]" />
          <div data-testid="boss-mood" className={`text-[10px] font-bold uppercase tracking-widest ${look.text}`}>{face}</div>
        </div>
        <div>
          <h2 className={`font-display text-4xl ${look.text}`}>{boss.name}</h2>
          <div className="text-sm text-stone-400">{boss.title}</div>
          {step.kind === "intro" ? <p className="mt-2 italic text-stone-200">&ldquo;{boss.taunt}&rdquo;</p> : null}
        </div>
      </div>
      <BossHpBar boss={boss} thresholdsMet={live} dilemmaCleared={null} />

      {step.kind === "intro" ? (
        <>
          <p className="text-sm text-stone-300">Your numbers strike first. Every met threshold wounds the boss. Then comes the dilemma, and the clock is merciless.</p>
          <button type="button" onClick={onBegin} className={`${BTN_RED} w-full text-lg`}>
            <Swords size={18} aria-hidden /> Face the Dilemma
          </button>
        </>
      ) : dilemma ? (
        <div className="space-y-3">
          <DilemmaTimer seconds={dilemma.seconds} onTimeout={() => answer(null)} />
          <p className="font-display text-xl text-amber-100">{dilemma.question}</p>
          <div className="grid gap-2">
            {dilemma.options.map((o, i) => (
              <button
                key={o.text}
                type="button"
                onClick={() => answer(i)}
                className="glow-card rounded border border-stone-600 bg-stone-900 p-3 text-left text-stone-100 hover:bg-stone-800"
              >
                <span className="mr-2 font-bold text-emerald-400">{String.fromCharCode(65 + i)}.</span>
                {o.text}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </Tablet>
  );
}
