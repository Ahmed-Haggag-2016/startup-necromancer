import { EVENTS } from "@/data/events";
import { getRelic, RELICS } from "@/data/relics";
import { getRitual } from "@/data/rituals";
import { getCard } from "@/data/grimoire";
import {
  clamp,
  clampPrice,
  cogs,
  demandRatio,
  effectiveCac,
  effectiveChurn,
  grossProfit,
  interest,
  lifeDrain,
  ltv,
  ltvToCac,
  moraleAfter,
  netCashFlow,
  newCustomers,
  qualityAfter,
  revenue,
  runway,
  runwayMonths,
  viralFactor,
} from "@/lib/economics";
import { comboMultiplier, nextStreak } from "./combo";
import { metricValue } from "./metrics";
import { mixSeed, mulberry32, pick } from "./rng";
import type {
  CardId,
  EventEffect,
  MarketEvent,
  Pillar,
  PillarXp,
  Relic,
  RelicId,
  TurnMetrics,
  TurnRequest,
  TurnResult,
  Venture,
} from "./types";
import { assertNever } from "./types";

interface Mods {
  readonly churnMult: number;
  readonly cacMult: number;
  readonly marginBonus: number;
  readonly interestMult: number;
  readonly moraleFloor: number;
  readonly xpMult: number;
}

export function relicMods(relicIds: readonly RelicId[]): Mods {
  let m: Mods = {
    churnMult: 1,
    cacMult: 1,
    marginBonus: 0,
    interestMult: 1,
    moraleFloor: 0,
    xpMult: 1,
  };
  for (const id of relicIds) {
    const relic = getRelic(id);
    if (!relic) continue;
    const mod = relic.modifier;
    switch (mod.kind) {
      case "churnMultiplier":
        m = { ...m, churnMult: m.churnMult * mod.factor };
        break;
      case "cacMultiplier":
        m = { ...m, cacMult: m.cacMult * mod.factor };
        break;
      case "marginBonus":
        m = { ...m, marginBonus: m.marginBonus + mod.amount };
        break;
      case "interestMultiplier":
        m = { ...m, interestMult: m.interestMult * mod.factor };
        break;
      case "moraleFloor":
        m = { ...m, moraleFloor: Math.max(m.moraleFloor, mod.value) };
        break;
      case "xpMultiplier":
        m = { ...m, xpMult: m.xpMult * mod.factor };
        break;
      default:
        assertNever(mod);
    }
  }
  return m;
}

/** Applies one effect to a venture. Pure. */
export function applyEffect(v: Venture, effect: EventEffect): Venture {
  switch (effect.kind) {
    case "cashDelta":
      return { ...v, cash: v.cash + effect.amount };
    case "demandMultiplier":
      return { ...v, demandFactor: effect.factor, demandMonthsLeft: effect.months };
    case "churnDelta":
      return { ...v, baseChurn: Math.max(0.005, v.baseChurn + effect.amount) };
    case "cacMultiplier":
      return { ...v, cac: v.cac * effect.factor };
    case "moraleDelta":
      return { ...v, morale: clamp(v.morale + effect.amount, 0, 100) };
    case "marginDelta":
      return { ...v, grossMargin: clamp(v.grossMargin + effect.amount, 0.05, 0.95) };
    case "interestDelta":
      return { ...v, interestRate: Math.max(0, v.interestRate + effect.amount) };
    default:
      return assertNever(effect);
  }
}

function eligible(
  event: MarketEvent,
  month: number,
  v: Venture,
  metrics: TurnMetrics,
): boolean {
  const t = event.trigger;
  switch (t.kind) {
    case "always":
      return true;
    case "monthRange":
      return month >= t.from && month <= t.to;
    case "metricBelow":
      return metricValue(t.metric, v, metrics) < t.value;
    case "metricAbove":
      return metricValue(t.metric, v, metrics) > t.value;
    default:
      return assertNever(t);
  }
}

/** Picks the Market Lich event deterministically, preferring unseen cards. */
export function selectEvent(
  seed: number,
  month: number,
  v: Venture,
  metrics: TurnMetrics,
  collected: readonly CardId[],
): MarketEvent {
  const rand = mulberry32(mixSeed(seed, month, 101));
  const ok = EVENTS.filter((e) => eligible(e, month, v, metrics));
  const pool = ok.length > 0 ? ok : EVENTS;
  const fresh = pool.filter((e) => !collected.includes(e.cardId));
  return pick(fresh.length > 0 ? fresh : pool, rand);
}

function relicUnlocked(relic: Relic, cards: readonly CardId[]): boolean {
  const u = relic.unlock;
  switch (u.kind) {
    case "cardSet":
      return u.cards.every((c) => cards.includes(c));
    case "pillarCards":
      return (
        cards.filter((c) => getCard(c)?.pillar === u.pillar).length >= u.count
      );
    case "bossVictory":
      return false;
    default:
      return assertNever(u);
  }
}

export function checkRelicUnlock(
  cards: readonly CardId[],
  owned: readonly RelicId[],
): RelicId | null {
  const found = RELICS.find((r) => !owned.includes(r.id) && relicUnlocked(r, cards));
  return found ? found.id : null;
}

function decrementDemand(v: Venture): Venture {
  if (v.demandMonthsLeft <= 0) return { ...v, demandFactor: 1, demandMonthsLeft: 0 };
  const left = v.demandMonthsLeft - 1;
  return { ...v, demandMonthsLeft: left, demandFactor: left > 0 ? v.demandFactor : 1 };
}

/** The deterministic turn pipeline. Same request always yields the same result. */
export function simulateTurn(req: TurnRequest): TurnResult {
  const mods = relicMods(req.relics);
  const { decision } = req;
  let v: Venture = req.venture;

  // 1. Ritual effects and cost.
  const ritual = decision.ritualId ? getRitual(decision.ritualId) : undefined;
  let ritualCost = 0;
  if (ritual) {
    ritualCost = ritual.cost;
    for (const eff of ritual.effects) v = applyEffect(v, eff);
  }

  // 2. Mana Pool and allocation. Debt channel is capped by outstanding debt.
  const price = clampPrice(decision.price, v.refPrice);
  const pool = Math.max(0, Math.min(v.cash, v.manaCap));
  const share = (pct: number): number => (pool * pct) / 100;
  const rdSpend = share(decision.allocation.rd);
  const mktSpend = share(decision.allocation.marketing);
  const wellSpend = share(decision.allocation.wellness);
  const debtPaid = Math.min(v.debt, share(decision.allocation.debt));

  // 3. Customers: price response, acquisition, churn.
  const afterPrice = v.customers * demandRatio(v.price, price, v.elasticity);
  const margin = clamp(v.grossMargin + mods.marginBonus, 0.05, 0.95);
  const churn = clamp(
    effectiveChurn({
      baseChurn: v.baseChurn,
      quality: v.productQuality,
      morale: v.morale,
      price,
      refPrice: v.refPrice,
    }) * mods.churnMult,
    0.005,
    0.35,
  );
  const baseCac = v.cac * mods.cacMult;
  const intensity = baseCac > 0 ? mktSpend / (baseCac * Math.max(1, v.customers * 0.1)) : 0;
  const effCac = effectiveCac(baseCac, intensity);
  const acquired = Math.round(
    newCustomers(mktSpend, effCac, viralFactor(v.productQuality)) * v.demandFactor,
  );
  const churned = Math.round(afterPrice * churn);
  const billable = Math.round(afterPrice);
  const customersAfter = Math.max(0, billable + acquired - churned);

  // 4. Cash flow.
  const rev = revenue(billable, price);
  const gp = grossProfit(rev, margin);
  const opex =
    v.fixedCosts + v.rdBurn + rdSpend + mktSpend + wellSpend + ritualCost;
  const intr = interest(v.debt, v.interestRate * mods.interestMult);
  const net = netCashFlow(gp, opex, intr);
  const drain = lifeDrain(net);

  // 5. Update venture state.
  let next: Venture = {
    ...decrementDemand(v),
    price,
    customers: customersAfter,
    mrr: revenue(customersAfter, price),
    cash: v.cash + net - debtPaid,
    debt: v.debt - debtPaid,
    productQuality: qualityAfter(v.productQuality, rdSpend, v.morale),
    morale: moraleAfter(v.morale, wellSpend, mods.moraleFloor),
  };
  const unitLtv = ltv(price, margin, churn);
  const metricsBase: TurnMetrics = {
    revenue: rev,
    cogs: cogs(rev, margin),
    grossProfit: gp,
    opex,
    interest: intr,
    netCashFlow: net,
    lifeDrain: drain,
    runway: runway(next.cash, drain),
    ltv: unitLtv,
    cac: effCac,
    ltvToCac: ltvToCac(unitLtv, effCac),
    churn,
    newCustomers: acquired,
    churnedCustomers: churned,
    debtPaid,
    eventCashDelta: 0,
  };

  // 6. Market Lich event.
  const event = selectEvent(req.seed, req.month, next, metricsBase, req.collectedCards);
  const cashBeforeEvent = next.cash;
  for (const eff of event.effects) next = applyEffect(next, eff);
  const eventCashDelta = next.cash - cashBeforeEvent;
  const metrics: TurnMetrics = {
    ...metricsBase,
    runway: runway(next.cash, drain),
    eventCashDelta,
  };

  // 7. Streak, XP, cards, relics.
  const profitable = net > 0;
  const streak = nextStreak(req.streak, profitable);
  const mult = comboMultiplier(streak);
  const awardedCard = req.collectedCards.includes(event.cardId) ? null : event.cardId;
  const allCards = awardedCard ? [...req.collectedCards, awardedCard] : req.collectedCards;
  const unlockedRelic = checkRelicUnlock(allCards, req.relics);

  const runwayOk = runwayMonths(metrics.runway) >= 6;
  const base: Record<Pillar, number> = {
    strategy: 10 + (customersAfter > req.venture.customers ? 20 : 0),
    pricing: 10 + (profitable ? 20 : 0),
    marketing: 10 + (metrics.ltvToCac >= 3 ? 20 : 0),
    finance: 10 + (runwayOk ? 20 : 0),
    operations: 10 + (next.morale >= 60 ? 20 : 0),
    negotiation: 5,
  };
  base[event.pillar] += 25;
  const xpGain: Record<Pillar, number> = { ...base };
  (Object.keys(xpGain) as Pillar[]).forEach((p) => {
    xpGain[p] = Math.round(base[p] * mult * mods.xpMult);
  });
  const xp: PillarXp = xpGain;

  return {
    month: req.month,
    venture: next,
    metrics,
    profitable,
    streak,
    comboMultiplier: mult,
    eventId: event.id,
    awardedCard,
    unlockedRelic,
    xpGain: xp,
    narrative: event.narrative,
  };
}
