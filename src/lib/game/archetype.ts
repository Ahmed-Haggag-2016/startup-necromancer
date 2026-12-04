import { ARCHETYPES, type Archetype } from "@/data/archetypes";
import { runwayMonths } from "@/lib/economics";
import { strongestPillar } from "./xp";
import { assertNever, BOSS_IDS, type GameState, type RunOutcome } from "./types";

export function computeTier(state: GameState): "bronze" | "silver" | "gold" {
  const last = state.history[state.history.length - 1];
  const ltvRatio = last ? last.metrics.ltvToCac : 0;
  const defeated = state.bossesDefeated.length;
  if (
    state.venture.cash > 2 * state.startCash &&
    ltvRatio >= 3 &&
    defeated === BOSS_IDS.length
  ) {
    return "gold";
  }
  if (defeated >= 2 && state.venture.cash > 0) return "silver";
  return "bronze";
}

function matches(a: Archetype, state: GameState, outcome: RunOutcome): boolean {
  const rule = a.rule;
  switch (rule.kind) {
    case "finalDeath":
      return outcome.kind === "finalDeath";
    case "allBosses":
      return state.bossesDefeated.length === BOSS_IDS.length;
    case "phoenix":
      return state.history.some((t) => runwayMonths(t.metrics.runway) < 2);
    case "topPillar":
      return strongestPillar(state.xp) === rule.pillar;
    case "default":
      return true;
    default:
      return assertNever(rule);
  }
}

export function selectArchetype(state: GameState, outcome: RunOutcome): Archetype {
  return ARCHETYPES.find((a) => matches(a, state, outcome)) ?? ARCHETYPES[ARCHETYPES.length - 1];
}
