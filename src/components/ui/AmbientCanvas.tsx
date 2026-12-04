"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

const MAX_PARTICLES = 48;

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  hue: "ember" | "wisp";
}

function spawn(w: number, h: number, anywhere: boolean): Mote {
  const wisp = Math.random() < 0.4;
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 10,
    r: wisp ? 2 + Math.random() * 3 : 0.8 + Math.random() * 1.6,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -(0.15 + Math.random() * (wisp ? 0.25 : 0.55)),
    phase: Math.random() * Math.PI * 2,
    hue: wisp ? "wisp" : "ember",
  };
}

/** Decorative candlelit layer: drifting embers and spirit wisps behind the game. Static under reduced motion. */
export function AmbientCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduced) return;
    const c = canvas.getContext("2d");
    if (!c) return;
    let w = 0;
    let h = 0;
    // Back the canvas with device pixels so embers stay crisp on retina screens; draw in CSS pixels.
    const resize = (): void => {
      const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const motes = Array.from({ length: MAX_PARTICLES }, () => spawn(w, h, true));
    let raf = 0;

    const frame = (t: number): void => {
      c.clearRect(0, 0, w, h);
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx + Math.sin(t / 1800 + m.phase) * 0.15;
        m.y += m.vy;
        if (m.y < -10) motes[i] = spawn(w, h, false);
        const flicker = 0.55 + 0.45 * Math.sin(t / 300 + m.phase * 3);
        const color = m.hue === "wisp" ? "16,185,129" : "245,158,11";
        const g = c.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
        g.addColorStop(0, `rgba(${color},${0.55 * flicker})`);
        g.addColorStop(1, `rgba(${color},0)`);
        c.fillStyle = g;
        c.beginPath();
        c.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
        c.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = (): void => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const stop = (): void => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = (): void => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={ref} className="h-full w-full" />
      <div className="anim-candle absolute inset-0 candle-vignette" />
    </div>
  );
}
