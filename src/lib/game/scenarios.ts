import { vitals } from "./preview";
import type { Expression } from "./portrait";
import type { ScenarioId, TurnResult, Venture } from "./types";

export interface Scenario {
  readonly id: ScenarioId | "scheming";
  /** In-world name for the button. */
  readonly label: string;
  /** The real business situation behind the mood. */
  readonly subtitle: string;
  readonly expected: Expression;
}

/** The scheming face is UI-only: it shows while the player drags a control, so it changes no venture state. */
export const SCENARIOS: readonly Scenario[] = [
  { id: "thriving", label: "Thriving Horde", subtitle: "Profitable month, deep runway", expected: "triumphant" },
  { id: "steady", label: "Steady Crypt", subtitle: "Small burn, runway over 3 months", expected: "calm" },
  { id: "scheming", label: "Scheming Hour", subtitle: "Dragging price or rituals", expected: "scheming" },
  { id: "cashCrunch", label: "Cash Crunch", subtitle: "Runway under 3 months, low sanity", expected: "panicked" },
  { id: "bankrupt", label: "Bankrupt Grave", subtitle: "Cash below zero: Final Death", expected: "defeated" },
];

const MIN_THRIVING_CASH = 120000;

function interestOf(v: Venture): number {
  return v.debt * v.interestRate;
}

/** Customers whose gross profit equals the given share of fixed costs, R&D and interest. */
function customersForCoverage(v: Venture, coverage: number): number {
  const costs = v.fixedCosts + v.rdBurn + interestOf(v);
  return Math.max(1, Math.ceil((costs * coverage) / (v.price * v.grossMargin)));
}

function withCustomers(v: Venture, customers: number): Venture {
  return { ...v, customers, mrr: customers * v.price };
}

/**
 * Pure: returns a new Venture shaped like the named situation. Only venture fields change.
 * Economics formulas are untouched. The result reads correctly through vitals() with or without a last turn.
 */
export function applyScenario(venture: Venture, id: ScenarioId): Venture {
  switch (id) {
    case "thriving": {
      const v = withCustomers(venture, customersForCoverage(venture, 1.5));
      return { ...v, cash: Math.max(v.cash, MIN_THRIVING_CASH), morale: Math.max(v.morale, 70) };
    }
    case "steady": {
      const v = withCustomers(venture, customersForCoverage(venture, 0.8));
      const burn = Math.max(1, -vitals(v, undefined).netCashFlow);
      return { ...v, cash: Math.ceil(burn * 8), morale: Math.max(v.morale, 60) };
    }
    case "cashCrunch": {
      const v = withCustomers(venture, customersForCoverage(venture, 0.8));
      const burn = Math.max(1, -vitals(v, undefined).netCashFlow);
      return { ...v, cash: Math.floor(burn * 1.5), morale: Math.min(v.morale, 28) };
    }
    case "bankrupt":
      return { ...withCustomers(venture, customersForCoverage(venture, 0.8)), cash: -5000 };
    default: {
      const never: never = id;
      throw new Error(`Unknown scenario ${String(never)}`);
    }
  }
}

/** Rewrites the latest turn's vitals so the HUD reading matches the scenario venture. Returns a new TurnResult. */
export function scenarioTurn(turn: TurnResult, venture: Venture): TurnResult {
  const base = vitals(venture, undefined);
  return {
    ...turn,
    venture,
    metrics: {
      ...turn.metrics,
      netCashFlow: base.netCashFlow,
      lifeDrain: base.lifeDrain,
      runway: base.runway,
      ltvToCac: base.ltvToCac,
    },
  };
}
