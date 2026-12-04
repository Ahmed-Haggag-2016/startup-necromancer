import type { Boss, BossId } from "@/lib/game/types";

export const BOSSES: readonly Boss[] = [
  {
    id: "auditorOfAshes",
    month: 3,
    name: "The Liquidity Reaper",
    title: "Collector of Empty Vaults",
    taunt: "Your vault is dust and your days are numbered. Show me the runway, necromancer.",
    pillar: "finance",
    thresholds: [
      { metric: "runway", op: "gte", value: 3, label: "Runway of at least 3 months" },
      { metric: "morale", op: "gte", value: 40, label: "Squad morale of at least 40" },
    ],
    dilemmaId: "dilemma-auditor",
    lesson:
      "Runway = cash / net burn. Cash, not profit, decides who survives. Watch Life Drain every month.",
    legendaryRelic: "relic-auditor-crown",
  },
  {
    id: "venomVc",
    month: 6,
    name: "The CAC Leviathan",
    title: "Devourer of Ad Budgets",
    taunt: "Growth at any cost, they say. But what does each soul cost you?",
    pillar: "negotiation",
    thresholds: [
      { metric: "ltvToCac", op: "gte", value: 2, label: "LTV:CAC of at least 2" },
      { metric: "churn", op: "lte", value: 0.08, label: "Monthly churn at most 8%" },
    ],
    dilemmaId: "dilemma-venom",
    lesson:
      "LTV:CAC of 3 or more means each customer repays acquisition. Leverage in a negotiation comes from not needing the deal.",
    legendaryRelic: "relic-venom-fang",
  },
  {
    id: "hydraOfRivals",
    month: 9,
    name: "The Churn Banshee",
    title: "Wailer of Empty Seats",
    taunt: "Every customer who leaves hears my song. Can you keep your souls from fleeing?",
    pillar: "pricing",
    thresholds: [
      { metric: "churn", op: "lte", value: 0.07, label: "Monthly churn at most 7%" },
      { metric: "mrr", op: "gte", value: 10000, label: "Soul Income of at least $10,000" },
    ],
    dilemmaId: "dilemma-hydra",
    lesson:
      "Churn is the silent killer: LTV = ARPU x gross margin / churn, so every point of churn you shave lifts lifetime value. In a price war, defend value instead of matching cuts.",
    legendaryRelic: "relic-hydra-aegis",
  },
  {
    id: "reaperOfRegulators",
    month: 12,
    name: "The Valuation Overlord",
    title: "Lord of the Final Term Sheet",
    taunt: "Every venture is priced in my hands. Prove yours deserves another year.",
    pillar: "negotiation",
    thresholds: [
      { metric: "runway", op: "gte", value: 4, label: "Runway of at least 4 months" },
      { metric: "ltvToCac", op: "gte", value: 3, label: "LTV:CAC of at least 3" },
      { metric: "morale", op: "gte", value: 45, label: "Squad morale of at least 45" },
    ],
    dilemmaId: "dilemma-reaper",
    lesson:
      "Valuation is leverage: compare the expected value of fighting with a certain settlement, and use your best alternative (BATNA) to negotiate.",
    legendaryRelic: "relic-reaper-scythe",
  },
];

export function getBoss(id: BossId): Boss {
  const boss = BOSSES.find((b) => b.id === id);
  if (!boss) throw new Error(`Unknown boss: ${id}`);
  return boss;
}

export function bossForMonth(month: number): Boss | undefined {
  return BOSSES.find((b) => b.month === month);
}
