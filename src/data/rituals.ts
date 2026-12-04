import type { Ritual, RitualId } from "@/lib/game/types";

export const RITUALS: readonly Ritual[] = [
  {
    id: "ritual-moat-ward",
    name: "Moat Ward",
    pillar: "strategy",
    cost: 3000,
    description: "Raise wards around your customers. Churn -1 point.",
    effects: [{ kind: "churnDelta", amount: -0.01 }],
  },
  {
    id: "ritual-scout-rival",
    name: "Scout the Rival Crypt",
    pillar: "strategy",
    cost: 2000,
    description: "Learn the rival's tricks. Demand x1.1 for 2 months.",
    effects: [{ kind: "demandMultiplier", factor: 1.1, months: 2 }],
  },
  {
    id: "ritual-repricing",
    name: "Alchemist's Repricing",
    pillar: "pricing",
    cost: 1500,
    description: "Rework your price tiers. Gross margin +2 points.",
    effects: [{ kind: "marginDelta", amount: 0.02 }],
  },
  {
    id: "ritual-discount-hex",
    name: "Discount Hex",
    pillar: "pricing",
    cost: 1000,
    description: "A flash sale. Demand x1.25 for 1 month, margin -1 point.",
    effects: [
      { kind: "demandMultiplier", factor: 1.25, months: 1 },
      { kind: "marginDelta", amount: -0.01 },
    ],
  },
  {
    id: "ritual-banshee-chorus",
    name: "Banshee Chorus",
    pillar: "marketing",
    cost: 3000,
    description: "A sharper pitch. CAC x0.9.",
    effects: [{ kind: "cacMultiplier", factor: 0.9 }],
  },
  {
    id: "ritual-referral-seance",
    name: "Referral Seance",
    pillar: "marketing",
    cost: 2000,
    description: "Ask for referrals. Demand x1.2 for 2 months.",
    effects: [{ kind: "demandMultiplier", factor: 1.2, months: 2 }],
  },
  {
    id: "ritual-debt-rite",
    name: "Debt Renegotiation Rite",
    pillar: "finance",
    cost: 2000,
    description: "Haggle with the usurers. Interest rate -0.3 points.",
    effects: [{ kind: "interestDelta", amount: -0.003 }],
  },
  {
    id: "ritual-invoice-reaping",
    name: "Invoice Reaping",
    pillar: "finance",
    cost: 500,
    description: "Chase late payers. Collect $3,000 in cash.",
    effects: [{ kind: "cashDelta", amount: 3000 }],
  },
  {
    id: "ritual-campfire",
    name: "Squad Campfire",
    pillar: "operations",
    cost: 2000,
    description: "Rest by the fire. Morale +10.",
    effects: [{ kind: "moraleDelta", amount: 10 }],
  },
  {
    id: "ritual-automation-golem",
    name: "Automation Golem",
    pillar: "operations",
    cost: 3500,
    description: "A golem handles repeat work. Gross margin +2 points.",
    effects: [{ kind: "marginDelta", amount: 0.02 }],
  },
  {
    id: "ritual-parley-banner",
    name: "Parley Banner",
    pillar: "negotiation",
    cost: 1500,
    description: "Win a better supplier deal. Collect $2,500 in savings.",
    effects: [{ kind: "cashDelta", amount: 2500 }],
  },
  {
    id: "ritual-war-council",
    name: "War Council",
    pillar: "negotiation",
    cost: 2500,
    description: "Align the board. Morale +5, churn -0.5 point.",
    effects: [
      { kind: "moraleDelta", amount: 5 },
      { kind: "churnDelta", amount: -0.005 },
    ],
  },
];

export function getRitual(id: RitualId): Ritual | undefined {
  return RITUALS.find((r) => r.id === id);
}
