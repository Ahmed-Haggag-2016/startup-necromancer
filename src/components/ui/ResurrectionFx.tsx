"use client";

export interface ResurrectionFxProps {
  /** 0..1 strength, proportional to profit change. */
  readonly intensity: number;
  /** Slow-motion golden flourish for a very good month. */
  readonly critical?: boolean;
}

/** Green soul-burst ring and screen flash. Pure CSS; hidden by reduced-motion rules. */
export function ResurrectionFx({ intensity, critical = false }: ResurrectionFxProps) {
  const k = Math.min(1, Math.max(0.15, intensity));
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden">
      <div className="anim-soul-flash absolute inset-0" style={{ opacity: 0.25 + k * 0.5 }} />
      <div className="anim-soul-ring absolute rounded-full border-4 border-emerald-300" style={{ width: `${12 + k * 10}rem`, height: `${12 + k * 10}rem` }} />
      <div className="anim-soul-ring absolute rounded-full border-2 border-emerald-500" style={{ width: `${8 + k * 8}rem`, height: `${8 + k * 8}rem`, animationDelay: "0.15s" }} />
      {critical ? <div className="anim-critical-slowmo absolute rounded-full border-4 border-amber-300" style={{ width: "14rem", height: "14rem" }} /> : null}
    </div>
  );
}
