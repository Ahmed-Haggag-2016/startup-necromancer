import { describe, expect, it } from "vitest";
import { explainTurn } from "./explain";
import { createDemoState } from "./reducer";
import type { TurnResult, Venture } from "./types";

function fixture(): { before: Venture; turn: TurnResult } {
  const s = createDemoState();
  const turn = s.history[s.history.length - 1];
  return { before: s.history[s.history.length - 2].venture, turn };
}

describe("explainTurn", () => {
  it("is deterministic and never uses em dashes", () => {
    const { before, turn } = fixture();
    const a = explainTurn(before, null, turn);
    expect(explainTurn(before, null, turn)).toEqual(a);
    expect(a.join(" ")).not.toContain("\u2014");
    expect(a[a.length - 1]).toMatch(/^Net cash flow [+-]\$/);
  });

  it("handles an unchanged price", () => {
    const { turn } = fixture();
    const steps = explainTurn({ ...turn.venture }, null, turn);
    expect(steps[0]).toMatch(/^You held price at \$/);
  });

  it("describes a price raise and a price cut with the percent", () => {
    const { turn } = fixture();
    const raised = explainTurn({ ...turn.venture, price: turn.venture.price / 1.2 }, null, turn);
    expect(raised[0]).toContain("raised price 20%");
    const cut = explainTurn({ ...turn.venture, price: turn.venture.price / 0.8 }, null, turn);
    expect(cut[0]).toContain("cut price 20%");
  });

  it("compares spending with the previous month", () => {
    const { before, turn } = fixture();
    const more = { ...turn.metrics, opex: turn.metrics.opex - 500 };
    expect(explainTurn(before, more, turn).join("|")).toContain("rose $500");
    const less = { ...turn.metrics, opex: turn.metrics.opex + 500 };
    expect(explainTurn(before, less, turn).join("|")).toContain("fell $500");
    expect(explainTurn(before, turn.metrics, turn).join("|")).toContain("stayed at");
  });

  it("handles zero customers", () => {
    const { before, turn } = fixture();
    const dead: TurnResult = { ...turn, venture: { ...turn.venture, customers: 0 } };
    const steps = explainTurn(before, null, dead);
    expect(steps.join("|")).toContain("No customers are left");
    expect(steps).toHaveLength(4);
  });
});
