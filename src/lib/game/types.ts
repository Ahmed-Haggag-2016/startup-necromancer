export type ClassId = "ghostSaas" | "zombieMart" | "bloodTech";
export type Pillar =
  | "strategy"
  | "pricing"
  | "marketing"
  | "finance"
  | "operations"
  | "negotiation";
export type BossId =
  | "auditorOfAshes"
  | "venomVc"
  | "hydraOfRivals"
  | "reaperOfRegulators";

/** Ids are plain strings; data-integrity tests check they exist in the data tables. */
export type EventId = string;
export type CardId = string;
export type RelicId = string;
export type RitualId = string;

export const PILLARS: readonly Pillar[] = [
  "strategy",
  "pricing",
  "marketing",
  "finance",
  "operations",
  "negotiation",
];
export const CLASS_IDS: readonly ClassId[] = ["ghostSaas", "zombieMart", "bloodTech"];
export const BOSS_IDS: readonly BossId[] = [
  "auditorOfAshes",
  "venomVc",
  "hydraOfRivals",
  "reaperOfRegulators",
];

export function assertNever(x: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(x)}`);
}

export type PillarXp = Readonly<Record<Pillar, number>>;

export interface CompanyClass {
  readonly id: ClassId;
  readonly title: string;
  readonly subtitle: string;
  readonly blurb: string;
  readonly start: VentureStart;
  readonly curses: readonly string[];
}

export interface VentureStart {
  readonly cash: number;
  readonly debt: number;
  readonly customers: number;
  readonly price: number;
  readonly grossMargin: number;
  readonly baseChurn: number;
  readonly cac: number;
  readonly fixedCosts: number;
  readonly rdBurn: number;
  readonly interestRate: number;
  readonly elasticity: number;
  readonly morale: number;
  readonly productQuality: number;
  readonly volumeMultiplier: number;
  /** Maximum discretionary Mana Pool per month. */
  readonly manaCap: number;
}

export interface Venture extends VentureStart {
  readonly mrr: number;
  readonly refPrice: number;
  readonly refCustomers: number;
  /** Multiplier on new customer acquisition while demandMonthsLeft > 0. */
  readonly demandFactor: number;
  readonly demandMonthsLeft: number;
}

export interface Allocation {
  readonly rd: number;
  readonly marketing: number;
  readonly wellness: number;
  readonly debt: number;
}

export interface TurnDecision {
  readonly price: number;
  readonly allocation: Allocation;
  readonly ritualId: RitualId | null;
}

export interface TurnRequest {
  readonly seed: number;
  readonly month: number;
  readonly venture: Venture;
  readonly decision: TurnDecision;
  readonly relics: readonly RelicId[];
  readonly collectedCards: readonly CardId[];
  readonly streak: number;
}

export type RunwayValue =
  | { readonly kind: "finite"; readonly months: number }
  | { readonly kind: "undying" };

export interface TurnMetrics {
  readonly revenue: number;
  readonly cogs: number;
  readonly grossProfit: number;
  readonly opex: number;
  readonly interest: number;
  readonly netCashFlow: number;
  readonly lifeDrain: number;
  readonly runway: RunwayValue;
  readonly ltv: number;
  readonly cac: number;
  readonly ltvToCac: number;
  readonly churn: number;
  readonly newCustomers: number;
  readonly churnedCustomers: number;
  readonly debtPaid: number;
  readonly eventCashDelta: number;
}

export type ContentMode = "offline" | "oracle";

export interface TurnResult {
  readonly month: number;
  readonly venture: Venture;
  readonly metrics: TurnMetrics;
  readonly profitable: boolean;
  readonly streak: number;
  readonly comboMultiplier: number;
  readonly eventId: EventId;
  readonly awardedCard: CardId | null;
  readonly unlockedRelic: RelicId | null;
  readonly xpGain: PillarXp;
  readonly narrative: string;
}

export interface TurnResponse {
  readonly mode: ContentMode;
  readonly result: TurnResult;
}

export type TriggerMetric =
  | "runway"
  | "ltvToCac"
  | "churn"
  | "morale"
  | "cash"
  | "debt"
  | "grossMargin";

export type EventTrigger =
  | { readonly kind: "always" }
  | { readonly kind: "monthRange"; readonly from: number; readonly to: number }
  | { readonly kind: "metricBelow"; readonly metric: TriggerMetric; readonly value: number }
  | { readonly kind: "metricAbove"; readonly metric: TriggerMetric; readonly value: number };

export type EventEffect =
  | { readonly kind: "cashDelta"; readonly amount: number }
  | { readonly kind: "demandMultiplier"; readonly factor: number; readonly months: number }
  | { readonly kind: "churnDelta"; readonly amount: number }
  | { readonly kind: "cacMultiplier"; readonly factor: number }
  | { readonly kind: "moraleDelta"; readonly amount: number }
  | { readonly kind: "marginDelta"; readonly amount: number }
  | { readonly kind: "interestDelta"; readonly amount: number };

export interface MarketEvent {
  readonly id: EventId;
  readonly pillar: Pillar;
  readonly title: string;
  readonly narrative: string;
  readonly trigger: EventTrigger;
  readonly effects: readonly EventEffect[];
  readonly cardId: CardId;
  /** True when the event is a painful crisis (drives screen shake). */
  readonly crisis: boolean;
}

export interface GrimoireCard {
  readonly id: CardId;
  readonly pillar: Pillar;
  readonly title: string;
  readonly rule: string;
  readonly formula: string | null;
  readonly example: string;
}

export type RelicRarity = "common" | "rare" | "legendary";

export type RelicModifier =
  | { readonly kind: "churnMultiplier"; readonly factor: number }
  | { readonly kind: "cacMultiplier"; readonly factor: number }
  | { readonly kind: "marginBonus"; readonly amount: number }
  | { readonly kind: "interestMultiplier"; readonly factor: number }
  | { readonly kind: "moraleFloor"; readonly value: number }
  | { readonly kind: "xpMultiplier"; readonly factor: number };

export type RelicUnlock =
  | { readonly kind: "cardSet"; readonly cards: readonly CardId[] }
  | { readonly kind: "pillarCards"; readonly pillar: Pillar; readonly count: number }
  | { readonly kind: "bossVictory"; readonly bossId: BossId };

export interface Relic {
  readonly id: RelicId;
  readonly name: string;
  readonly rarity: RelicRarity;
  readonly description: string;
  readonly modifier: RelicModifier;
  readonly unlock: RelicUnlock;
}

export interface Ritual {
  readonly id: RitualId;
  readonly name: string;
  readonly pillar: Pillar;
  readonly cost: number;
  readonly description: string;
  readonly effects: readonly EventEffect[];
}

export interface BossThreshold {
  readonly metric: TriggerMetric | "mrr";
  readonly op: "gte" | "lte";
  readonly value: number;
  readonly label: string;
}

export interface Boss {
  readonly id: BossId;
  readonly month: 3 | 6 | 9 | 12;
  readonly name: string;
  readonly title: string;
  readonly taunt: string;
  readonly pillar: Pillar;
  readonly thresholds: readonly BossThreshold[];
  readonly dilemmaId: string;
  readonly lesson: string;
  readonly legendaryRelic: RelicId;
}

export type AnswerQuality = "best" | "partial" | "wrong";

export interface DilemmaOption {
  readonly text: string;
  readonly quality: AnswerQuality;
  readonly explanation: string;
}

export interface Dilemma {
  readonly id: string;
  readonly question: string;
  readonly options: readonly DilemmaOption[];
  readonly seconds: number;
}

export interface BossOutcome {
  readonly victory: boolean;
  readonly thresholdsMet: readonly boolean[];
  readonly answer: AnswerQuality | "timeout";
  readonly optionIndex: number | null;
  readonly xp: number;
  readonly relic: RelicId | null;
}

export type BossStep =
  | { readonly kind: "intro" }
  | { readonly kind: "dilemma"; readonly remainingMs: number }
  | { readonly kind: "result"; readonly outcome: BossOutcome };

export type RunOutcome =
  | { readonly kind: "survived"; readonly tier: "bronze" | "silver" | "gold" }
  | { readonly kind: "finalDeath"; readonly month: number };

export type GamePhase =
  | { readonly kind: "start" }
  | { readonly kind: "planning" }
  | { readonly kind: "report"; readonly turn: TurnResult }
  | { readonly kind: "event"; readonly eventId: EventId }
  | { readonly kind: "boss"; readonly bossId: BossId; readonly step: BossStep }
  | { readonly kind: "postMortem"; readonly outcome: RunOutcome };

export interface QuizQuestion {
  readonly id: string;
  /** Guided Mode shows this question after the month report. */
  readonly month: 3 | 6;
  readonly pillar: Pillar;
  readonly question: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly explanation: string;
  readonly xp: number;
}

/** A recorded knowledge check. choice is null when the player skipped it. */
export interface QuizRecord {
  readonly id: string;
  readonly choice: number | null;
  readonly correct: boolean;
}

export interface GameState {
  readonly version: 1;
  readonly seed: number;
  readonly classId: ClassId;
  readonly month: number;
  readonly venture: Venture;
  readonly startCash: number;
  readonly streak: number;
  readonly xp: PillarXp;
  readonly cards: readonly CardId[];
  readonly relics: readonly RelicId[];
  readonly bossesDefeated: readonly BossId[];
  readonly history: readonly TurnResult[];
  readonly phase: GamePhase;
  readonly mode: ContentMode;
  readonly isDemo: boolean;
  /** Guided Campaign Mode: unlock controls progressively. False means Full Sandbox. */
  readonly guided: boolean;
  /** Answered or skipped knowledge checks. Missing in old saves, loads as empty. */
  readonly quiz: readonly QuizRecord[];
}

/** Real-state mood scenarios the player can load from the planning screen. */
export type ScenarioId = "thriving" | "steady" | "cashCrunch" | "bankrupt";

export type Action =
  | { readonly kind: "START_GAME"; readonly classId: ClassId; readonly seed: number }
  | { readonly kind: "START_DEMO" }
  | { readonly kind: "SET_GUIDED"; readonly guided: boolean }
  | { readonly kind: "CONTINUE"; readonly state: GameState }
  | { readonly kind: "TURN_RESOLVED"; readonly response: TurnResponse }
  | { readonly kind: "DISMISS_REPORT" }
  | { readonly kind: "DISMISS_EVENT" }
  | { readonly kind: "BOSS_BEGIN_DILEMMA" }
  | { readonly kind: "BOSS_ANSWER"; readonly optionIndex: number | null }
  | { readonly kind: "BOSS_CONTINUE" }
  | { readonly kind: "QUIZ_ANSWER"; readonly quizId: string; readonly choice: number }
  | { readonly kind: "QUIZ_SKIP"; readonly month: number }
  | { readonly kind: "SKIP_TO_BOSS" }
  | { readonly kind: "JUMP_TO_BOSS" }
  | { readonly kind: "APPLY_SCENARIO"; readonly scenario: ScenarioId }
  | { readonly kind: "REPLAY" };

export interface CodexState {
  readonly cards: readonly CardId[];
  readonly relics: readonly RelicId[];
}

export type SfxName =
  | "heartbeat"
  | "coin"
  | "coinCombo"
  | "bossAlarm"
  | "levelUp"
  | "hit"
  | "critical"
  | "defeat"
  | "uiClick"
  | "summon"
  | "resurrect";
