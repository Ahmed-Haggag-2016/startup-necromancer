import type { CSSProperties } from "react";
import type { Expression } from "@/lib/game/portrait";

/** Smooth expression changes. Under reduced motion the global rule shortens every transition to ~0. */
export const T = "transform .35s ease, opacity .35s ease, fill .35s ease, stroke .35s ease";

interface BrowPose {
  readonly rot: number;
  readonly dy: number;
}

/** [left, right] brow pose per face. Positive rot on the left brow slants it angry (inner end down). */
const BROWS: Readonly<Record<Expression, readonly [BrowPose, BrowPose]>> = {
  calm: [{ rot: 0, dy: 0 }, { rot: 0, dy: 0 }],
  scheming: [{ rot: 10, dy: 1 }, { rot: 4, dy: -8 }],
  triumphant: [{ rot: -5, dy: -6 }, { rot: 5, dy: -6 }],
  panicked: [{ rot: -16, dy: -7 }, { rot: 16, dy: -7 }],
  menacing: [{ rot: 22, dy: 2 }, { rot: -22, dy: 2 }],
  defeated: [{ rot: -10, dy: 5 }, { rot: 10, dy: 5 }],
};

/** How wide the eye opens, by face. */
export const EYE_OPEN: Readonly<Record<Expression, number>> = {
  calm: 1,
  scheming: 0.55,
  triumphant: 0.9,
  panicked: 1.45,
  menacing: 0.75,
  defeated: 0.3,
};

interface MouthDef {
  readonly d: string;
  readonly open: boolean;
  readonly teeth?: string;
}

function mouthFor(e: Expression, shock: boolean): MouthDef {
  switch (e) {
    case "calm":
      return { d: "M-12 4 Q0 6 12 4", open: false };
    case "scheming":
      return { d: "M-13 7 Q-2 6 6 3 Q13 0 16 -6", open: false };
    case "triumphant":
      return { d: "M-19 -3 Q0 4 19 -3 Q14 20 0 21 Q-14 20 -19 -3Z", open: true, teeth: "M-16 -1 Q0 5 16 -1" };
    case "panicked":
      return shock
        ? { d: "M-9 0 Q0 -7 9 0 Q13 16 0 20 Q-13 16 -9 0Z", open: true }
        : { d: "M-14 10 Q-7 1 0 5 Q7 1 14 10", open: false };
    case "menacing":
      return {
        d: "M-22 -4 Q0 6 22 -4 Q16 24 0 26 Q-16 24 -22 -4Z",
        open: true,
        teeth: "M-20 -2 L-15 6 L-10 0 L-5 8 L0 1 L5 8 L10 0 L15 6 L20 -2",
      };
    case "defeated":
      return { d: "M-10 9 Q0 5 10 9", open: false };
    default: {
      const never: never = e;
      throw new Error(`Unknown expression ${String(never)}`);
    }
  }
}

const ALL: readonly Expression[] = ["calm", "scheming", "triumphant", "panicked", "menacing", "defeated"];

export interface MouthProps {
  readonly cx: number;
  readonly cy: number;
  readonly scale: number;
  readonly expression: Expression;
  readonly line: string;
  readonly teeth?: string;
  readonly inside?: string;
  /** Panicked mouth is a shocked open O instead of a tense frown. */
  readonly shock?: boolean;
}

/** Every mouth shape is drawn and cross-faded, so expression changes ease in without path morphing. */
export function Mouth({ cx, cy, scale, expression, line, teeth = "#e7e5e4", inside = "#0a0a0a", shock = false }: MouthProps) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      {ALL.map((e) => {
        const m = mouthFor(e, shock);
        const on: CSSProperties = { opacity: e === expression ? 1 : 0, transition: T };
        return (
          <g key={e} style={on}>
            <path d={m.d} fill={m.open ? inside : "none"} stroke={line} strokeWidth={m.open ? 2 : 3} strokeLinecap="round" strokeLinejoin="round" />
            {m.teeth ? <path d={m.teeth} fill="none" stroke={teeth} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /> : null}
          </g>
        );
      })}
    </g>
  );
}

export interface BrowsProps {
  readonly left: number;
  readonly right: number;
  readonly y: number;
  readonly expression: Expression;
  readonly color: string;
  readonly width?: number;
  readonly half?: number;
}

export function Brows({ left, right, y, expression, color, width = 4, half = 11 }: BrowsProps) {
  const [l, r] = BROWS[expression];
  const one = (cx: number, p: BrowPose, key: string) => (
    <g key={key} style={{ transform: `translate(${cx}px, ${y + p.dy}px) rotate(${p.rot}deg)`, transition: T }}>
      <path d={`M${-half} 0 L${half} 0`} stroke={color} strokeWidth={width} strokeLinecap="round" />
    </g>
  );
  return (
    <>
      {one(left, l, "l")}
      {one(right, r, "r")}
    </>
  );
}

export interface EyeProps {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly color: string;
  readonly open: number;
  /** Hollow, dimmed eye with no glow. */
  readonly hollow?: boolean;
  readonly slit?: boolean;
  /** Reference to the shared glow filter id. */
  readonly glow: string;
}

export function Eye({ cx, cy, r, color, open, hollow = false, slit = false, glow }: EyeProps) {
  return (
    <g style={{ transform: `translate(${cx}px, ${cy}px) scale(1, ${open})`, transition: T }}>
      <circle r={r * 1.9} fill={color} style={{ opacity: hollow ? 0 : 0.3, transition: T }} filter={`url(#${glow})`} />
      <circle r={r} fill={hollow ? "#27272a" : color} style={{ transition: T }} filter={hollow ? undefined : `url(#${glow})`} />
      {slit ? <ellipse rx={r * 0.28} ry={r * 0.95} fill="#050505" /> : null}
      {hollow ? null : <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.25} fill="#ffffff" opacity={0.8} />}
    </g>
  );
}

export interface DefsProps {
  readonly glow: string;
  readonly aura: string;
  readonly auraColor: string;
}

/** Shared glow filter and aura gradient. Ids come from useId so several portraits can share a page. */
export function Defs({ glow, aura, auraColor }: DefsProps) {
  return (
    <defs>
      <filter id={glow} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <radialGradient id={aura} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={auraColor} stopOpacity={0.55} style={{ transition: "stop-color .35s ease" }} />
        <stop offset="100%" stopColor={auraColor} stopOpacity={0} style={{ transition: "stop-color .35s ease" }} />
      </radialGradient>
    </defs>
  );
}
