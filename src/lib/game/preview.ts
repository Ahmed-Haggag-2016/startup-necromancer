import {
  clampPrice,
  demandRatio,
  effectiveChurn,
  grossProfit,
  interest,
  lifeDrain,
  ltv,
  ltvToCac,
  netCashFlow,
  revenue,
  runway,
} from "@/lib/economics";
import type { RunwayValue, TurnResult, Venture } from "./types";

export interface PricePreview {
  readonly demandChangePct: number;
  readonly customers: number;
  readonly mrr: number;
  readonly grossProfit: number;
}

/** Live elasticity preview for the pricing slider, using the pure economics functions. */
export function previewPrice(v: Venture, price: number): PricePreview {
  const p = clampPrice(price, v.refPrice);
  const ratio = demandRatio(v.price, p, v.elasticity);
  const customers = Math.round(v.customers * ratio);
  const mrr = revenue(customers, p);
  return {
    demandChangePct: (ratio - 1) * 100,
    customers,
    mrr,
    grossProfit: grossProfit(mrr, v.grossMargin),
  };
}

export interface Vitals {
  readonly lifeDrain: number;
  readonly netCashFlow: number;
  readonly runway: RunwayValue;
  readonly ltvToCac: number;
}

/** Vitals for the HUD: last turn's real metrics, or a no-spend baseline before turn 1. */
export function vitals(v: Venture, last: TurnResult | undefined): Vitals {
  if (last) {
    return {
      lifeDrain: last.metrics.lifeDrain,
      netCashFlow: last.metrics.netCashFlow,
      runway: runway(v.cash, last.metrics.lifeDrain),
      ltvToCac: last.metrics.ltvToCac,
    };
  }
  const gp = grossProfit(revenue(v.customers, v.price), v.grossMargin);
  const net = netCashFlow(gp, v.fixedCosts + v.rdBurn, interest(v.debt, v.interestRate));
  const churn = effectiveChurn({
    baseChurn: v.baseChurn,
    quality: v.productQuality,
    morale: v.morale,
    price: v.price,
    refPrice: v.refPrice,
  });
  return {
    lifeDrain: lifeDrain(net),
    netCashFlow: net,
    runway: runway(v.cash, lifeDrain(net)),
    ltvToCac: ltvToCac(ltv(v.price, v.grossMargin, churn), v.cac),
  };
}
