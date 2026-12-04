import type { Allocation } from "./types";

export type Channel = keyof Allocation;
export const CHANNELS: readonly Channel[] = ["rd", "marketing", "wellness", "debt"];

/**
 * Sets one channel and rescales the others proportionally so the total stays exactly 100.
 * All values are integers in [0, 100].
 */
export function rebalance(alloc: Allocation, channel: Channel, rawValue: number): Allocation {
  const value = Math.min(100, Math.max(0, Math.round(rawValue)));
  const others = CHANNELS.filter((c) => c !== channel);
  const remaining = 100 - value;
  const otherTotal = others.reduce((s, c) => s + alloc[c], 0);
  const next: Record<Channel, number> = { ...alloc, [channel]: value };
  if (otherTotal === 0) {
    const base = Math.floor(remaining / others.length);
    others.forEach((c) => {
      next[c] = base;
    });
  } else {
    others.forEach((c) => {
      next[c] = Math.floor((alloc[c] / otherTotal) * remaining);
    });
  }
  let diff = 100 - CHANNELS.reduce((s, c) => s + next[c], 0);
  const order = [...others].sort((a, b) => next[b] - next[a]);
  let i = 0;
  while (diff > 0) {
    next[order[i % order.length]] += 1;
    diff -= 1;
    i += 1;
  }
  return next;
}
