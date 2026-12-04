import { getEvent } from "@/data/events";
import { getCard } from "@/data/grimoire";
import { getQuiz } from "@/data/quiz";
import { getRelic } from "@/data/relics";
import {
  BOSS_IDS,
  CLASS_IDS,
  type BossOutcome,
  type BossStep,
  type CodexState,
  type GamePhase,
  type GameState,
  type QuizRecord,
  type RunOutcome,
} from "./types";
import {
  isInt,
  isNum,
  isPillarXp,
  isRecord,
  isStringArray,
  isTurnResult,
  isVenture,
} from "./validate";

export const SAVE_KEY = "necromancer.save.v1";
export const CODEX_KEY = "necromancer.codex.v1";

function isOutcome(x: unknown): x is BossOutcome {
  return (
    isRecord(x) &&
    typeof x.victory === "boolean" &&
    Array.isArray(x.thresholdsMet) &&
    x.thresholdsMet.every((t) => typeof t === "boolean") &&
    (x.answer === "best" || x.answer === "partial" || x.answer === "wrong" || x.answer === "timeout") &&
    (x.optionIndex === null || isInt(x.optionIndex)) &&
    isNum(x.xp) &&
    (x.relic === null || (typeof x.relic === "string" && getRelic(x.relic) !== undefined))
  );
}

function parseStep(x: unknown): BossStep | null {
  if (!isRecord(x)) return null;
  if (x.kind === "intro") return { kind: "intro" };
  // A half-finished dilemma timer is not resumable, so it restarts at the intro.
  if (x.kind === "dilemma") return { kind: "intro" };
  if (x.kind === "result" && isOutcome(x.outcome)) return { kind: "result", outcome: x.outcome };
  return null;
}

function parseQuiz(x: unknown): readonly QuizRecord[] | null {
  if (x === undefined) return [];
  if (!Array.isArray(x)) return null;
  const out: QuizRecord[] = [];
  for (const r of x as readonly unknown[]) {
    if (!isRecord(r) || typeof r.id !== "string" || typeof r.correct !== "boolean") return null;
    const q = getQuiz(r.id);
    if (!q || out.some((o) => o.id === r.id)) return null;
    if (r.choice === null) {
      if (r.correct) return null;
      out.push({ id: r.id, choice: null, correct: false });
    } else if (isInt(r.choice) && r.choice >= 0 && r.choice < q.options.length) {
      out.push({ id: r.id, choice: r.choice, correct: r.choice === q.correctIndex });
    } else {
      return null;
    }
  }
  return out;
}

function isRunOutcome(x: unknown): x is RunOutcome {
  if (!isRecord(x)) return false;
  if (x.kind === "survived") return x.tier === "bronze" || x.tier === "silver" || x.tier === "gold";
  return x.kind === "finalDeath" && isInt(x.month);
}

function parsePhase(x: unknown): GamePhase | null {
  if (!isRecord(x)) return null;
  switch (x.kind) {
    case "start":
      return { kind: "start" };
    case "planning":
      return { kind: "planning" };
    case "report":
      return isTurnResult(x.turn) ? { kind: "report", turn: x.turn } : null;
    case "event":
      return typeof x.eventId === "string" && getEvent(x.eventId)
        ? { kind: "event", eventId: x.eventId }
        : null;
    case "boss": {
      const step = parseStep(x.step);
      if (!step || typeof x.bossId !== "string") return null;
      const bossId = BOSS_IDS.find((b) => b === x.bossId);
      return bossId ? { kind: "boss", bossId, step } : null;
    }
    case "postMortem":
      return isRunOutcome(x.outcome) ? { kind: "postMortem", outcome: x.outcome } : null;
    default:
      return null;
  }
}

/** Validates unknown data into a GameState. Returns null for anything malformed. */
export function parseSave(raw: unknown): GameState | null {
  if (!isRecord(raw) || raw.version !== 1) return null;
  const classId = CLASS_IDS.find((c) => c === raw.classId);
  if (!classId) return null;
  if (!isInt(raw.seed) || !isInt(raw.month) || raw.month < 1 || raw.month > 12) return null;
  if (!isVenture(raw.venture) || !isNum(raw.startCash) || !isInt(raw.streak)) return null;
  if (!isPillarXp(raw.xp)) return null;
  if (!isStringArray(raw.cards) || !raw.cards.every((c) => getCard(c))) return null;
  if (!isStringArray(raw.relics) || !raw.relics.every((r) => getRelic(r))) return null;
  if (!isStringArray(raw.bossesDefeated)) return null;
  const bossesDefeated = BOSS_IDS.filter((b) => (raw.bossesDefeated as readonly string[]).includes(b));
  if (bossesDefeated.length !== raw.bossesDefeated.length) return null;
  if (!Array.isArray(raw.history) || !raw.history.every(isTurnResult)) return null;
  const phase = parsePhase(raw.phase);
  if (!phase) return null;
  if (raw.mode !== "offline" && raw.mode !== "oracle") return null;
  if (typeof raw.isDemo !== "boolean") return null;
  if (raw.guided !== undefined && typeof raw.guided !== "boolean") return null;
  const quiz = parseQuiz(raw.quiz);
  if (!quiz) return null;
  return {
    version: 1,
    seed: raw.seed,
    classId,
    month: raw.month,
    venture: raw.venture,
    startCash: raw.startCash,
    streak: raw.streak,
    xp: raw.xp,
    cards: raw.cards,
    relics: raw.relics,
    bossesDefeated,
    history: raw.history,
    phase,
    mode: raw.mode,
    isDemo: raw.isDemo,
    guided: raw.guided ?? true,
    quiz,
  };
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadSave(): GameState | null {
  const s = storage();
  if (!s) return null;
  try {
    const text = s.getItem(SAVE_KEY);
    if (!text) return null;
    const state = parseSave(JSON.parse(text) as unknown);
    if (!state) s.removeItem(SAVE_KEY);
    return state && state.phase.kind !== "start" ? state : null;
  } catch {
    return null;
  }
}

export function writeSave(state: GameState): void {
  const s = storage();
  if (!s) return;
  try {
    if (state.phase.kind === "start") s.removeItem(SAVE_KEY);
    else s.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: play on without saving */
  }
}

export function clearSave(): void {
  try {
    storage()?.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function parseCodex(raw: unknown): CodexState {
  const empty: CodexState = { cards: [], relics: [] };
  if (!isRecord(raw) || !isStringArray(raw.cards) || !isStringArray(raw.relics)) return empty;
  return {
    cards: raw.cards.filter((c) => getCard(c) !== undefined),
    relics: raw.relics.filter((r) => getRelic(r) !== undefined),
  };
}

export function loadCodex(): CodexState {
  const s = storage();
  if (!s) return { cards: [], relics: [] };
  try {
    const text = s.getItem(CODEX_KEY);
    return parseCodex(text ? (JSON.parse(text) as unknown) : null);
  } catch {
    return { cards: [], relics: [] };
  }
}

export function writeCodex(codex: CodexState): void {
  try {
    storage()?.setItem(CODEX_KEY, JSON.stringify(codex));
  } catch {
    /* ignore */
  }
}

export function mergeCodex(codex: CodexState, state: GameState): CodexState {
  return {
    cards: Array.from(new Set([...codex.cards, ...state.cards])),
    relics: Array.from(new Set([...codex.relics, ...state.relics])),
  };
}
