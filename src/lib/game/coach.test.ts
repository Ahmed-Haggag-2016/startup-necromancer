import { describe, expect, it } from "vitest";
import { getClass } from "@/data/classes";
import { createVenture } from "./reducer";
import { coachTip } from "./coach";
import type { TurnMetrics, Venture } from "./types";

function healthy(): Venture {
  return { ...createVenture(getClass("ghostSaas").start), price: 100, grossMargin: 0.8, baseChurn: 0.05, cac: 50 };
}

function metrics(over: Partial<TurnMetrics>): TurnMetrics {
  return {
    revenue: 0, cogs: 0, grossProfit: 0, opex: 0, interest: 0, netCashFlow: 0, lifeDrain: 0,
    runway: { kind: "undying" }, ltv: 0, cac: 50, ltvToCac: 0, churn: 0.05, newCustomers: 0,
    churnedCustomers: 0, debtPaid: 0, eventCashDelta: 0, ...over,
  };
}

describe("coachTip", () => {
  it("warns about low runway first", () => {
    const tip = coachTip({ ...healthy(), cac: 5000 }, metrics({ runway: { kind: "finite", months: 1.5 } }));
    expect(tip.rule).toBe("runway");
    expect(tip.text).toContain("1.5 months");
  });
  it("flags bad LTV:CAC from the real formula", () => {
    // LTV = 100 * 0.8 / 0.05 = 1600; CAC 1000 gives 1.6:1
    const tip = coachTip({ ...healthy(), cac: 1000 }, null);
    expect(tip.rule).toBe("ltvToCac");
    expect(tip.text).toContain("1.6:1");
  });
  it("flags high churn when the ratio is fine", () => {
    // LTV = 80 / 0.15 = 533; CAC 50 gives 10.7:1
    const tip = coachTip(healthy(), metrics({ churn: 0.15, runway: { kind: "finite", months: 9 } }));
    expect(tip.rule).toBe("churn");
    expect(tip.text).toContain("15.0%");
  });
  it("praises a healthy venture", () => {
    expect(coachTip(healthy(), metrics({ runway: { kind: "finite", months: 9 } })).rule).toBe("healthy");
    expect(coachTip(healthy(), null).rule).toBe("healthy");
  });
  it("ignores undying runway", () => {
    expect(coachTip(healthy(), metrics({ runway: { kind: "undying" } })).rule).toBe("healthy");
  });
});
