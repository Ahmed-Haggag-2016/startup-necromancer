"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface BurstCanvasProps {
  readonly count?: number;
  readonly colors?: readonly string[];
  readonly className?: string;
}

const DEFAULT_COLORS: readonly string[] = ["#f59e0b", "#fcd34d", "#e7e5e4", "#d6d3d1", "#10b981"];
const MAX_COUNT = 120;
const LIFE_MS = 2600;

interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
}

/** One-shot burst of bone and gold shards. Draws nothing and runs no loop under reduced motion. */
export function BurstCanvas({ count = 70, colors = DEFAULT_COLORS, className = "" }: BurstCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  // A string key keeps the effect from re-running when callers pass a fresh array literal.
  const colorKey = colors.join(",");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduced) return;
    const palette = colorKey.split(",");
    const c = canvas.getContext("2d");
    if (!c) return;
    const rect = canvas.getBoundingClientRect();
    const w = (canvas.width = Math.max(1, Math.floor(rect.width)));
    const h = (canvas.height = Math.max(1, Math.floor(rect.height)));
    const n = Math.min(MAX_COUNT, count);
    const shards: Shard[] = Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const sp = 5 + Math.random() * 9;
      return {
        x: w / 2,
        y: h * 0.35,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.4,
        w: 4 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        color: palette[i % palette.length],
      };
    });
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number): void => {
      const age = now - t0;
      c.clearRect(0, 0, w, h);
      if (age >= LIFE_MS) return;
      c.globalAlpha = Math.max(0, 1 - age / LIFE_MS);
      for (const s of shards) {
        s.vy += 0.28;
        s.vx *= 0.99;
        s.x += s.vx;
        s.y += s.vy;
        s.rot += s.vr;
        c.save();
        c.translate(s.x, s.y);
        c.rotate(s.rot);
        c.fillStyle = s.color;
        c.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
        c.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [count, colorKey, reduced]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
