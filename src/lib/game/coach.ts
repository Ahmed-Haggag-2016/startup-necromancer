import { ltv, ltvToCac, runwayMonths } from "@/lib/economics";
import type { TurnMetrics, Venture } from "./types";

export type CoachRule = "runway" | "ltvToCac" | "churn" | "healthy";

export interface CoachTip {
  readonly rule: CoachRule;
  /** One plain sentence naming the single best move this month. */
  readonly text: string;
}

export const COACH_RUNWAY_MONTHS = 3;
export const COACH_MIN_LTV_CAC = 3;
export const COACH_MAX_CHURN = 0.1;

/**
 * The single best action this month. Pure. Checks run in priority order: a dying
 * vault beats a leaky funnel, which beats churn. `last` is the previous month's
 * metrics (null in month 1, where churn comes from the venture itself).
 */
export function coachTip(venture: Venture, last: TurnMetrics | null): CoachTip {
  const churn = last ? last.churn : venture.baseChurn;
  const ratio = ltvToCac(ltv(venture.price, venture.grossMargin, churn), venture.cac);

  if (last) {
    const months = runwayMonths(last.runway);
    if (Number.isFinite(months) && months < COACH_RUNWAY_MONTHS) {
      return {
        rule: "runway",
        text: `Only ${months.toFixed(1)} months of runway (cash / net burn) remain. Shift mana away from marketing to slow the Life Drain, and nudge price up only if the slider preview shows demand holding.`,
      };
    }
  }
  if (ratio < COACH_MIN_LTV_CAC) {
    return {
      rule: "ltvToCac",
      text: `Each customer returns only ${ratio.toFixed(1)}:1 on acquisition cost (LTV:CAC). Lift price or trim marketing until it reaches 3:1.`,
    };
  }
  if (churn > COACH_MAX_CHURN) {
    return {
      rule: "churn",
      text: `Churn is ${(churn * 100).toFixed(1)}% a month, which shrinks LTV. Put mana into Wellness and R&D to keep customers.`,
    };
  }
  return {
    rule: "healthy",
    text: "The economics are healthy. Pour mana into marketing to grow while LTV:CAC stays above 3:1.",
  };
}
