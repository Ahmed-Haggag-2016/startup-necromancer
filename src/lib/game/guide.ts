import type { Channel } from "./allocation";
import type { GameState } from "./types";

export type GuideStage = 1 | 2 | 3;
export type GuideTarget = "price" | "mana" | "ritual" | "resolve";

export const STAGE1_LOCK_BADGE = "Unlocks at Month 4 after mastering Pricing";
export const STAGE2_LOCK_BADGE = "Unlocks at Month 7 after mastering Growth";

export function stageForMonth(month: number): GuideStage {
  if (month <= 3) return 1;
  if (month <= 6) return 2;
  return 3;
}

/** Guided mode follows the calendar; Full Sandbox always shows everything. */
export function effectiveStage(state: Pick<GameState, "guided" | "month">): GuideStage {
  return state.guided ? stageForMonth(state.month) : 3;
}

export function isChannelUnlocked(stage: GuideStage, channel: Channel): boolean {
  return channel === "rd" || channel === "marketing" ? stage >= 2 : stage >= 3;
}

export function ritualsUnlocked(stage: GuideStage): boolean {
  return stage >= 3;
}

export interface GuideInput {
  readonly guided: boolean;
  readonly stage: GuideStage;
  readonly planning: boolean;
  readonly priceTouched: boolean;
  readonly allocationTouched: boolean;
  readonly ritualChosen: boolean;
}

export interface GuideAdvice {
  readonly text: string;
  readonly target: GuideTarget | null;
}

export function advisorGuide(i: GuideInput): GuideAdvice {
  if (!i.planning) {
    return { text: "Read what the market did, then continue to the next month.", target: null };
  }
  if (!i.guided) {
    return {
      text: "Full Sandbox: set your price, divide your mana, cast a ritual, then resolve the month.",
      target: null,
    };
  }
  if (i.stage === 1) {
    if (!i.priceTouched) {
      return {
        text: "Step 1: Drag the Price slider to see how higher prices earn more per user but attract fewer buyers -> Step 2: Click 'End Month' to see the market react!",
        target: "price",
      };
    }
    return {
      text: "Nice. Now click 'End Month' to see how many customers stay and how your cash changes.",
      target: "resolve",
    };
  }
  if (i.stage === 2) {
    if (!i.allocationTouched) {
      return {
        text: "Step 1: Product R&D raises Product Quality so fewer customers leave, and Marketing buys new customers at your Customer Acquisition Cost (CAC) -> Step 2: Click 'End Month'.",
        target: "mana",
      };
    }
    return { text: "Good split. Click 'End Month' to see growth and cash react.", target: "resolve" };
  }
  if (!i.allocationTouched) {
    return {
      text: "Step 1: Balance Team Wellness and Debt Banishment with your mana -> Step 2: Cast one Dark Ritual -> Step 3: Click 'End Month'.",
      target: "mana",
    };
  }
  if (!i.ritualChosen) {
    return { text: "Now cast one Dark Ritual card for a special boost, then click 'End Month'.", target: "ritual" };
  }
  return { text: "Your war room is ready. Click 'End Month'.", target: "resolve" };
}
