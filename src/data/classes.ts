import type { ClassId, CompanyClass } from "@/lib/game/types";

export const CLASSES: readonly CompanyClass[] = [
  {
    id: "ghostSaas",
    title: "GhostSaaS",
    subtitle: "Arcane Software",
    blurb:
      "A haunted subscription spellbook. Fat 80% gross margin, but customers vanish like ghosts.",
    curses: ["High monthly churn (9%)", "Needs steady Soul Harvesting"],
    start: {
      cash: 100000,
      debt: 0,
      customers: 220,
      price: 60,
      grossMargin: 0.8,
      baseChurn: 0.09,
      cac: 90,
      fixedCosts: 8000,
      rdBurn: 3000,
      interestRate: 0.01,
      elasticity: 1.2,
      morale: 65,
      productQuality: 55,
      volumeMultiplier: 1,
      manaCap: 12000,
    },
  },
  {
    id: "zombieMart",
    title: "ZombieMart",
    subtitle: "Merchant Guild",
    blurb:
      "A shambling horde of low-ticket customers. Twice the volume, razor-thin 28% gross margin.",
    curses: ["Thin 28% gross margin", "Highly price-elastic buyers"],
    start: {
      cash: 70000,
      debt: 15000,
      customers: 900,
      price: 18,
      grossMargin: 0.28,
      baseChurn: 0.04,
      cac: 14,
      fixedCosts: 4500,
      rdBurn: 500,
      interestRate: 0.012,
      elasticity: 2.0,
      morale: 60,
      productQuality: 50,
      volumeMultiplier: 2,
      manaCap: 8000,
    },
  },
  {
    id: "bloodTech",
    title: "BloodTech",
    subtitle: "Forge & Hardware",
    blurb:
      "Enterprise hardware forged in blood. Huge tickets and loyal clients, crushed under debt and R&D burn.",
    curses: ["Heavy debt ($220k)", "Heavy R&D burn"],
    start: {
      cash: 180000,
      debt: 220000,
      customers: 14,
      price: 900,
      grossMargin: 0.55,
      baseChurn: 0.03,
      cac: 3000,
      fixedCosts: 5000,
      rdBurn: 4000,
      interestRate: 0.008,
      elasticity: 0.7,
      morale: 60,
      productQuality: 60,
      volumeMultiplier: 1,
      manaCap: 15000,
    },
  },
];

export function getClass(id: ClassId): CompanyClass {
  const found = CLASSES.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown class: ${id}`);
  return found;
}
