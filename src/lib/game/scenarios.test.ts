import { describe, expect, it } from "vitest";
import * as economics from "@/lib/economics";
import { founderExpression } from "./portrait";
import { vitals } from "./preview";
import { createInitialState, reducer } from "./reducer";
import { SCENARIOS, applyScenario } from "./scenarios";
import type { GameState, ScenarioId } from "./types";

const IDS: readonly ScenarioId[] = ["thriving", "steady", "cashCrunch", "bankrupt"];

function mood(s: GameState) {
  const v = vitals(s.venture, s.history[s.history.length - 1]);
  return founderExpression({
    cashFlow: v.netCashFlow,
    ltvToCac: v.ltvToCac,
    runway: v.runway,
    sanity: s.venture.morale,
    comboStreak: s.streak,
    interacting: false,
    bankrupt: s.venture.cash < 0,
  });
}

describe("scenarios", () => {
  it("lists a scheming UI-only entry and all real ones", () => {
    expect(SCENARIOS.map((s) => s.id)).toEqual(["thriving", "steady", "scheming", "cashCrunch", "bankrupt"]);
    expect(SCENARIOS.find((s) => s.id === "scheming")?.expected).toBe("scheming");
  });

  for (const id of IDS) {
    const expected = SCENARIOS.find((s) => s.id === id)?.expected;
    it(`${id} shows ${expected} before any turn`, () => {
      const s = reducer({ ...createInitialState("ghostSaas", 1), phase: { kind: "planning" } }, { kind: "APPLY_SCENARIO", scenario: id });
      expect(mood(s)).toBe(expected);
    });
    it(`${id} shows ${expected} after real turns`, () => {
      const base = reducer(
        { ...createInitialState("ghostSaas", 1), phase: { kind: "planning" } },
        { kind: "SKIP_TO_BOSS" },
      );
      expect(base.phase.kind).toBe("planning");
      const s = reducer(base, { kind: "APPLY_SCENARIO", scenario: id });
      expect(mood(s)).toBe(expected);
    });
  }

  it("bankrupt reaches postMortem finalDeath", () => {
    const s = reducer({ ...createInitialState("ghostSaas", 1), phase: { kind: "planning" } }, { kind: "APPLY_SCENARIO", scenario: "bankrupt" });
    expect(s.phase).toEqual({ kind: "postMortem", outcome: { kind: "finalDeath", month: 1 } });
  });

  it("is a no-op outside planning", () => {
    const s = createInitialState("ghostSaas", 1);
    expect(reducer(s, { kind: "APPLY_SCENARIO", scenario: "thriving" })).toBe(s);
  });

  it("does not mutate the input venture and keeps economics exports", () => {
    const v = createInitialState("ghostSaas", 1).venture;
    const copy = { ...v };
    applyScenario(v, "thriving");
    expect(v).toEqual(copy);
    expect(typeof economics.runway).toBe("function");
  });

  it("scenario states round trip through JSON", () => {
    const s = reducer({ ...createInitialState("ghostSaas", 1), phase: { kind: "planning" } }, { kind: "APPLY_SCENARIO", scenario: "cashCrunch" });
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});
