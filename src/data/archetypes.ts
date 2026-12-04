import type { Pillar } from "@/lib/game/types";

export type ArchetypeRule =
  | { readonly kind: "finalDeath" }
  | { readonly kind: "allBosses" }
  | { readonly kind: "phoenix" }
  | { readonly kind: "topPillar"; readonly pillar: Pillar }
  | { readonly kind: "default" };

export type ArchetypeRarity = "common" | "rare" | "legendary";

export interface Archetype {
  readonly id: string;
  readonly name: string;
  readonly rarity: ArchetypeRarity;
  readonly blurb: string;
  readonly rule: ArchetypeRule;
}

/** Ordered by priority: the first matching rule wins. */
export const ARCHETYPES: readonly Archetype[] = [
  { id: "cautionary-ghost", name: "The Cautionary Ghost", rarity: "common", blurb: "Your venture fell, but your lessons live on.", rule: { kind: "finalDeath" } },
  { id: "boardroom-reaper", name: "The Boardroom Reaper", rarity: "legendary", blurb: "You defeated every demon in the boardroom.", rule: { kind: "allBosses" } },
  { id: "phoenix", name: "The Phoenix", rarity: "rare", blurb: "You rose from under 2 months of runway.", rule: { kind: "phoenix" } },
  { id: "lich-accountant", name: "The Lich Accountant", rarity: "rare", blurb: "Cash flow bends to your ledger.", rule: { kind: "topPillar", pillar: "finance" } },
  { id: "growth-banshee", name: "The Growth Banshee", rarity: "rare", blurb: "Your wail summons customers by the thousand.", rule: { kind: "topPillar", pillar: "marketing" } },
  { id: "alchemist-king", name: "The Alchemist King", rarity: "rare", blurb: "You turn price into gold.", rule: { kind: "topPillar", pillar: "pricing" } },
  { id: "silver-tongue", name: "The Silver-Tongued Lich", rarity: "rare", blurb: "No deal survives your counter-offer.", rule: { kind: "topPillar", pillar: "negotiation" } },
  { id: "moat-warden", name: "The Moat Warden", rarity: "common", blurb: "Rivals break against your walls.", rule: { kind: "topPillar", pillar: "strategy" } },
  { id: "squad-shepherd", name: "The Squad Shepherd", rarity: "common", blurb: "The undead work gladly for you.", rule: { kind: "topPillar", pillar: "operations" } },
  { id: "wandering-necromancer", name: "The Wandering Necromancer", rarity: "common", blurb: "A journeyman of the dark arts.", rule: { kind: "default" } },
];
