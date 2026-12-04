// NOTE: tools/necromancer-mcp/server.mjs mirrors these formulas; update it and its test when they change.
import { MIN_CHURN, NO_CAC_RATIO } from "./constants";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Soul Income (MRR) = customers x ARPU. */
export function revenue(customers: number, arpu: number): number {
  return Math.max(0, customers) * Math.max(0, arpu);
}

export function grossProfit(rev: number, grossMargin: number): number {
  return rev * clamp(grossMargin, 0, 1);
}

export function cogs(rev: number, grossMargin: number): number {
  return rev - grossProfit(rev, grossMargin);
}

/** Churn is clamped to MIN_CHURN so LTV stays finite. */
export function clampChurn(churn: number): number {
  return Math.max(MIN_CHURN, Number.isFinite(churn) ? churn : MIN_CHURN);
}

/** LTV = ARPU x gross margin / churn. */
export function ltv(arpu: number, grossMargin: number, churn: number): number {
  return (Math.max(0, arpu) * clamp(grossMargin, 0, 1)) / clampChurn(churn);
}

/** LTV:CAC. CAC <= 0 returns the NO_CAC_RATIO sentinel (or 0 when LTV is 0). */
export function ltvToCac(ltvValue: number, cac: number): number {
  if (ltvValue <= 0) return 0;
  if (cac <= 0) return NO_CAC_RATIO;
  return Math.min(NO_CAC_RATIO, ltvValue / cac);
}

/** Months of gross profit per customer needed to recover CAC. */
export function cacPaybackMonths(cac: number, arpu: number, grossMargin: number): number {
  const monthlyProfit = Math.max(0, arpu) * clamp(grossMargin, 0, 1);
  if (monthlyProfit <= 0) return Number.POSITIVE_INFINITY;
  return Math.max(0, cac) / monthlyProfit;
}

export function formatRatio(ratio: number): string {
  if (ratio >= NO_CAC_RATIO) return "No CAC";
  return `${ratio.toFixed(1)}:1`;
}
