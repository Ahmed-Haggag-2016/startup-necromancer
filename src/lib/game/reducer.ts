import { BOSSES, bossForMonth, getBoss } from "@/data/bosses";
import { getDilemma } from "@/data/dilemmas";
import { getClass } from "@/data/classes";
import { getQuiz, quizForMonth } from "@/data/quiz";
import { computeTier } from "./archetype";
import {
  BOSS_DEFEAT_CASH_PENALTY,
  BOSS_DEFEAT_MORALE_PENALTY,
  resolveBoss,
} from "./bosses";
import { applyScenario, scenarioTurn } from "./scenarios";
import { simulateTurn } from "./simulateTurn";
import { addXp, emptyXp } from "./xp";
import {
  assertNever,
  type Action,
  type ClassId,
  type GameState,
  type TurnDecision,
  type Venture,
  type VentureStart,
} from "./types";

export const DEMO_SEED = 1337;
export const TOTAL_MONTHS = 12;

export function createVenture(start: VentureStart): Venture {
  return {
    ...start,
    mrr: start.customers * start.price,
    refPrice: start.price,
    refCustomers: start.customers,
    demandFactor: 1,
    demandMonthsLeft: 0,
  };
}

export function createInitialState(classId: ClassId, seed: number): GameState {
  const cls = getClass(classId);
  return {
    version: 1,
    seed,
    classId,
    month: 1,
    venture: createVenture(cls.start),
    startCash: cls.start.cash,
    streak: 0,
    xp: emptyXp(),
    cards: [],
    relics: [],
    bossesDefeated: [],
    history: [],
    phase: { kind: "start" },
    mode: "offline",
    isDemo: false,
    guided: true,
    quiz: [],
  };
}

export function initialState(): GameState {
  return createInitialState("ghostSaas", 1);
}

/** A sensible balanced decision used by the demo preset and smoke tests. */
export function defaultDecision(venture: Venture): TurnDecision {
  return {
    price: venture.price,
    allocation: { rd: 25, marketing: 40, wellness: 20, debt: 15 },
    ritualId: null,
  };
}

/** Month 3 of a GhostSaaS run with a fixed seed. The first boss is one resolve away. */
export function createDemoState(): GameState {
  let state: GameState = {
    ...createInitialState("ghostSaas", DEMO_SEED),
    phase: { kind: "planning" },
    isDemo: true,
    guided: false,
  };
  for (let i = 0; i < 2; i++) {
    const decision = defaultDecision(state.venture);
    state = reducer(state, {
      kind: "TURN_RESOLVED",
      response: {
        mode: "offline",
        result: simulateTurn({
          seed: state.seed,
          month: state.month,
          venture: state.venture,
          decision,
          relics: state.relics,
          collectedCards: state.cards,
          streak: state.streak,
        }),
      },
    });
    state = reducer(state, { kind: "DISMISS_REPORT" });
    state = reducer(state, { kind: "DISMISS_EVENT" });
  }
  return state;
}

function lastTurn(state: GameState): GameState["history"][number] | undefined {
  return state.history[state.history.length - 1];
}

function advanceMonth(state: GameState): GameState {
  return { ...state, month: state.month + 1, phase: { kind: "planning" } };
}

/** Resolves the current planning month with the balanced default decision, through report and event. */
function resolveMonthWithDefault(state: GameState): GameState {
  const result = simulateTurn({
    seed: state.seed,
    month: state.month,
    venture: state.venture,
    decision: defaultDecision(state.venture),
    relics: state.relics,
    collectedCards: state.cards,
    streak: state.streak,
  });
  let next = reducer(state, { kind: "TURN_RESOLVED", response: { mode: state.mode, result } });
  next = reducer(next, { kind: "DISMISS_REPORT" });
  return reducer(next, { kind: "DISMISS_EVENT" });
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.kind) {
    case "START_GAME":
      return {
        ...createInitialState(action.classId, action.seed),
        phase: { kind: "planning" },
      };
    case "START_DEMO":
      return createDemoState();
    case "SET_GUIDED":
      return { ...state, guided: action.guided };
    case "QUIZ_ANSWER": {
      if (state.phase.kind !== "report") return state;
      const q = getQuiz(action.quizId);
      if (!q || q.month !== state.month || state.quiz.some((r) => r.id === q.id)) return state;
      if (!Number.isInteger(action.choice) || action.choice < 0 || action.choice >= q.options.length) {
        return state;
      }
      const correct = action.choice === q.correctIndex;
      return {
        ...state,
        quiz: [...state.quiz, { id: q.id, choice: action.choice, correct }],
        xp: correct ? addXp(state.xp, { [q.pillar]: q.xp }) : state.xp,
      };
    }
    case "QUIZ_SKIP": {
      if (state.phase.kind !== "report") return state;
      const pending = quizForMonth(action.month).filter((q) => !state.quiz.some((r) => r.id === q.id));
      if (pending.length === 0) return state;
      return {
        ...state,
        quiz: [...state.quiz, ...pending.map((q) => ({ id: q.id, choice: null, correct: false }))],
      };
    }
    case "SKIP_TO_BOSS": {
      // Resolves the current boss month with the balanced default decision and jumps to the fight.
      if (state.phase.kind !== "planning" || !bossForMonth(state.month)) return state;
      return resolveMonthWithDefault(state);
    }
    case "JUMP_TO_BOSS": {
      // From planning, or from a boss result, fast-forwards real months to the next unfought boss.
      let from = state;
      if (from.phase.kind === "boss" && from.phase.step.kind === "result") {
        if (from.month >= TOTAL_MONTHS) return state;
        from = reducer(from, { kind: "BOSS_CONTINUE" });
      }
      if (from.phase.kind !== "planning") return state;
      const month = from.month;
      const target = BOSSES.find((b) => b.month >= month && !from.bossesDefeated.includes(b.id));
      if (!target) return state;
      let next = from;
      while (next.phase.kind === "planning" && next.month <= target.month) {
        next = resolveMonthWithDefault(next);
      }
      return next;
    }
    case "APPLY_SCENARIO": {
      if (state.phase.kind !== "planning") return state;
      const venture = applyScenario(state.venture, action.scenario);
      const last = lastTurn(state);
      const history = last
        ? [...state.history.slice(0, -1), scenarioTurn(last, venture)]
        : state.history;
      const next: GameState = { ...state, venture, history };
      if (venture.cash < 0) {
        return {
          ...next,
          phase: { kind: "postMortem", outcome: { kind: "finalDeath", month: state.month } },
        };
      }
      return next;
    }
    case "CONTINUE":
      return action.state;
    case "REPLAY":
      return { ...initialState(), guided: state.guided };
    case "TURN_RESOLVED": {
      if (state.phase.kind !== "planning") return state;
      const r = action.response.result;
      const cards = r.awardedCard ? [...state.cards, r.awardedCard] : state.cards;
      const relics = r.unlockedRelic ? [...state.relics, r.unlockedRelic] : state.relics;
      return {
        ...state,
        venture: r.venture,
        streak: r.streak,
        xp: addXp(state.xp, r.xpGain),
        cards,
        relics,
        history: [...state.history, r],
        mode: action.response.mode,
        phase: { kind: "report", turn: r },
      };
    }
    case "DISMISS_REPORT": {
      if (state.phase.kind !== "report") return state;
      const turn = state.phase.turn;
      if (turn.venture.cash < 0) {
        return {
          ...state,
          phase: { kind: "postMortem", outcome: { kind: "finalDeath", month: state.month } },
        };
      }
      return { ...state, phase: { kind: "event", eventId: turn.eventId } };
    }
    case "DISMISS_EVENT": {
      if (state.phase.kind !== "event") return state;
      const boss = bossForMonth(state.month);
      if (boss) {
        return { ...state, phase: { kind: "boss", bossId: boss.id, step: { kind: "intro" } } };
      }
      return advanceMonth(state);
    }
    case "BOSS_BEGIN_DILEMMA": {
      if (state.phase.kind !== "boss" || state.phase.step.kind !== "intro") return state;
      const dilemma = getDilemma(getBoss(state.phase.bossId).dilemmaId);
      const seconds = dilemma ? dilemma.seconds : 15;
      return {
        ...state,
        phase: {
          kind: "boss",
          bossId: state.phase.bossId,
          step: { kind: "dilemma", remainingMs: seconds * 1000 },
        },
      };
    }
    case "BOSS_ANSWER": {
      if (state.phase.kind !== "boss" || state.phase.step.kind !== "dilemma") return state;
      const turn = lastTurn(state);
      if (!turn) return state;
      const bossId = state.phase.bossId;
      const boss = getBoss(bossId);
      const outcome = resolveBoss(bossId, turn, action.optionIndex, state.streak);
      let next: GameState = {
        ...state,
        phase: { kind: "boss", bossId, step: { kind: "result", outcome } },
      };
      if (outcome.victory) {
        const relics =
          outcome.relic && !state.relics.includes(outcome.relic)
            ? [...state.relics, outcome.relic]
            : state.relics;
        next = {
          ...next,
          xp: addXp(state.xp, { [boss.pillar]: outcome.xp }),
          relics,
          bossesDefeated: [...state.bossesDefeated, bossId],
        };
      } else {
        const v = state.venture;
        const cashPenalty = Math.max(0, v.cash) * BOSS_DEFEAT_CASH_PENALTY;
        next = {
          ...next,
          venture: {
            ...v,
            cash: v.cash - cashPenalty,
            morale: Math.max(0, v.morale - BOSS_DEFEAT_MORALE_PENALTY),
          },
        };
      }
      return next;
    }
    case "BOSS_CONTINUE": {
      if (state.phase.kind !== "boss" || state.phase.step.kind !== "result") return state;
      if (state.month >= TOTAL_MONTHS) {
        return {
          ...state,
          phase: { kind: "postMortem", outcome: { kind: "survived", tier: computeTier(state) } },
        };
      }
      return advanceMonth(state);
    }
    default:
      return assertNever(action);
  }
}
