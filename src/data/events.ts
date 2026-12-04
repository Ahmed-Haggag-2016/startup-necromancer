import type { EventId, MarketEvent } from "@/lib/game/types";

export const EVENTS: readonly MarketEvent[] = [
  // Strategy and Moat
  {
    id: "rival-poaches-crypt",
    pillar: "strategy",
    title: "Rival Necromancer Poaches Your Crypt",
    narrative:
      "A rival necromancer slips into your crypt at night and lures a slice of your customers away with a cheaper pact.",
    trigger: { kind: "always" },
    effects: [
      { kind: "demandMultiplier", factor: 0.85, months: 2 },
      { kind: "churnDelta", amount: 0.005 },
    ],
    cardId: "card-moat-rune",
    crisis: true,
  },
  {
    id: "copycat-wraith",
    pillar: "strategy",
    title: "Copycat Wraith Clones Your Product",
    narrative:
      "A wraith in a cheap robe ships a near-identical spell in a weekend. Buyers start comparing price tags.",
    trigger: { kind: "monthRange", from: 2, to: 10 },
    effects: [{ kind: "marginDelta", amount: -0.02 }],
    cardId: "card-commodity-curse",
    crisis: true,
  },
  {
    id: "guild-treaty",
    pillar: "strategy",
    title: "Guild Treaty Opens a New Territory",
    narrative:
      "A neighbouring guild signs a trade treaty. A fresh territory of buyers lies open for harvest.",
    trigger: { kind: "metricAbove", metric: "morale", value: 40 },
    effects: [{ kind: "demandMultiplier", factor: 1.25, months: 2 }],
    cardId: "card-tam-map",
    crisis: false,
  },
  {
    id: "switching-sigil",
    pillar: "strategy",
    title: "The Switching-Cost Sigil",
    narrative:
      "Your customers have woven your spells into their rituals. Leaving would mean redoing everything.",
    trigger: { kind: "always" },
    effects: [{ kind: "churnDelta", amount: -0.008 }],
    cardId: "card-switching-sigil",
    crisis: false,
  },
  // Pricing and Margin
  {
    id: "whale-demands-discount",
    pillar: "pricing",
    title: "The Whale Demands a Discount",
    narrative:
      "The biggest customer in the swamp threatens to leave unless you slash your price for them.",
    trigger: { kind: "always" },
    effects: [
      { kind: "marginDelta", amount: -0.01 },
      { kind: "cashDelta", amount: 2000 },
    ],
    cardId: "card-elasticity-rune",
    crisis: false,
  },
  {
    id: "inflation-plague",
    pillar: "pricing",
    title: "Inflation Plague",
    narrative:
      "A plague of rising costs sweeps the realm. Every ingredient costs more, and your margin bleeds.",
    trigger: { kind: "monthRange", from: 2, to: 11 },
    effects: [{ kind: "marginDelta", amount: -0.03 }],
    cardId: "card-margin-squeeze",
    crisis: true,
  },
  {
    id: "freemium-ghosts",
    pillar: "pricing",
    title: "Freemium Ghosts Flood In",
    narrative:
      "A free tier summons a flood of ghosts. Traffic soars, but few of them ever open a purse.",
    trigger: { kind: "metricAbove", metric: "ltvToCac", value: 1 },
    effects: [
      { kind: "demandMultiplier", factor: 1.3, months: 2 },
      { kind: "churnDelta", amount: 0.004 },
    ],
    cardId: "card-freemium-trap",
    crisis: false,
  },
  {
    id: "price-anchor-mirage",
    pillar: "pricing",
    title: "The Price Anchor Mirage",
    narrative:
      "You display a grand premium tier no one buys. Suddenly the middle tier looks like a bargain.",
    trigger: { kind: "always" },
    effects: [{ kind: "marginDelta", amount: 0.015 }],
    cardId: "card-price-anchor",
    crisis: false,
  },
  // Marketing and Growth
  {
    id: "viral-banshee-loop",
    pillar: "marketing",
    title: "The Viral Banshee Loop",
    narrative:
      "Customers shriek your name to their friends. Each new soul brings more than one follower.",
    trigger: { kind: "metricAbove", metric: "morale", value: 45 },
    effects: [{ kind: "demandMultiplier", factor: 1.5, months: 2 }],
    cardId: "card-viral-coefficient",
    crisis: false,
  },
  {
    id: "ad-auction-inflation",
    pillar: "marketing",
    title: "Ad Auction Inflation",
    narrative:
      "Every necromancer bids on the same graveyard keywords. The price of a click doubles overnight.",
    trigger: { kind: "monthRange", from: 2, to: 11 },
    effects: [{ kind: "cacMultiplier", factor: 1.15 }],
    cardId: "card-cac-inflation",
    crisis: true,
  },
  {
    id: "referral-seance",
    pillar: "marketing",
    title: "The Referral Seance",
    narrative:
      "Happy customers gather around a candle and name three friends each. Acquisition gets cheaper.",
    trigger: { kind: "metricAbove", metric: "ltvToCac", value: 2 },
    effects: [{ kind: "cacMultiplier", factor: 0.9 }],
    cardId: "card-referral-loop",
    crisis: false,
  },
  {
    id: "channel-saturation-fog",
    pillar: "marketing",
    title: "Channel Saturation Fog",
    narrative:
      "A thick fog settles over your best channel. Each extra coin brings fewer souls than the last.",
    trigger: { kind: "always" },
    effects: [{ kind: "demandMultiplier", factor: 0.8, months: 2 }],
    cardId: "card-diminishing-returns",
    crisis: false,
  },
  // Finance and Cash Flow
  {
    id: "late-paying-curse",
    pillar: "finance",
    title: "The Late-Paying Client Curse",
    narrative:
      "A big client signs the contract but pays in 90 days. The ledger shows profit while the vault runs dry.",
    trigger: { kind: "always" },
    effects: [{ kind: "cashDelta", amount: -5000 }],
    cardId: "card-cash-conversion",
    crisis: true,
  },
  {
    id: "interest-rate-hex",
    pillar: "finance",
    title: "Interest Rate Hex",
    narrative:
      "The usurers raise their rates. Every coin of debt now whispers a higher price each month.",
    trigger: { kind: "metricAbove", metric: "debt", value: 1 },
    effects: [{ kind: "interestDelta", amount: 0.004 }],
    cardId: "card-cost-of-debt",
    crisis: true,
  },
  {
    id: "tax-wraith",
    pillar: "finance",
    title: "The Surprise Tax Wraith",
    narrative:
      "A tax wraith rises from the floorboards with an overdue bill nobody budgeted for.",
    trigger: { kind: "monthRange", from: 3, to: 12 },
    effects: [{ kind: "cashDelta", amount: -4000 }],
    cardId: "card-cash-reserve",
    crisis: true,
  },
  {
    id: "investor-bridge-offer",
    pillar: "finance",
    title: "The Investor Bridge Offer",
    narrative:
      "A pale investor offers a bridge of gold across your runway gap, in return for a slice of your soul.",
    trigger: { kind: "metricBelow", metric: "runway", value: 4 },
    effects: [
      { kind: "cashDelta", amount: 12000 },
      { kind: "interestDelta", amount: 0.002 },
    ],
    cardId: "card-bridge-dilution",
    crisis: false,
  },
  // Operations and Team Morale
  {
    id: "key-hire-quits",
    pillar: "operations",
    title: "The Key Hire Quits at Midnight",
    narrative:
      "Your only engineer who knew the old spells leaves at midnight. The grimoire is now unreadable.",
    trigger: { kind: "always" },
    effects: [{ kind: "moraleDelta", amount: -10 }],
    cardId: "card-bus-factor",
    crisis: true,
  },
  {
    id: "burnout-plague",
    pillar: "operations",
    title: "The Burnout Plague",
    narrative:
      "Your squad shuffles through the halls like the undead they serve. Output falls and mistakes pile up.",
    trigger: { kind: "metricBelow", metric: "morale", value: 55 },
    effects: [
      { kind: "moraleDelta", amount: -6 },
      { kind: "churnDelta", amount: 0.004 },
    ],
    cardId: "card-morale-productivity",
    crisis: true,
  },
  {
    id: "supply-chain-sinkhole",
    pillar: "operations",
    title: "The Supply Chain Sinkhole",
    narrative:
      "The bridge to your supplier collapses. Ingredients cost more and arrive late.",
    trigger: { kind: "monthRange", from: 2, to: 11 },
    effects: [{ kind: "marginDelta", amount: -0.025 }],
    cardId: "card-cogs-control",
    crisis: true,
  },
  {
    id: "hackathon-of-the-dead",
    pillar: "operations",
    title: "Hackathon of the Dead",
    narrative:
      "The squad rises for one night of wild building. They ship a new feature and forget to be tired.",
    trigger: { kind: "metricAbove", metric: "morale", value: 50 },
    effects: [
      { kind: "moraleDelta", amount: 8 },
      { kind: "demandMultiplier", factor: 1.1, months: 2 },
    ],
    cardId: "card-slack-throughput",
    crisis: false,
  },
  // Negotiation and Crisis
  {
    id: "vendor-standoff",
    pillar: "negotiation",
    title: "The Vendor Contract Standoff",
    narrative:
      "Your key vendor demands a new contract. You walk to the door, and they suddenly find a better offer.",
    trigger: { kind: "always" },
    effects: [{ kind: "cashDelta", amount: 3000 }],
    cardId: "card-batna",
    crisis: false,
  },
  {
    id: "pr-haunting",
    pillar: "negotiation",
    title: "The PR Haunting",
    narrative:
      "A bad review rises from the grave and spreads across the village. Silence only makes it louder.",
    trigger: { kind: "always" },
    effects: [{ kind: "demandMultiplier", factor: 0.85, months: 2 }],
    cardId: "card-crisis-comms",
    crisis: true,
  },
  {
    id: "lawsuit-spectre",
    pillar: "negotiation",
    title: "The Lawsuit Spectre",
    narrative:
      "A spectral summons arrives. Fight and risk the vault, or settle and keep your focus?",
    trigger: { kind: "monthRange", from: 3, to: 12 },
    effects: [{ kind: "cashDelta", amount: -6000 }],
    cardId: "card-expected-value",
    crisis: true,
  },
  {
    id: "acquirer-whispers",
    pillar: "negotiation",
    title: "The Acquirer Whispers",
    narrative:
      "A shadowy acquirer murmurs an offer. You do not need to sell, and that lets you ask for more.",
    trigger: { kind: "monthRange", from: 5, to: 12 },
    effects: [{ kind: "cashDelta", amount: 8000 }],
    cardId: "card-leverage-multiple",
    crisis: false,
  },
];

export function getEvent(id: EventId): MarketEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}
