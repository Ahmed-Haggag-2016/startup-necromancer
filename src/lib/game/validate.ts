import { BOSSES } from "@/data/bosses";
import { getEvent } from "@/data/events";
import { getCard } from "@/data/grimoire";
import { getRelic } from "@/data/relics";
import { getRitual } from "@/data/rituals";
import { PRICE_MAX_FACTOR, PRICE_MIN_FACTOR } from "@/lib/economics";
import {
  PILLARS,
  type Allocation,
  type PillarXp,
  type RunwayValue,
  type TurnDecision,
  type TurnMetrics,
  type TurnRequest,
  type TurnResponse,
  type TurnResult,
  type Venture,
} from "./types";

export type UnknownRecord = Record<string, unknown>;

export function isRecord(x: unknown): x is UnknownRecord {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

export function isNum(x: unknown): x is number {
  return typeof x === "number" && Number.isFinite(x);
}

export function isInt(x: unknown): x is number {
  return isNum(x) && Number.isInteger(x);
}

export function isStringArray(x: unknown): x is readonly string[] {
  return Array.isArray(x) && x.every((i) => typeof i === "string");
}

function numbersIn(r: UnknownRecord, keys: readonly string[]): boolean {
  return keys.every((k) => isNum(r[k]));
}

const VENTURE_KEYS = [
  "cash", "debt", "customers", "price", "grossMargin", "baseChurn", "cac",
  "fixedCosts", "rdBurn", "interestRate", "elasticity", "morale", "productQuality",
  "volumeMultiplier", "manaCap", "mrr", "refPrice", "refCustomers", "demandFactor",
  "demandMonthsLeft",
] as const;

export function isVenture(x: unknown): x is Venture {
  if (!isRecord(x) || !numbersIn(x, VENTURE_KEYS)) return false;
  const v = x as unknown as Venture;
  return (
    v.customers >= 0 && v.debt >= 0 && v.price > 0 && v.refPrice > 0 &&
    v.grossMargin >= 0 && v.grossMargin <= 1 && v.morale >= 0 && v.morale <= 100 &&
    v.productQuality >= 0 && v.productQuality <= 100 && v.baseChurn >= 0 &&
    v.demandFactor > 0 && v.manaCap >= 0
  );
}

export function isAllocation(x: unknown): x is Allocation {
  if (!isRecord(x)) return false;
  const keys = ["rd", "marketing", "wellness", "debt"] as const;
  if (!keys.every((k) => isInt(x[k]) && (x[k] as number) >= 0 && (x[k] as number) <= 100)) {
    return false;
  }
  return keys.reduce((s, k) => s + (x[k] as number), 0) === 100;
}

export function isDecision(x: unknown, refPrice?: number): x is TurnDecision {
  if (!isRecord(x) || !isNum(x.price) || x.price <= 0 || !isAllocation(x.allocation)) {
    return false;
  }
  if (refPrice !== undefined) {
    if (x.price < refPrice * PRICE_MIN_FACTOR - 1e-9) return false;
    if (x.price > refPrice * PRICE_MAX_FACTOR + 1e-9) return false;
  }
  if (x.ritualId === null) return true;
  return typeof x.ritualId === "string" && getRitual(x.ritualId) !== undefined;
}

function knownCards(x: unknown): x is readonly string[] {
  return isStringArray(x) && x.every((c) => getCard(c) !== undefined);
}

function knownRelics(x: unknown): x is readonly string[] {
  return isStringArray(x) && x.every((r) => getRelic(r) !== undefined);
}

export function isTurnRequest(x: unknown): x is TurnRequest {
  if (!isRecord(x)) return false;
  if (!isInt(x.seed) || !isInt(x.month) || x.month < 1 || x.month > 12) return false;
  if (!isInt(x.streak) || x.streak < 0 || x.streak > 12) return false;
  if (!isVenture(x.venture)) return false;
  if (!isDecision(x.decision, x.venture.refPrice)) return false;
  return knownRelics(x.relics) && knownCards(x.collectedCards);
}

function isRunway(x: unknown): x is RunwayValue {
  if (!isRecord(x)) return false;
  if (x.kind === "undying") return true;
  return x.kind === "finite" && isNum(x.months) && x.months >= 0;
}

const METRIC_KEYS = [
  "revenue", "cogs", "grossProfit", "opex", "interest", "netCashFlow", "lifeDrain",
  "ltv", "cac", "ltvToCac", "churn", "newCustomers", "churnedCustomers", "debtPaid",
  "eventCashDelta",
] as const;

export function isTurnMetrics(x: unknown): x is TurnMetrics {
  return isRecord(x) && numbersIn(x, METRIC_KEYS) && isRunway(x.runway);
}

export function isPillarXp(x: unknown): x is PillarXp {
  return isRecord(x) && PILLARS.every((p) => isNum(x[p]) && (x[p] as number) >= 0);
}

export function isTurnResult(x: unknown): x is TurnResult {
  if (!isRecord(x)) return false;
  if (!isInt(x.month) || x.month < 1 || x.month > 12) return false;
  if (!isVenture(x.venture) || !isTurnMetrics(x.metrics)) return false;
  if (typeof x.profitable !== "boolean" || !isInt(x.streak) || !isNum(x.comboMultiplier)) {
    return false;
  }
  if (typeof x.eventId !== "string" || getEvent(x.eventId) === undefined) return false;
  if (x.awardedCard !== null && !(typeof x.awardedCard === "string" && getCard(x.awardedCard))) {
    return false;
  }
  if (
    x.unlockedRelic !== null &&
    !(typeof x.unlockedRelic === "string" && getRelic(x.unlockedRelic))
  ) {
    return false;
  }
  return isPillarXp(x.xpGain) && typeof x.narrative === "string";
}

export function isTurnResponse(x: unknown): x is TurnResponse {
  if (!isRecord(x)) return false;
  if (x.mode !== "offline" && x.mode !== "oracle") return false;
  return isTurnResult(x.result);
}

export function isBossId(x: unknown): x is string {
  return typeof x === "string" && BOSSES.some((b) => b.id === x);
}
