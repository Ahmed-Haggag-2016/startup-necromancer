"use client";

import { useEffect } from "react";
import { RotateCcw, Skull, Trophy } from "lucide-react";
import { getCard } from "@/data/grimoire";
import { getEvent } from "@/data/events";
import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import { Tablet } from "@/components/ui/Tablet";
import { BTN_GOLD } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { money, signedMoney } from "@/lib/game/format";
import { founderCardExpression } from "@/lib/game/portrait";
import { PILLARS, type GameState, type Pillar, type RunOutcome, type TurnResult } from "@/lib/game/types";
import { PILLAR_LABELS, weakestPillar } from "@/lib/game/xp";
import { PILLAR_XP_MAX } from "@/data/ranks";
import { FounderCard } from "./FounderCard";
import { ShareCardButton } from "./ShareCardButton";
import { RunChart } from "./RunChart";

export interface PostMortemProps {
  readonly state: GameState;
  readonly outcome: RunOutcome;
  readonly onReplay: () => void;
}

const TIPS: Readonly<Record<Pillar, string>> = {
  strategy: "Build a moat: switching costs and differentiation keep churn low when rivals attack.",
  pricing: "Test price moves against elasticity. A price cut only pays if volume rises more than margin falls.",
  marketing: "Watch LTV:CAC every month. Spend where each customer repays acquisition at least 3 times.",
  finance: "Protect runway. Profit is not cash, so keep 6 months in the vault and pay down costly debt.",
  operations: "Invest in morale and quality. Tired teams ship less and customers churn more.",
  negotiation: "Know your alternative. Leverage comes from not needing the deal.",
};

export function pillarRank(score: number): string {
  if (score >= 750) return "Master";
  if (score >= 500) return "Expert";
  if (score >= 250) return "Adept";
  return "Novice";
}

interface Turning {
  readonly turn: TurnResult;
  readonly delta: number;
}

export function turningPoints(history: readonly TurnResult[], startCash: number): readonly Turning[] {
  const swings = history.map((t, i) => ({
    turn: t,
    delta: t.venture.cash - (i === 0 ? startCash : history[i - 1].venture.cash),
  }));
  return [...swings].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 3);
}

/** Three takeaways drawn from the run: a Founder Rule, the weakest pillar tip and the closing unit economics. */
export function lessonsLearned(state: GameState): readonly string[] {
  const out: string[] = [];
  const top = turningPoints(state.history, state.startCash)[0];
  const event = top ? getEvent(top.turn.eventId) : undefined;
  const card = event ? getCard(event.cardId) : undefined;
  if (card) out.push(`${card.title}: ${card.rule}`);
  out.push(TIPS[weakestPillar(state.xp)]);
  const last = state.history[state.history.length - 1];
  if (last) {
    out.push(`You closed at ${last.metrics.ltvToCac.toFixed(1)}:1 LTV:CAC with ${(last.metrics.churn * 100).toFixed(1)}% churn. Aim for 3:1 or better.`);
  }
  return out.slice(0, 3);
}

export function PostMortem({ state, outcome, onReplay }: PostMortemProps) {
  const survived = outcome.kind === "survived";
  const weakest = weakestPillar(state.xp);
  const turns = turningPoints(state.history, state.startCash);

  useEffect(() => {
    playSfx(survived ? "levelUp" : "defeat");
    // Fire once when the post-mortem appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <Tablet className={survived ? "border-amber-500" : "border-red-800"} aria-label="Result">
        <div className="flex items-center gap-3">
          <CharacterPortrait character="founder" expression={founderCardExpression(outcome)} size={176} className="h-auto max-w-[36vw]" />
          {survived ? <Trophy className="text-amber-300" size={36} aria-hidden /> : <Skull className="text-red-400" size={36} aria-hidden />}
          <div>
            <h2 className={`font-display text-5xl ${survived ? "text-amber-300" : "text-red-400"}`}>
              {outcome.kind === "survived" ? `Survived: ${outcome.tier.toUpperCase()} tier` : "Final Death"}
            </h2>
            <p className="text-sm text-stone-300">
              {outcome.kind === "survived"
                ? `Your Cursed Venture lives with ${money(state.venture.cash)} in the vault after ${state.history.length} months.`
                : `The vault ran dry in month ${outcome.month}. The Post-Mortem Autopsy begins.`}
            </p>
          </div>
        </div>
      </Tablet>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <Tablet aria-label="Autopsy chart">
            <h3 className="font-display text-2xl text-amber-200">The Autopsy Chart</h3>
            <RunChart history={state.history} />
          </Tablet>
          <Tablet aria-label="Turning points">
            <h3 className="font-display text-2xl text-amber-200">Turning Points</h3>
            <ul className="mt-2 space-y-3">
              {turns.map(({ turn, delta }) => {
                const event = getEvent(turn.eventId);
                const card = event ? getCard(event.cardId) : undefined;
                return (
                  <li key={turn.month} className="rounded border border-stone-700 bg-black/40 p-2 text-sm">
                    <div className="flex justify-between">
                      <span className="font-bold text-amber-100">Month {turn.month}: {event?.title}</span>
                      <span className={`tabular-nums ${delta >= 0 ? "text-emerald-300" : "text-red-300"}`}>{signedMoney(delta)}</span>
                    </div>
                    {card ? <p className="text-xs text-stone-300">Lesson: {card.rule}</p> : null}
                  </li>
                );
              })}
            </ul>
          </Tablet>
          <Tablet aria-label="Lessons learned">
            <h3 className="font-display text-2xl text-amber-200">Lessons Learned</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-200">
              {lessonsLearned(state).map((l) => <li key={l}>{l}</li>)}
            </ul>
          </Tablet>
          <Tablet aria-label="Business IQ breakdown">
            <h3 className="font-display text-2xl text-amber-200">Business IQ Breakdown</h3>
            <ul className="mt-2 space-y-2">
              {PILLARS.map((p) => (
                <li key={p}>
                  <div className="flex justify-between text-xs text-stone-300">
                    <span>{PILLAR_LABELS[p]}</span>
                    <span className="tabular-nums">{state.xp[p]} / {PILLAR_XP_MAX} · {pillarRank(state.xp[p])}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded bg-stone-800"><div className="h-full bg-emerald-500" style={{ width: `${(state.xp[p] / PILLAR_XP_MAX) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
            <p className="mt-3 rounded border border-amber-700 bg-amber-950/30 p-2 text-sm text-amber-100">
              Weakest pillar: <strong>{PILLAR_LABELS[weakest]}</strong>. {TIPS[weakest]}
            </p>
          </Tablet>
        </div>
        <div className="space-y-4">
          <FounderCard state={state} outcome={outcome} />
          <ShareCardButton state={state} outcome={outcome} />
          <button type="button" onClick={onReplay} className={`${BTN_GOLD} w-full`}>
            <RotateCcw size={16} aria-hidden /> Resurrect Again With a Different Class
          </button>
        </div>
      </div>
    </div>
  );
}
