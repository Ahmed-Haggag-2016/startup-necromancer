import { RITUALS } from "@/data/rituals";
import type { Ritual } from "./types";
import { mixSeed, mulberry32, shuffleSeeded } from "./rng";

function drawRaw(seed: number, month: number): readonly Ritual[] {
  return shuffleSeeded(RITUALS, mulberry32(mixSeed(seed, month, 303)));
}

/** Three Dark Rituals per turn, seeded, avoiding last turn's picks when possible. */
export function drawRituals(seed: number, month: number): readonly Ritual[] {
  const raw = drawRaw(seed, month);
  if (month <= 1) return raw.slice(0, 3);
  const prev = new Set(drawRaw(seed, month - 1).slice(0, 3).map((r) => r.id));
  const fresh = raw.filter((r) => !prev.has(r.id));
  return [...fresh, ...raw.filter((r) => prev.has(r.id))].slice(0, 3);
}
