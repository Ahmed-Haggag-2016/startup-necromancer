import type { BossStep, RunOutcome, EventEffect, MarketEvent, RunwayValue, TurnResult } from "./types";
import { runwayMonths } from "@/lib/economics";

/** The six readable faces every portrait can wear. */
export type Expression = "calm" | "scheming" | "triumphant" | "panicked" | "menacing" | "defeated";

export const EXPRESSIONS: readonly Expression[] = ["calm", "scheming", "triumphant", "panicked", "menacing", "defeated"];

export const PANIC_RUNWAY_MONTHS = 3;
export const PANIC_SANITY = 35;
export const TRIUMPH_LTV_CAC = 3;
/** A profitable month that adds at least this share of cash on hand counts as a growth surge. */
export const SURGE_CASH_SHARE = 0.15;
export const SURGE_STREAK = 3;

export interface FounderVitals {
  /** Net cash flow of the latest month (or the no-spend baseline before month 1). */
  readonly cashFlow: number;
  readonly ltvToCac: number;
  readonly runway: RunwayValue;
  /** Team Sanity: squad morale on a 0 to 100 scale. */
  readonly sanity: number;
  readonly comboStreak: number;
  /** True while the player drags a Pricing or Dark Ritual control. */
  readonly interacting: boolean;
  readonly bankrupt: boolean;
}

/**
 * Founder face from live vitals. Priority: bankrupt, panicked (runway under 3 months or
 * sanity under 35%), scheming (dragging a control), triumphant (cash flow positive,
 * or LTV:CAC of 3 or more or a combo while cash flow is not negative), calm. A losing month never looks triumphant.
 */
export function founderExpression(v: FounderVitals): Expression {
  if (v.bankrupt) return "defeated";
  const months = runwayMonths(v.runway);
  if (months < PANIC_RUNWAY_MONTHS || v.sanity < PANIC_SANITY) return "panicked";
  if (v.interacting) return "scheming";
  if (v.cashFlow < 0) return "calm";
  if (v.cashFlow > 0 || v.ltvToCac >= TRIUMPH_LTV_CAC || v.comboStreak >= 2) return "triumphant";
  return "calm";
}

export interface LichTurn {
  /** The event is a painful crisis. */
  readonly crisis: boolean;
  /** Any effect hurts the player: competitor attack, margin squeeze, cash loss, rising churn or CAC. */
  readonly hostile: boolean;
  /** The player outsmarted the market with a profitable growth surge. */
  readonly surge: boolean;
}

/** True when an effect hurts the venture (competitor, margin squeeze, cost spike). */
export function effectIsHostile(e: EventEffect): boolean {
  switch (e.kind) {
    case "cashDelta":
    case "moraleDelta":
    case "marginDelta":
      return e.amount < 0;
    case "demandMultiplier":
      return e.factor < 1;
    case "churnDelta":
    case "interestDelta":
      return e.amount > 0;
    case "cacMultiplier":
      return e.factor > 1;
    default: {
      const never: never = e;
      throw new Error(`Unknown effect ${String(never)}`);
    }
  }
}

/** Market Lich face. A surge beats everything; crisis or hostile effects are menacing; the rest is scheming. */
export function lichExpression(t: LichTurn): Expression {
  if (t.surge) return "panicked";
  if (t.crisis || t.hostile) return "menacing";
  return "scheming";
}

/** Builds the Lich input from the event and the resolved turn. Pure. */
export function lichTurn(event: Pick<MarketEvent, "crisis" | "effects"> | undefined, turn: Pick<TurnResult, "profitable" | "streak" | "metrics" | "venture">): LichTurn {
  const cashBefore = turn.venture.cash - turn.metrics.netCashFlow + turn.metrics.debtPaid - turn.metrics.eventCashDelta;
  const share = turn.metrics.netCashFlow / Math.max(cashBefore, 1);
  return {
    crisis: event?.crisis ?? false,
    hostile: event ? event.effects.some(effectIsHostile) : false,
    surge: turn.profitable && (share >= SURGE_CASH_SHARE || turn.streak >= SURGE_STREAK),
  };
}

export type BossPhase = "attacking" | "thresholdsMet" | "defeated" | "playerFailed";

/** Boss face per phase: roar, crack under pressure, shatter in defeat, gloat on the player's failure. */
export function bossExpression(phase: BossPhase): Expression {
  switch (phase) {
    case "attacking":
      return "menacing";
    case "thresholdsMet":
      return "panicked";
    case "defeated":
      return "defeated";
    case "playerFailed":
      return "triumphant";
    default: {
      const never: never = phase;
      throw new Error(`Unknown boss phase ${String(never)}`);
    }
  }
}

/**
 * Phase from the live battle. The intro is always the opening roar. During the dilemma, every
 * threshold met cracks the boss. The result step decides between defeat and gloating.
 */
export function bossPhase(step: BossStep, liveMet: readonly boolean[]): BossPhase {
  if (step.kind === "result") return step.outcome.victory ? "defeated" : "playerFailed";
  if (step.kind === "intro") return "attacking";
  return liveMet.length > 0 && liveMet.every(Boolean) ? "thresholdsMet" : "attacking";
}

/** Readable word for the face, used in aria-labels and captions. */
export const EXPRESSION_WORD: Readonly<Record<Expression, string>> = {
  calm: "calm",
  scheming: "scheming",
  triumphant: "triumphant",
  panicked: "panicked",
  menacing: "menacing",
  defeated: "defeated",
};

/** Founder face on the Post-Mortem and the Founder Card: dead on Final Death, proud on silver or gold, steady on bronze. */
export function founderCardExpression(outcome: RunOutcome): Expression {
  if (outcome.kind === "finalDeath") return "defeated";
  return outcome.tier === "bronze" ? "calm" : "triumphant";
}
