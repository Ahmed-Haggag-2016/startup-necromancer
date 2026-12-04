/** Profitability combo: x1.5 at streak 2, x2.0 at 4, x3.0 at 6. */
export function comboMultiplier(streak: number): number {
  if (streak >= 6) return 3.0;
  if (streak >= 4) return 2.0;
  if (streak >= 2) return 1.5;
  return 1.0;
}

/** A profitable month extends the streak, any other month resets it to 0. */
export function nextStreak(streak: number, profitable: boolean): number {
  return profitable ? streak + 1 : 0;
}
