import { getBoss } from "@/data/bosses";
import { getDilemma } from "@/data/dilemmas";
import { comboMultiplier } from "./combo";
import { thresholdMet } from "./metrics";
import type {
  AnswerQuality,
  BossId,
  BossOutcome,
  Dilemma,
  TurnResult,
} from "./types";

export const BOSS_BASE_XP = 500;
export const BOSS_DEFEAT_CASH_PENALTY = 0.1;
export const BOSS_DEFEAT_MORALE_PENALTY = 15;

export function gradeAnswer(
  dilemma: Dilemma,
  optionIndex: number | null,
): AnswerQuality | "timeout" {
  if (optionIndex === null) return "timeout";
  const option = dilemma.options[optionIndex];
  return option ? option.quality : "wrong";
}

/** Victory needs every threshold met and a best or partial dilemma answer. */
export function resolveBoss(
  bossId: BossId,
  turn: TurnResult,
  optionIndex: number | null,
  streak: number,
): BossOutcome {
  const boss = getBoss(bossId);
  const dilemma = getDilemma(boss.dilemmaId);
  if (!dilemma) throw new Error(`Missing dilemma ${boss.dilemmaId}`);
  const thresholdsMet = boss.thresholds.map((t) =>
    thresholdMet(t, turn.venture, turn.metrics),
  );
  const answer = gradeAnswer(dilemma, optionIndex);
  const victory =
    thresholdsMet.every(Boolean) && (answer === "best" || answer === "partial");
  return {
    victory,
    thresholdsMet,
    answer,
    optionIndex,
    xp: victory ? Math.round(BOSS_BASE_XP * comboMultiplier(streak)) : 0,
    relic: victory ? boss.legendaryRelic : null,
  };
}
