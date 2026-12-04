import {
  MAX_CHURN,
  MAX_VIRAL,
  MIN_CHURN,
  MORALE_DECAY,
  QUALITY_DECAY,
  RD_SCALE,
  WELLNESS_SCALE,
} from "./constants";
import { clamp } from "./unitEconomics";
import type { RunwayValue } from "@/lib/game/types";

export function interest(debt: number, monthlyRate: number): number {
  return Math.max(0, debt) * Math.max(0, monthlyRate);
}

/** Net cash flow = gross profit - opex - interest. */
export function netCashFlow(grossProfitValue: number, opex: number, interestValue: number): number {
  return grossProfitValue - opex - interestValue;
}

/** Life Drain (net burn) = max(0, -net cash flow). */
export function lifeDrain(netCash: number): number {
  return Math.max(0, -netCash);
}

/** Runway = cash / net burn. Zero burn returns "undying". */
export function runway(cash: number, burn: number): RunwayValue {
  if (burn <= 0) return { kind: "undying" };
  return { kind: "finite", months: Math.max(0, cash) / burn };
}

export function runwayMonths(value: RunwayValue): number {
  return value.kind === "undying" ? Number.POSITIVE_INFINITY : value.months;
}

export interface ChurnInputs {
  readonly baseChurn: number;
  readonly quality: number;
  readonly morale: number;
  readonly price: number;
  readonly refPrice: number;
}

/** Effective churn: quality lowers it, low morale and price hikes raise it. */
export function effectiveChurn(inputs: ChurnInputs): number {
  const priceStress =
    inputs.refPrice > 0 ? Math.max(0, inputs.price / inputs.refPrice - 1) * 0.02 : 0;
  const raw =
    inputs.baseChurn -
    0.0003 * (inputs.quality - 50) +
    0.0004 * (50 - inputs.morale) +
    priceStress;
  return clamp(raw, MIN_CHURN, MAX_CHURN);
}

/** Heavy spend (spendIntensity > 1) pays a diminishing-returns premium on CAC. */
export function effectiveCac(cac: number, spendIntensity: number): number {
  return Math.max(0, cac) * (1 + 0.15 * Math.max(0, spendIntensity - 1));
}

/** Word-of-mouth multiplier from product quality, 1 to 1 + MAX_VIRAL. */
export function viralFactor(quality: number): number {
  return 1 + clamp(quality / 100, 0, 1) * MAX_VIRAL;
}

/** New customers = marketing spend / effective CAC x viral factor. */
export function newCustomers(marketingSpend: number, effCac: number, viral: number): number {
  if (marketingSpend <= 0 || effCac <= 0) return 0;
  return (marketingSpend / effCac) * viral;
}

export function productivity(morale: number): number {
  return 0.6 + (0.4 * clamp(morale, 0, 100)) / 100;
}

export function qualityAfter(quality: number, rdSpend: number, morale: number): number {
  const gain = (Math.max(0, rdSpend) / RD_SCALE) * productivity(morale);
  return clamp(quality + gain - QUALITY_DECAY, 0, 100);
}

export function moraleAfter(morale: number, wellnessSpend: number, floor: number): number {
  const gain = Math.max(0, wellnessSpend) / WELLNESS_SCALE;
  return clamp(morale + gain - MORALE_DECAY, floor, 100);
}
