"use client";

import { useEffect, useRef, useState } from "react";
import { playSfx } from "@/lib/audio";

export interface DilemmaTimerProps {
  readonly seconds: number;
  readonly onTimeout: () => void;
}

/** 15 second countdown with a rising pressure bar. Calls onTimeout once at zero. */
export function DilemmaTimer({ seconds, onTimeout }: DilemmaTimerProps) {
  const [remaining, setRemaining] = useState(seconds * 1000);
  const timeoutRef = useRef(onTimeout);
  const lastWhole = useRef(seconds);

  useEffect(() => {
    timeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      setRemaining(left);
      const whole = Math.ceil(left / 1000);
      if (whole <= 5 && whole > 0 && whole !== lastWhole.current) playSfx("heartbeat");
      lastWhole.current = whole;
      if (left <= 0) {
        clearInterval(id);
        timeoutRef.current();
      }
    }, 100);
    return () => clearInterval(id);
  }, [seconds]);

  const whole = Math.ceil(remaining / 1000);
  const pressure = 1 - remaining / (seconds * 1000);
  const urgent = whole <= 5;
  return (
    <div>
      <div className="flex items-end justify-between">
        <span className="text-xs uppercase tracking-widest text-stone-400">Pressure</span>
        <span
          role="timer"
          aria-label={`${whole} seconds left`}
          className={`font-display text-5xl tabular-nums ${urgent ? "anim-pulse text-red-400 drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]" : "text-amber-200"}`}
        >
          {whole}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded bg-stone-800">
        <div className={`h-full ${urgent ? "bg-red-600" : "bg-amber-500"}`} style={{ width: `${pressure * 100}%`, transition: "width 0.1s linear" }} />
      </div>
    </div>
  );
}
