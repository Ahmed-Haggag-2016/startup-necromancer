import { PILLAR_XP_MAX, RANKS, type Rank } from "@/data/ranks";
import { PILLARS, type Pillar, type PillarXp } from "./types";

export function emptyXp(): PillarXp {
  return { strategy: 0, pricing: 0, marketing: 0, finance: 0, operations: 0, negotiation: 0 };
}

export function totalXp(xp: PillarXp): number {
  return PILLARS.reduce((sum, p) => sum + xp[p], 0);
}

export function addXp(xp: PillarXp, gain: Partial<Record<Pillar, number>>): PillarXp {
  const out: Record<Pillar, number> = { ...xp };
  for (const p of PILLARS) {
    out[p] = Math.min(PILLAR_XP_MAX, Math.max(0, xp[p] + (gain[p] ?? 0)));
  }
  return out;
}

export function rankIndex(total: number): number {
  let idx = 0;
  RANKS.forEach((r, i) => {
    if (total >= r.minXp) idx = i;
  });
  return idx;
}

export function rankFor(total: number): Rank {
  return RANKS[rankIndex(total)];
}

export function nextRank(total: number): Rank | null {
  return RANKS[rankIndex(total) + 1] ?? null;
}

/** Progress 0..1 toward the next rank (1 at max rank). */
export function rankProgress(total: number): number {
  const cur = rankFor(total);
  const next = nextRank(total);
  if (!next) return 1;
  return (total - cur.minXp) / (next.minXp - cur.minXp);
}

export function weakestPillar(xp: PillarXp): Pillar {
  return PILLARS.reduce((w, p) => (xp[p] < xp[w] ? p : w), PILLARS[0]);
}

export function strongestPillar(xp: PillarXp): Pillar {
  return PILLARS.reduce((w, p) => (xp[p] > xp[w] ? p : w), PILLARS[0]);
}

export const PILLAR_LABELS: Readonly<Record<Pillar, string>> = {
  strategy: "Strategy & Moat",
  pricing: "Pricing & Margin",
  marketing: "Marketing & Growth",
  finance: "Finance & Cash Flow",
  operations: "Operations & Morale",
  negotiation: "Negotiation & Crisis",
};
