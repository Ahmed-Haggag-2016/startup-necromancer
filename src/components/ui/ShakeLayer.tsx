"use client";

import { useEffect, useState, type ReactNode } from "react";

export interface ShakeLayerProps {
  /** Increment to trigger a 400 ms screen shake. Disabled by reduced-motion CSS. */
  readonly trigger: number;
  readonly children: ReactNode;
  readonly className?: string;
}

export function ShakeLayer({ trigger, children, className = "" }: ShakeLayerProps) {
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setShaking(true);
    const t = setTimeout(() => setShaking(false), 420);
    return () => clearTimeout(t);
  }, [trigger]);

  return <div className={`${className} ${shaking ? "anim-shake" : ""}`}>{children}</div>;
}
