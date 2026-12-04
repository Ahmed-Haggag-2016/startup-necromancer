"use client";

import { useEffect } from "react";
import { playSfx } from "@/lib/audio";

export interface EcgLifelineProps {
  readonly runwayMonths: number;
}

const PATTERN =
  "L40 24 L46 20 L52 24 L70 24 L76 30 L82 4 L88 42 L94 24 L120 24 Q130 12 140 24 L200 24";

function buildPath(): string {
  let d = "M0 24";
  for (let i = 0; i < 3; i++) {
    d += PATTERN.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m, x: string, y: string) => `${Number(x) + i * 200} ${y}`);
  }
  return d;
}

const PATH = buildPath();

export function ecgColor(runwayMonths: number): string {
  if (runwayMonths < 3) return "#EF4444";
  if (runwayMonths < 6) return "#F59E0B";
  return "#10B981";
}

/** Animated SVG lifeline. Color and beat rate follow runway; color changes fade smoothly. */
export function EcgLifeline({ runwayMonths }: EcgLifelineProps) {
  const critical = runwayMonths < 3;
  const color = ecgColor(runwayMonths);
  const beatSeconds = critical ? 0.8 : runwayMonths < 6 ? 1.3 : 1.8;

  useEffect(() => {
    if (!critical) return;
    const id = setInterval(() => playSfx("heartbeat"), 1600);
    return () => clearInterval(id);
  }, [critical]);

  const label = critical ? "critical" : runwayMonths < 6 ? "cautionary" : "healthy";

  return (
    <div className="min-w-[10rem]" role="img" aria-label={`Lifeline is ${label}`}>
      <div className="text-[10px] uppercase tracking-widest text-stone-400">Lifeline</div>
      <div
        className={`relative h-12 w-52 overflow-hidden rounded border border-stone-700 bg-black ${critical ? "anim-heart-pulse" : ""}`}
        style={{ ...(critical ? {} : { boxShadow: `inset 0 0 14px ${color}33, 0 0 12px ${color}44` }), transition: "box-shadow 0.8s ease" }}
      >
        <svg width="600" height="48" viewBox="0 0 600 48" className="ecg-scroll absolute left-0 top-0" style={{ animationDuration: `${beatSeconds}s` }}>
          <path
            d={PATH}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            style={{ stroke: color, transition: "stroke 0.8s ease", filter: `drop-shadow(0 0 4px ${color})` }}
          />
        </svg>
      </div>
    </div>
  );
}
