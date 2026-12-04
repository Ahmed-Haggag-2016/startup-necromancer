import { describe, expect, it } from "vitest";
import {
  MIN_CHURN,
  NO_CAC_RATIO,
  cacPaybackMonths,
  clampChurn,
  clampPrice,
  demandChange,
  demandCustomers,
  effectiveChurn,
  effectiveCac,
  grossProfit,
  interest,
  lifeDrain,
  ltv,
  ltvToCac,
  netCashFlow,
  newCustomers,
  revenue,
  runway,
  runwayMonths,
  viralFactor,
} from "./index";

describe("unit economics", () => {
  it("computes revenue and gross profit", () => {
    expect(revenue(100, 60)).toBe(6000);
    expect(grossProfit(6000, 0.8)).toBeCloseTo(4800);
    expect(revenue(0, 60)).toBe(0);
  });

  it("computes LTV = ARPU x GM / churn", () => {
    expect(ltv(60, 0.8, 0.1)).toBeCloseTo(480);
  });

  it("clamps zero churn to the documented minimum", () => {
    expect(clampChurn(0)).toBe(MIN_CHURN);
    expect(clampChurn(-1)).toBe(MIN_CHURN);
    expect(Number.isFinite(ltv(60, 0.8, 0))).toBe(true);
    expect(ltv(60, 0.8, 0)).toBeCloseTo((60 * 0.8) / MIN_CHURN);
  });

  it("computes LTV:CAC and handles zero CAC without NaN", () => {
    expect(ltvToCac(480, 120)).toBeCloseTo(4);
    expect(ltvToCac(480, 0)).toBe(NO_CAC_RATIO);
    expect(ltvToCac(0, 0)).toBe(0);
    expect(Number.isNaN(ltvToCac(0, 0))).toBe(false);
  });

  it("computes CAC payback", () => {
    expect(cacPaybackMonths(96, 60, 0.8)).toBeCloseTo(2);
    expect(cacPaybackMonths(96, 0, 0.8)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("cash flow", () => {
  it("computes net cash flow, drain and interest", () => {
    expect(interest(100000, 0.01)).toBe(1000);
    expect(netCashFlow(10000, 8000, 500)).toBe(1500);
    expect(lifeDrain(-4000)).toBe(4000);
    expect(lifeDrain(2000)).toBe(0);
  });

  it("runway = cash / burn and is undying with zero burn", () => {
    expect(runway(60000, 20000)).toEqual({ kind: "finite", months: 3 });
    expect(runway(60000, 0)).toEqual({ kind: "undying" });
    expect(runwayMonths(runway(60000, 0))).toBe(Number.POSITIVE_INFINITY);
    expect(runwayMonths(runway(60000, 20000))).toBe(3);
  });

  it("handles zero customers in new customer math", () => {
    expect(newCustomers(0, 100, 1)).toBe(0);
    expect(newCustomers(1000, 0, 1)).toBe(0);
    expect(newCustomers(1000, 100, 1.2)).toBeCloseTo(12);
  });

  it("effective churn is clamped and responds to morale and price", () => {
    const base = { baseChurn: 0.05, quality: 50, morale: 50, price: 10, refPrice: 10 };
    expect(effectiveChurn(base)).toBeCloseTo(0.05);
    expect(effectiveChurn({ ...base, morale: 10 })).toBeGreaterThan(0.05);
    expect(effectiveChurn({ ...base, price: 20 })).toBeGreaterThan(0.05);
    expect(effectiveChurn({ ...base, baseChurn: -1 })).toBe(MIN_CHURN);
    expect(effectiveChurn({ ...base, baseChurn: 5 })).toBe(0.35);
  });

  it("CAC rises with heavy spend and viral factor rises with quality", () => {
    expect(effectiveCac(100, 1)).toBe(100);
    expect(effectiveCac(100, 3)).toBeGreaterThan(100);
    expect(viralFactor(100)).toBeGreaterThan(viralFactor(0));
  });
});

describe("demand elasticity", () => {
  it("demand falls monotonically as price rises", () => {
    let last = Infinity;
    for (const p of [6, 8, 10, 12, 15, 20]) {
      const c = demandCustomers(1000, 10, p, 1.4);
      expect(c).toBeLessThan(last);
      last = c;
    }
  });

  it("is unit-elastic at e = 1 and flat at e = 0", () => {
    expect(demandCustomers(1000, 10, 20, 1) * 20).toBeCloseTo(1000 * 10);
    expect(demandCustomers(1000, 10, 20, 0)).toBeCloseTo(1000);
  });

  it("reports percent change and clamps price bounds", () => {
    expect(demandChange(10, 12, 1.5)).toBeLessThan(0);
    expect(demandChange(10, 8, 1.5)).toBeGreaterThan(0);
    expect(clampPrice(1, 10)).toBe(4);
    expect(clampPrice(100, 10)).toBe(25);
  });
});
