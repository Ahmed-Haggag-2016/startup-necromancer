"use client";

import { formatRatio } from "@/lib/economics";
import { Tooltip } from "@/components/ui/Tooltip";

export interface PowerMeterProps {
  readonly ratio: number;
}

/** Needle position 0..1 along the semicircle: log2(ratio + 1) / 4. */
export function needleFraction(ratio: number): number {
  return Math.min(1, Math.max(0, Math.log2(ratio + 1) / 4));
}

function arc(f0: number, f1: number): string {
  const pt = (f: number): string => {
    const a = Math.PI * (1 - f);
    return `${50 + 40 * Math.cos(a)} ${50 - 40 * Math.sin(a)}`;
  };
  return `M${pt(f0)} A40 40 0 0 1 ${pt(f1)}`;
}

export function PowerMeter({ ratio }: PowerMeterProps) {
  const f = needleFraction(ratio);
  const z1 = needleFraction(1);
  const z3 = needleFraction(3);
  const zone = ratio < 1 ? "text-red-400" : ratio < 3 ? "text-amber-300" : "text-emerald-300";
  return (
    <div className="w-32 text-center" role="img" aria-label={`LTV to CAC ratio ${formatRatio(ratio)}`}>
      <div className="text-[10px] uppercase tracking-widest text-stone-400">
        <Tooltip term="LTV:CAC ratio">Power Meter</Tooltip>
      </div>
      <svg viewBox="0 0 100 58" className="h-14 w-full">
        <path d={arc(0, z1)} stroke="#EF4444" strokeWidth="7" fill="none" opacity="0.8" />
        <path d={arc(z1, z3)} stroke="#F59E0B" strokeWidth="7" fill="none" opacity="0.8" />
        <path d={arc(z3, 1)} stroke="#10B981" strokeWidth="7" fill="none" opacity="0.8" />
        <g style={{ transform: `rotate(${f * 180 - 90}deg)`, transformOrigin: "50px 50px", transition: "transform 0.9s cubic-bezier(0.3,1.4,0.5,1)" }}>
          <line x1="50" y1="50" x2="50" y2="14" stroke="#e7e5e4" strokeWidth="2" strokeLinecap="round" />
        </g>
        <circle cx="50" cy="50" r="3.5" fill="#e7e5e4" />
      </svg>
      <div className={`text-sm font-bold tabular-nums ${zone}`}>{formatRatio(ratio)}</div>
    </div>
  );
}
