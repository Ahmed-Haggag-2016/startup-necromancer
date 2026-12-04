import { describe, expect, it } from "vitest";
import { getBoss } from "@/data/bosses";
import { getDilemma } from "@/data/dilemmas";
import { advisorGuide, effectiveStage, isChannelUnlocked, ritualsUnlocked, stageForMonth } from "./guide";
import { comboMultiplier, nextStreak } from "./combo";
import { selectArchetype } from "./archetype";
import { resolveBoss } from "./bosses";
import { parseSave } from "./persistence";
import {
  createDemoState,
  createInitialState,
  defaultDecision,
  reducer,
} from "./reducer";
import { drawRituals } from "./rituals";
import { simulateTurn } from "./simulateTurn";
import {
  CLASS_IDS,
  type Action,
  type ClassId,
  type GameState,
  type TurnRequest,
} from "./types";
import { rankFor, totalXp } from "./xp";

function requestFor(state: GameState): TurnRequest {
  return {
    seed: state.seed,
    month: state.month,
    venture: state.venture,
    decision: defaultDecision(state.venture),
    relics: state.relics,
    collectedCards: state.cards,
    streak: state.streak,
  };
}

function resolve(state: GameState): GameState {
  return reducer(state, {
    kind: "TURN_RESOLVED",
    response: { mode: "offline", result: simulateTurn(requestFor(state)) },
  });
}

function playRun(classId: ClassId, seed: number): GameState {
  let s: GameState = reducer(createInitialState(classId, seed), {
    kind: "START_GAME",
    classId,
    seed,
  });
  for (let guard = 0; guard < 60 && s.phase.kind !== "postMortem"; guard++) {
    switch (s.phase.kind) {
      case "planning":
        s = resolve(s);
        break;
      case "report":
        s = reducer(s, { kind: "DISMISS_REPORT" });
        break;
      case "event":
        s = reducer(s, { kind: "DISMISS_EVENT" });
        break;
      case "boss": {
        if (s.phase.step.kind === "intro") s = reducer(s, { kind: "BOSS_BEGIN_DILEMMA" });
        else if (s.phase.step.kind === "dilemma") {
          const d = getDilemma(getBoss(s.phase.bossId).dilemmaId);
          const best = d ? d.options.findIndex((o) => o.quality === "best") : 0;
          s = reducer(s, { kind: "BOSS_ANSWER", optionIndex: best });
        } else s = reducer(s, { kind: "BOSS_CONTINUE" });
        break;
      }
      default:
        return s;
    }
  }
  return s;
}

describe("combo", () => {
  it("follows the multiplier table", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 9].map(comboMultiplier)).toEqual([1, 1, 1.5, 1.5, 2, 2, 3, 3]);
  });
  it("resets on a loss", () => {
    expect(nextStreak(5, false)).toBe(0);
    expect(nextStreak(5, true)).toBe(6);
  });
});

describe("simulateTurn", () => {
  it("is deterministic for the same request", () => {
    const s = createInitialState("ghostSaas", 7);
    expect(simulateTurn(requestFor(s))).toEqual(simulateTurn(requestFor(s)));
  });

  it("picks different events for different seeds across months", () => {
    const s = createInitialState("ghostSaas", 7);
    const ids = new Set<string>();
    for (let seed = 1; seed < 30; seed++) {
      ids.add(simulateTurn({ ...requestFor(s), seed }).eventId);
    }
    expect(ids.size).toBeGreaterThan(3);
  });

  it("always awards an event card and never produces NaN", () => {
    for (const id of CLASS_IDS) {
      const r = simulateTurn(requestFor(createInitialState(id, 3)));
      expect(r.awardedCard).not.toBeNull();
      expect(Number.isNaN(r.metrics.netCashFlow)).toBe(false);
      expect(Number.isNaN(r.venture.cash)).toBe(false);
    }
  });

  it("caps the debt channel at outstanding debt and returns the rest", () => {
    const s = createInitialState("zombieMart", 4);
    const venture = { ...s.venture, debt: 100 };
    const decision = { price: venture.price, allocation: { rd: 0, marketing: 0, wellness: 0, debt: 100 }, ritualId: null };
    const r = simulateTurn({ ...requestFor(s), venture, decision });
    expect(r.metrics.debtPaid).toBe(100);
    expect(r.venture.debt).toBe(0);
  });

  it("a higher price lowers customers when demand is elastic", () => {
    const s = createInitialState("zombieMart", 4);
    const base = defaultDecision(s.venture);
    const high = simulateTurn({ ...requestFor(s), decision: { ...base, price: s.venture.price * 1.5 } });
    const low = simulateTurn({ ...requestFor(s), decision: base });
    expect(high.venture.customers).toBeLessThan(low.venture.customers);
  });
});

describe("full 12-month smoke run", () => {
  for (const id of CLASS_IDS) {
    it(`${id} can be played to the post-mortem and survives`, () => {
      const s = playRun(id, 99);
      expect(s.phase.kind).toBe("postMortem");
      expect(s.history).toHaveLength(12);
      if (s.phase.kind === "postMortem") expect(s.phase.outcome.kind).toBe("survived");
      expect(s.cards.length).toBe(12);
      expect(rankFor(totalXp(s.xp)).minXp).toBeGreaterThanOrEqual(0);
      expect(selectArchetype(s, { kind: "survived", tier: "bronze" }).name.length).toBeGreaterThan(0);
    });
  }
});

describe("reducer", () => {
  it("walks start -> planning -> report -> event -> planning", () => {
    let s = reducer(createInitialState("ghostSaas", 1), { kind: "START_GAME", classId: "ghostSaas", seed: 1 });
    expect(s.phase.kind).toBe("planning");
    s = resolve(s);
    expect(s.phase.kind).toBe("report");
    expect(s.month).toBe(1);
    s = reducer(s, { kind: "DISMISS_REPORT" });
    expect(s.phase.kind).toBe("event");
    s = reducer(s, { kind: "DISMISS_EVENT" });
    expect(s.phase.kind).toBe("planning");
    expect(s.month).toBe(2);
  });

  it("blocks resolving while not in planning", () => {
    const s = resolve(reducer(createInitialState("ghostSaas", 1), { kind: "START_GAME", classId: "ghostSaas", seed: 1 }));
    const again = reducer(s, { kind: "TURN_RESOLVED", response: { mode: "offline", result: simulateTurn(requestFor(s)) } });
    expect(again).toBe(s);
  });

  it("ends with Final Death when cash goes negative", () => {
    const base = reducer(createInitialState("ghostSaas", 1), { kind: "START_GAME", classId: "ghostSaas", seed: 1 });
    const broke: GameState = { ...base, venture: { ...base.venture, cash: 100 } };
    let s = resolve(broke);
    s = reducer(s, { kind: "DISMISS_REPORT" });
    expect(s.phase).toEqual({ kind: "postMortem", outcome: { kind: "finalDeath", month: 1 } });
  });

  it("the demo preset sits at month 3 with the boss one resolve away", () => {
    let s = createDemoState();
    expect(s.month).toBe(3);
    expect(s.phase.kind).toBe("planning");
    expect(s.isDemo).toBe(true);
    s = resolve(s);
    s = reducer(s, { kind: "DISMISS_REPORT" });
    s = reducer(s, { kind: "DISMISS_EVENT" });
    expect(s.phase).toEqual({ kind: "boss", bossId: "auditorOfAshes", step: { kind: "intro" } });
  });

  it("REPLAY returns to the start phase", () => {
    expect(reducer(createDemoState(), { kind: "REPLAY" }).phase.kind).toBe("start");
  });

  it("ignores boss actions outside a boss battle", () => {
    const s = createDemoState();
    const actions: readonly Action[] = [
      { kind: "BOSS_BEGIN_DILEMMA" },
      { kind: "BOSS_ANSWER", optionIndex: 0 },
      { kind: "BOSS_CONTINUE" },
    ];
    for (const a of actions) expect(reducer(s, a)).toBe(s);
  });
});

describe("boss outcomes", () => {
  function bossReady(): GameState {
    let s = createDemoState();
    s = resolve(s);
    s = reducer(s, { kind: "DISMISS_REPORT" });
    s = reducer(s, { kind: "DISMISS_EVENT" });
    return reducer(s, { kind: "BOSS_BEGIN_DILEMMA" });
  }

  it("timeout counts as wrong and applies a penalty without ending the run", () => {
    const s = bossReady();
    const after = reducer(s, { kind: "BOSS_ANSWER", optionIndex: null });
    expect(after.phase.kind).toBe("boss");
    if (after.phase.kind === "boss" && after.phase.step.kind === "result") {
      expect(after.phase.step.outcome.answer).toBe("timeout");
      expect(after.phase.step.outcome.victory).toBe(false);
    }
    expect(after.venture.cash).toBeLessThan(s.venture.cash);
    const cont = reducer(after, { kind: "BOSS_CONTINUE" });
    expect(cont.phase.kind).toBe("planning");
    expect(cont.month).toBe(4);
  });

  it("the demo boss can be beaten with the default plan and the best answer", () => {
    const s = bossReady();
    const after = reducer(s, { kind: "BOSS_ANSWER", optionIndex: 0 });
    expect(after.phase.kind === "boss" && after.phase.step.kind === "result" && after.phase.step.outcome.victory).toBe(true);
    expect(after.relics).toContain("relic-auditor-crown");
  });

  it("a best answer with thresholds met wins 500 XP x combo and a legendary relic", () => {
    const s = bossReady();
    const turn = s.history[s.history.length - 1];
    const outcome = resolveBoss("auditorOfAshes", turn, 0, 2);
    if (outcome.thresholdsMet.every(Boolean)) {
      expect(outcome.victory).toBe(true);
      expect(outcome.xp).toBe(750);
      expect(outcome.relic).toBe("relic-auditor-crown");
    }
    const forced = { ...turn, venture: { ...turn.venture, morale: 100 }, metrics: { ...turn.metrics, runway: { kind: "undying" as const } } };
    const win = resolveBoss("auditorOfAshes", forced, 0, 0);
    expect(win.victory).toBe(true);
    expect(win.xp).toBe(500);
    const lose = resolveBoss("auditorOfAshes", forced, 2, 0);
    expect(lose.victory).toBe(false);
    expect(lose.xp).toBe(0);
  });
});

describe("rituals", () => {
  it("draws 3 deterministic rituals per turn", () => {
    const a = drawRituals(5, 4);
    expect(a).toHaveLength(3);
    expect(drawRituals(5, 4)).toEqual(a);
    const prev = drawRituals(5, 3).map((r) => r.id);
    expect(a.some((r) => prev.includes(r.id))).toBe(false);
  });
});

describe("persistence", () => {
  it("round-trips a valid state through JSON", () => {
    const s = createDemoState();
    expect(parseSave(JSON.parse(JSON.stringify(s)) as unknown)).toEqual(s);
  });

  it("rejects corrupt, missing and wrong-version data", () => {
    const s = JSON.parse(JSON.stringify(createDemoState())) as Record<string, unknown>;
    expect(parseSave(null)).toBeNull();
    expect(parseSave("x")).toBeNull();
    expect(parseSave({})).toBeNull();
    expect(parseSave({ ...s, version: 2 })).toBeNull();
    expect(parseSave({ ...s, classId: "nope" })).toBeNull();
    expect(parseSave({ ...s, month: 99 })).toBeNull();
    expect(parseSave({ ...s, cards: ["fake-card"] })).toBeNull();
    expect(parseSave({ ...s, venture: { cash: "lots" } })).toBeNull();
    expect(parseSave({ ...s, phase: { kind: "boss", bossId: "nope", step: { kind: "intro" } } })).toBeNull();
  });
});

describe("allocation rebalance", () => {
  it("always sums to exactly 100 with integer channels", async () => {
    const { rebalance, CHANNELS } = await import("./allocation");
    let alloc = { rd: 25, marketing: 40, wellness: 20, debt: 15 };
    for (const ch of CHANNELS) {
      for (const v of [0, 1, 33, 50, 77, 100]) {
        alloc = rebalance(alloc, ch, v);
        expect(CHANNELS.reduce((s, c) => s + alloc[c], 0)).toBe(100);
        expect(alloc[ch]).toBe(v);
        expect(CHANNELS.every((c) => Number.isInteger(alloc[c]) && alloc[c] >= 0)).toBe(true);
      }
    }
  });
});

describe("guided campaign mode", () => {
  it("maps months to stages", () => {
    expect([1, 3, 4, 6, 7, 12].map(stageForMonth)).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("uses stage 3 in sandbox and the calendar when guided", () => {
    const s = createInitialState("ghostSaas", 1);
    expect(effectiveStage({ guided: true, month: 2 })).toBe(1);
    expect(effectiveStage({ guided: false, month: 2 })).toBe(3);
    expect(s.guided).toBe(true);
  });

  it("unlocks channels and rituals by stage", () => {
    expect(isChannelUnlocked(1, "rd")).toBe(false);
    expect(isChannelUnlocked(2, "marketing")).toBe(true);
    expect(isChannelUnlocked(2, "wellness")).toBe(false);
    expect(isChannelUnlocked(3, "debt")).toBe(true);
    expect(ritualsUnlocked(2)).toBe(false);
    expect(ritualsUnlocked(3)).toBe(true);
  });

  it("gives the exact stage 1 advisor text and moves to resolve after pricing", () => {
    const base = { guided: true, stage: 1 as const, planning: true, priceTouched: false, allocationTouched: false, ritualChosen: false };
    const first = advisorGuide(base);
    expect(first.text).toBe("Step 1: Drag the Price slider to see how higher prices earn more per user but attract fewer buyers -> Step 2: Click 'End Month' to see the market react!");
    expect(first.target).toBe("price");
    expect(advisorGuide({ ...base, priceTouched: true }).target).toBe("resolve");
    expect(advisorGuide({ ...base, planning: false }).target).toBeNull();
    expect(advisorGuide({ ...base, guided: false }).target).toBeNull();
  });

  it("starts guided, demo is sandbox, and SET_GUIDED toggles", () => {
    expect(reducer(createInitialState("ghostSaas", 1), { kind: "START_GAME", classId: "ghostSaas", seed: 5 }).guided).toBe(true);
    const demo = createDemoState();
    expect(demo.guided).toBe(false);
    expect(reducer(demo, { kind: "SET_GUIDED", guided: true }).guided).toBe(true);
  });

  it("loads old saves without guided and rejects a non-boolean value", () => {
    const s = createDemoState();
    const { guided: _g, ...legacy } = s;
    void _g;
    expect(parseSave(JSON.parse(JSON.stringify(legacy)) as unknown)?.guided).toBe(true);
    expect(parseSave(JSON.parse(JSON.stringify({ ...s, guided: "yes" })) as unknown)).toBeNull();
    expect(parseSave(JSON.parse(JSON.stringify(s)) as unknown)?.guided).toBe(false);
  });

  it("answers knowledge checks, awards pillar IQ once, and ignores bad input", () => {
    const base = createDemoState();
    const s0: GameState = { ...base, guided: true, phase: { kind: "report", turn: base.history[1] }, month: 3, quiz: [] };
    const right = reducer(s0, { kind: "QUIZ_ANSWER", quizId: "quiz-runway", choice: 1 });
    expect(right.quiz).toEqual([{ id: "quiz-runway", choice: 1, correct: true }]);
    expect(right.xp.finance).toBe(s0.xp.finance + 40);
    expect(reducer(right, { kind: "QUIZ_ANSWER", quizId: "quiz-runway", choice: 1 })).toBe(right);
    const wrong = reducer(s0, { kind: "QUIZ_ANSWER", quizId: "quiz-cac-ltv", choice: 0 });
    expect(wrong.quiz[0].correct).toBe(false);
    expect(wrong.xp).toEqual(s0.xp);
    expect(reducer(s0, { kind: "QUIZ_ANSWER", quizId: "quiz-runway", choice: 9 })).toBe(s0);
    expect(reducer(s0, { kind: "QUIZ_ANSWER", quizId: "quiz-churn-lifetime", choice: 2 })).toBe(s0);
    const skipped = reducer(right, { kind: "QUIZ_SKIP", month: 3 });
    expect(skipped.quiz.map((r) => r.id).sort()).toEqual(["quiz-cac-ltv", "quiz-runway"]);
    expect(skipped.xp).toEqual(right.xp);
  });

  it("persists quiz records and loads old or tampered saves safely", () => {
    const base = createDemoState();
    const s: GameState = { ...base, quiz: [{ id: "quiz-runway", choice: 1, correct: true }] };
    expect(parseSave(JSON.parse(JSON.stringify(s)) as unknown)?.quiz).toEqual(s.quiz);
    const { quiz: _q, ...legacy } = s;
    void _q;
    expect(parseSave(JSON.parse(JSON.stringify(legacy)) as unknown)?.quiz).toEqual([]);
    const bad = (quiz: unknown): unknown => parseSave(JSON.parse(JSON.stringify({ ...s, quiz })) as unknown);
    expect(bad("x")).toBeNull();
    expect(bad([{ id: "nope", choice: 0, correct: false }])).toBeNull();
    expect(bad([{ id: "quiz-runway", choice: 7, correct: false }])).toBeNull();
    expect(bad([{ id: "quiz-runway", choice: null, correct: true }])).toBeNull();
  });

  it("Skip to Boss goes from the demo to the boss intro in one action", () => {
    const demo = createDemoState();
    expect(demo.month).toBe(3);
    const next = reducer(demo, { kind: "SKIP_TO_BOSS" });
    expect(next.phase).toEqual({ kind: "boss", bossId: "auditorOfAshes", step: { kind: "intro" } });
    expect(next.history).toHaveLength(3);
    const m1: GameState = { ...createInitialState("ghostSaas", 1), phase: { kind: "planning" } };
    expect(reducer(m1, { kind: "SKIP_TO_BOSS" })).toBe(m1);
  });
});

describe("JUMP_TO_BOSS", () => {
  function planningAt(month: number): GameState {
    let s: GameState = { ...createInitialState("ghostSaas", 11), phase: { kind: "planning" } };
    while (s.month < month) {
      s = reducer(s, { kind: "TURN_RESOLVED", response: { mode: "offline", result: simulateTurn(requestFor(s)) } });
      s = reducer(reducer(s, { kind: "DISMISS_REPORT" }), { kind: "DISMISS_EVENT" });
      if (s.phase.kind === "boss") s = { ...s, phase: { kind: "boss", bossId: s.phase.bossId, step: { kind: "intro" } } };
      if (s.phase.kind === "boss") s = { ...s, month: s.month + 1, phase: { kind: "planning" } };
    }
    return s;
  }

  it.each([
    [1, 3],
    [3, 3],
    [4, 6],
    [7, 9],
    [10, 12],
  ])("from month %i lands on the boss intro of month %i", (from, to) => {
    const s = reducer(planningAt(from), { kind: "JUMP_TO_BOSS" });
    expect(s.phase.kind).toBe("boss");
    expect(s.month).toBe(to);
    if (s.phase.kind === "boss") expect(s.phase.step.kind).toBe("intro");
    expect(s.history.length).toBe(to - from + 1 + (from - 1));
  });

  it("is deterministic for the same seed", () => {
    const a = reducer(planningAt(4), { kind: "JUMP_TO_BOSS" });
    const b = reducer(planningAt(4), { kind: "JUMP_TO_BOSS" });
    expect(a).toEqual(b);
  });

  it("advances from a boss result to the next boss", () => {
    let s = reducer(planningAt(1), { kind: "JUMP_TO_BOSS" });
    s = reducer(s, { kind: "BOSS_BEGIN_DILEMMA" });
    s = reducer(s, { kind: "BOSS_ANSWER", optionIndex: 0 });
    s = reducer(s, { kind: "JUMP_TO_BOSS" });
    expect(s.phase.kind).toBe("boss");
    expect(s.month).toBe(6);
  });

  it("is a no-op after the last boss, in the wrong phase, or on the final result", () => {
    const start = createInitialState("ghostSaas", 1);
    expect(reducer(start, { kind: "JUMP_TO_BOSS" })).toBe(start);
    let s = reducer(planningAt(10), { kind: "JUMP_TO_BOSS" });
    s = reducer(s, { kind: "BOSS_BEGIN_DILEMMA" });
    s = reducer(s, { kind: "BOSS_ANSWER", optionIndex: 0 });
    expect(reducer(s, { kind: "JUMP_TO_BOSS" })).toBe(s);
    const intro = reducer(planningAt(1), { kind: "JUMP_TO_BOSS" });
    expect(reducer(intro, { kind: "JUMP_TO_BOSS" })).toBe(intro);
  });

  it("stops at the post-mortem when cash runs out", () => {
    const s0 = planningAt(1);
    const broke: GameState = { ...s0, venture: { ...s0.venture, cash: 10, fixedCosts: 500000 } };
    const s = reducer(broke, { kind: "JUMP_TO_BOSS" });
    expect(s.phase.kind).toBe("postMortem");
    expect(s.month).toBeLessThan(3 + 1);
  });
});
