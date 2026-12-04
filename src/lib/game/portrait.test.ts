import { describe, expect, it } from "vitest";
import { NO_CAC_RATIO } from "@/lib/economics";
import {
  bossExpression,
  bossPhase,
  effectIsHostile,
  founderCardExpression,
  founderExpression,
  lichExpression,
  lichTurn,
  type FounderVitals,
} from "./portrait";
import type { BossOutcome, EventEffect, TurnMetrics } from "./types";

const calm: FounderVitals = {
  cashFlow: 0,
  ltvToCac: 1.5,
  runway: { kind: "finite", months: 8 },
  sanity: 60,
  comboStreak: 0,
  interacting: false,
  bankrupt: false,
};

describe("founderExpression", () => {
  it("is calm in steady early months", () => {
    expect(founderExpression(calm)).toBe("calm");
  });
  it("is triumphant on positive cash flow, LTV:CAC of 3 or a combo", () => {
    expect(founderExpression({ ...calm, cashFlow: 1 })).toBe("triumphant");
    expect(founderExpression({ ...calm, ltvToCac: 3 })).toBe("triumphant");
    expect(founderExpression({ ...calm, ltvToCac: 2.99 })).toBe("calm");
    expect(founderExpression({ ...calm, comboStreak: 2 })).toBe("triumphant");
    expect(founderExpression({ ...calm, comboStreak: 1 })).toBe("calm");
    expect(founderExpression({ ...calm, ltvToCac: 1.5, comboStreak: 0 })).toBe("calm");
  });
  it("is never triumphant in a month with negative cash flow", () => {
    expect(founderExpression({ ...calm, cashFlow: -11528, ltvToCac: 7 })).toBe("calm");
    expect(founderExpression({ ...calm, cashFlow: -1, comboStreak: 5 })).toBe("calm");
    expect(founderExpression({ ...calm, cashFlow: -1, ltvToCac: NO_CAC_RATIO })).toBe("calm");
    expect(founderExpression({ ...calm, cashFlow: 0, ltvToCac: 3 })).toBe("triumphant");
    expect(founderExpression({ ...calm, cashFlow: -1, ltvToCac: 7, interacting: true })).toBe("scheming");
    expect(founderExpression({ ...calm, cashFlow: -1, ltvToCac: 7, sanity: 10 })).toBe("panicked");
    expect(founderExpression({ ...calm, cashFlow: -1, ltvToCac: 7, bankrupt: true })).toBe("defeated");
  });
  it("treats the NO_CAC_RATIO sentinel as a strong ratio", () => {
    expect(founderExpression({ ...calm, ltvToCac: NO_CAC_RATIO })).toBe("triumphant");
  });
  it("is scheming while dragging a control", () => {
    expect(founderExpression({ ...calm, interacting: true })).toBe("scheming");
    expect(founderExpression({ ...calm, cashFlow: 50, interacting: true })).toBe("scheming");
  });
  it("panics under 3 months of runway or under 35% sanity", () => {
    expect(founderExpression({ ...calm, runway: { kind: "finite", months: 2.9 } })).toBe("panicked");
    expect(founderExpression({ ...calm, runway: { kind: "finite", months: 3 } })).toBe("calm");
    expect(founderExpression({ ...calm, sanity: 34 })).toBe("panicked");
    expect(founderExpression({ ...calm, sanity: 35 })).toBe("calm");
  });
  it("never panics about an undying runway", () => {
    expect(founderExpression({ ...calm, runway: { kind: "undying" } })).toBe("calm");
    expect(founderExpression({ ...calm, runway: { kind: "undying" }, cashFlow: 5 })).toBe("triumphant");
  });
  it("lets panic beat scheming and triumph, and bankruptcy beat panic", () => {
    const hot = { ...calm, cashFlow: 100, ltvToCac: 9, comboStreak: 5, interacting: true };
    expect(founderExpression({ ...hot, sanity: 10 })).toBe("panicked");
    expect(founderExpression({ ...hot, sanity: 10, bankrupt: true })).toBe("defeated");
    expect(founderExpression({ ...hot, bankrupt: true })).toBe("defeated");
  });
});

const crisis: Parameters<typeof lichTurn>[0] = { crisis: true, effects: [{ kind: "churnDelta", amount: 0.01 }] };
const boon: Parameters<typeof lichTurn>[0] = { crisis: false, effects: [{ kind: "churnDelta", amount: -0.01 }] };

function turnWith(net: number, over: { profitable?: boolean; streak?: number; cash?: number } = {}) {
  const metrics = { netCashFlow: net, debtPaid: 0, eventCashDelta: 0 } as TurnMetrics;
  return {
    profitable: over.profitable ?? net > 0,
    streak: over.streak ?? 0,
    metrics,
    venture: { cash: over.cash ?? 10000 } as never,
  };
}

describe("lichExpression", () => {
  it("is menacing for crises and hostile effects", () => {
    expect(lichExpression({ crisis: true, hostile: false, surge: false })).toBe("menacing");
    expect(lichExpression({ crisis: false, hostile: true, surge: false })).toBe("menacing");
  });
  it("is scheming for neutral or trade-off shifts", () => {
    expect(lichExpression({ crisis: false, hostile: false, surge: false })).toBe("scheming");
  });
  it("is panicked when the player surges, even against a crisis", () => {
    expect(lichExpression({ crisis: true, hostile: true, surge: true })).toBe("panicked");
  });
  it("derives the turn input from the event and the result", () => {
    expect(lichTurn(crisis, turnWith(-100))).toEqual({ crisis: true, hostile: true, surge: false });
    expect(lichTurn(boon, turnWith(100))).toEqual({ crisis: false, hostile: false, surge: false });
    expect(lichTurn(boon, turnWith(5000, { cash: 15000 })).surge).toBe(true);
    expect(lichTurn(boon, turnWith(100, { streak: 3 })).surge).toBe(true);
    expect(lichTurn(boon, turnWith(5000, { profitable: false, streak: 9 })).surge).toBe(false);
    expect(lichTurn(undefined, turnWith(0))).toEqual({ crisis: false, hostile: false, surge: false });
  });
  it("classifies every effect kind", () => {
    const hostile: EventEffect[] = [
      { kind: "cashDelta", amount: -1 },
      { kind: "moraleDelta", amount: -1 },
      { kind: "marginDelta", amount: -0.02 },
      { kind: "demandMultiplier", factor: 0.8, months: 2 },
      { kind: "churnDelta", amount: 0.01 },
      { kind: "interestDelta", amount: 0.01 },
      { kind: "cacMultiplier", factor: 1.2 },
    ];
    const kind: EventEffect[] = [
      { kind: "cashDelta", amount: 1 },
      { kind: "moraleDelta", amount: 1 },
      { kind: "marginDelta", amount: 0.02 },
      { kind: "demandMultiplier", factor: 1.2, months: 2 },
      { kind: "churnDelta", amount: -0.01 },
      { kind: "interestDelta", amount: -0.01 },
      { kind: "cacMultiplier", factor: 0.8 },
    ];
    for (const e of hostile) expect(effectIsHostile(e), e.kind).toBe(true);
    for (const e of kind) expect(effectIsHostile(e), e.kind).toBe(false);
  });
});

describe("bossExpression", () => {
  const outcome = (victory: boolean): BossOutcome => ({ victory, thresholdsMet: [victory], answer: victory ? "best" : "wrong", optionIndex: 0, xp: 0, relic: null });
  it("maps phases to faces", () => {
    expect(bossExpression("attacking")).toBe("menacing");
    expect(bossExpression("thresholdsMet")).toBe("panicked");
    expect(bossExpression("defeated")).toBe("defeated");
    expect(bossExpression("playerFailed")).toBe("triumphant");
  });
  it("derives the phase from the battle step and live thresholds", () => {
    expect(bossPhase({ kind: "intro" }, [true, false])).toBe("attacking");
    expect(bossPhase({ kind: "intro" }, [true, true])).toBe("attacking");
    expect(bossPhase({ kind: "dilemma", remainingMs: 1000 }, [true, true])).toBe("thresholdsMet");
    expect(bossPhase({ kind: "dilemma", remainingMs: 1000 }, [true, false])).toBe("attacking");
    expect(bossPhase({ kind: "dilemma", remainingMs: 1000 }, [])).toBe("attacking");
    expect(bossPhase({ kind: "result", outcome: outcome(true) }, [false])).toBe("defeated");
    expect(bossPhase({ kind: "result", outcome: outcome(false) }, [true])).toBe("playerFailed");
  });
});

describe("founderCardExpression", () => {
  it("is defeated on Final Death and proud on silver or gold", () => {
    expect(founderCardExpression({ kind: "finalDeath", month: 4 })).toBe("defeated");
    expect(founderCardExpression({ kind: "survived", tier: "gold" })).toBe("triumphant");
    expect(founderCardExpression({ kind: "survived", tier: "silver" })).toBe("triumphant");
    expect(founderCardExpression({ kind: "survived", tier: "bronze" })).toBe("calm");
  });
});
