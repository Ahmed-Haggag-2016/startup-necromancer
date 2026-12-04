import type { Relic, RelicId } from "@/lib/game/types";

export const RELICS: readonly Relic[] = [
  {
    id: "relic-trowel",
    name: "Grave-Digger's Trowel",
    rarity: "common",
    description: "Your first lesson in strategy sharpens every later one. +5% XP.",
    modifier: { kind: "xpMultiplier", factor: 1.05 },
    unlock: { kind: "pillarCards", pillar: "strategy", count: 1 },
  },
  {
    id: "relic-squad-sigil",
    name: "Squad Sigil",
    rarity: "common",
    description: "Your squad never falls below 30 morale.",
    modifier: { kind: "moraleFloor", value: 30 },
    unlock: { kind: "pillarCards", pillar: "operations", count: 2 },
  },
  {
    id: "relic-quill",
    name: "Negotiator's Quill",
    rarity: "common",
    description: "Every contract you sign teaches you more. +10% XP.",
    modifier: { kind: "xpMultiplier", factor: 1.1 },
    unlock: { kind: "pillarCards", pillar: "negotiation", count: 2 },
  },
  {
    id: "relic-scholar-candle",
    name: "Scholar's Candle",
    rarity: "common",
    description: "Lit by the first rules of price and cash. +5% XP.",
    modifier: { kind: "xpMultiplier", factor: 1.05 },
    unlock: { kind: "cardSet", cards: ["card-elasticity-rune", "card-cash-reserve", "card-cash-conversion"] },
  },
  {
    id: "relic-moat-amulet",
    name: "Moat Amulet",
    rarity: "rare",
    description: "Rivals struggle to reach your crypt. Churn x0.9.",
    modifier: { kind: "churnMultiplier", factor: 0.9 },
    unlock: { kind: "pillarCards", pillar: "strategy", count: 3 },
  },
  {
    id: "relic-alchemist-scale",
    name: "Alchemist's Scale",
    rarity: "rare",
    description: "You price with precision. +3 points of gross margin.",
    modifier: { kind: "marginBonus", amount: 0.03 },
    unlock: { kind: "pillarCards", pillar: "pricing", count: 3 },
  },
  {
    id: "relic-banshee-megaphone",
    name: "Banshee's Megaphone",
    rarity: "rare",
    description: "Your calls reach the right graves. CAC x0.9.",
    modifier: { kind: "cacMultiplier", factor: 0.9 },
    unlock: { kind: "pillarCards", pillar: "marketing", count: 3 },
  },
  {
    id: "relic-ledger-ash",
    name: "Ledger of Ash",
    rarity: "rare",
    description: "The usurers fear your books. Interest x0.8.",
    modifier: { kind: "interestMultiplier", factor: 0.8 },
    unlock: { kind: "pillarCards", pillar: "finance", count: 3 },
  },
  {
    id: "relic-auditor-crown",
    name: "Reaper's Ledger-Crown",
    rarity: "legendary",
    description: "Legendary. The Liquidity Reaper's own seal. +4 points of gross margin.",
    modifier: { kind: "marginBonus", amount: 0.04 },
    unlock: { kind: "bossVictory", bossId: "auditorOfAshes" },
  },
  {
    id: "relic-venom-fang",
    name: "Fang of the Leviathan",
    rarity: "legendary",
    description: "Legendary. Torn from the Leviathan's own jaws. CAC x0.85.",
    modifier: { kind: "cacMultiplier", factor: 0.85 },
    unlock: { kind: "bossVictory", bossId: "venomVc" },
  },
  {
    id: "relic-hydra-aegis",
    name: "Banshee-Veil Aegis",
    rarity: "legendary",
    description: "Legendary. The Banshee's wail can no longer reach your customers. Churn x0.8.",
    modifier: { kind: "churnMultiplier", factor: 0.8 },
    unlock: { kind: "bossVictory", bossId: "hydraOfRivals" },
  },
  {
    id: "relic-reaper-scythe",
    name: "Overlord's Scythe of Closing",
    rarity: "legendary",
    description: "Legendary. You close every deal. +25% XP.",
    modifier: { kind: "xpMultiplier", factor: 1.25 },
    unlock: { kind: "bossVictory", bossId: "reaperOfRegulators" },
  },
];

export function getRelic(id: RelicId): Relic | undefined {
  return RELICS.find((r) => r.id === id);
}
