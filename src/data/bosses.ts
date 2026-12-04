import type { Boss, BossId } from "@/lib/game/types";

export const BOSSES: readonly Boss[] = [
  {
    id: "auditorOfAshes",
    month: 3,
    name: "The Auditor of Ashes",
    title: "Keeper of the Burned Ledgers",
    taunt: "Your books are smoke and your vault is dust. Show me the runway, necromancer.",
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
    name: "Venom the VC",
    title: "Serpent of Sand Hill Road",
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
    name: "The Hydra of Rivals",
    title: "Many Heads, One Price War",
    taunt: "Cut one rival and two more rise. Can your margin survive my bite?",
    pillar: "pricing",
    thresholds: [
      { metric: "grossMargin", op: "gte", value: 0.25, label: "Gross margin of at least 25%" },
      { metric: "mrr", op: "gte", value: 10000, label: "Soul Income of at least $10,000" },
    ],
    dilemmaId: "dilemma-hydra",
    lesson:
      "In a price war, a price cut must be offset by volume. With elasticity near 1.5 and a thin margin, defend value instead of matching cuts.",
    legendaryRelic: "relic-hydra-aegis",
  },
  {
    id: "reaperOfRegulators",
    month: 12,
    name: "Reaper of the Regulators",
    title: "Harbinger of the Final Audit",
    taunt: "Every venture ends in my hands. Prove yours deserves another year.",
    pillar: "negotiation",
    thresholds: [
      { metric: "runway", op: "gte", value: 4, label: "Runway of at least 4 months" },
      { metric: "ltvToCac", op: "gte", value: 3, label: "LTV:CAC of at least 3" },
      { metric: "morale", op: "gte", value: 45, label: "Squad morale of at least 45" },
    ],
    dilemmaId: "dilemma-reaper",
    lesson:
      "Compare the expected value of fighting with a certain settlement, and use your best alternative as leverage.",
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
