import { runwayMonths } from "@/lib/economics";
import type { BossThreshold, TriggerMetric, TurnMetrics, Venture } from "./types";

/** Reads a numeric metric for trigger/threshold checks. Undying runway is Infinity. */
export function metricValue(
  metric: TriggerMetric | "mrr",
  venture: Venture,
  metrics: TurnMetrics,
): number {
  switch (metric) {
    case "runway":
      return runwayMonths(metrics.runway);
    case "ltvToCac":
      return metrics.ltvToCac;
    case "churn":
      return metrics.churn;
    case "morale":
      return venture.morale;
    case "cash":
      return venture.cash;
    case "debt":
      return venture.debt;
    case "grossMargin":
      return venture.grossMargin;
    case "mrr":
      return venture.mrr;
    default: {
      const never: never = metric;
      throw new Error(`Unknown metric ${String(never)}`);
    }
  }
}

export function thresholdMet(
  threshold: BossThreshold,
  venture: Venture,
  metrics: TurnMetrics,
): boolean {
  const v = metricValue(threshold.metric, venture, metrics);
  return threshold.op === "gte" ? v >= threshold.value : v <= threshold.value;
}
