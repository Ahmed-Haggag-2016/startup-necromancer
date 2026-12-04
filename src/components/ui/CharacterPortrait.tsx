"use client";

import { useId, type ReactNode } from "react";
import { getBoss } from "@/data/bosses";
import { EXPRESSION_WORD, type Expression } from "@/lib/game/portrait";
import type { BossId } from "@/lib/game/types";
import { Brows, Defs, EYE_OPEN, Eye, Mouth, T } from "./portraitParts";
import { useReducedMotion } from "./useReducedMotion";

export type CharacterId = "founder" | "lich" | BossId;

export interface CharacterPortraitProps {
  readonly character: CharacterId;
  readonly expression: Expression;
  /** Width and height in CSS pixels. */
  readonly size?: number;
  readonly className?: string;
}

const NAMES: Readonly<Record<"founder" | "lich", string>> = {
  founder: "Founder Necromancer",
  lich: "Market Lich",
};

export function characterName(c: CharacterId): string {
  return c === "founder" || c === "lich" ? NAMES[c] : getBoss(c).name;
}

interface ArtProps {
  readonly expression: Expression;
  readonly glow: string;
  readonly aura: string;
  readonly motion: boolean;
}

const show = (on: boolean): { opacity: number; transition: string } => ({ opacity: on ? 1 : 0, transition: T });

/* ---------------------------------------------------------------- Founder */

const FOUNDER_LENS: Readonly<Record<Expression, string>> = {
  calm: "#6ee7b7",
  scheming: "#f59e0b",
  triumphant: "#34d399",
  panicked: "#f87171",
  menacing: "#ef4444",
  defeated: "#3f3f46",
};

function auraFor(e: Expression): string {
  switch (e) {
    case "triumphant":
      return "#10b981";
    case "scheming":
      return "#f59e0b";
    case "panicked":
    case "menacing":
      return "#dc2626";
    case "defeated":
      return "#3f3f46";
    case "calm":
      return "#0f766e";
    default: {
      const never: never = e;
      throw new Error(String(never));
    }
  }
}

function FounderArt({ expression: e, glow, aura, motion }: ArtProps) {
  const lens = FOUNDER_LENS[e];
  const dead = e === "defeated";
  const open = EYE_OPEN[e];
  return (
    <g>
      <circle cx={100} cy={100} r={96} fill={`url(#${aura})`} />
      {/* spectral collar */}
      <g style={{ transition: T, opacity: dead ? 0.35 : 0.9 }}>
        <path d="M22 200 Q50 150 100 168 Q150 150 178 200 Z" fill="#064e3b" fillOpacity={0.55} stroke="#34d399" strokeOpacity={0.7} strokeWidth={1.5} />
        <path d="M44 200 Q60 176 84 176 M156 200 Q140 176 116 176" fill="none" stroke="#6ee7b7" strokeOpacity={0.6} strokeWidth={1.5} className={motion ? "portrait-smoke" : undefined} />
      </g>
      {/* hood, slumps when defeated */}
      <g style={{ transform: dead ? "translateY(12px) rotate(3deg)" : "none", transformOrigin: "100px 120px", transition: T }}>
        <path d="M100 8 C44 8 22 70 28 122 C31 152 52 176 100 180 C148 176 169 152 172 122 C178 70 156 8 100 8Z" fill="#0d0d12" stroke="#27272a" strokeWidth={3} />
        <path d="M100 20 C58 22 40 72 44 120 C46 146 64 164 100 167 C136 164 154 146 156 120 C160 72 142 22 100 20Z" fill="#050507" />
        {/* crimson rim light */}
        <path
          d="M100 8 C44 8 22 70 28 122 C31 152 52 176 100 180 C148 176 169 152 172 122 C178 70 156 8 100 8Z"
          fill="none"
          stroke="#ef4444"
          strokeWidth={4}
          className={e === "panicked" && motion ? "portrait-flicker" : undefined}
          style={{ opacity: e === "panicked" ? 0.85 : 0, transition: T }}
          filter={`url(#${glow})`}
        />
        {/* face */}
        <ellipse cx={100} cy={104} rx={40} ry={50} fill={dead ? "#6b7280" : "#b7c4b0"} style={{ transition: T }} />
        <path d="M66 112 Q70 150 100 154 Q130 150 134 112 Q120 132 100 132 Q80 132 66 112Z" fill="#000" opacity={0.12} />
        {/* spectacles */}
        <path d="M96 94 Q100 88 104 94" fill="none" stroke="#d97706" strokeWidth={2.5} />
        <path d="M62 92 L52 88 M138 92 L148 88" stroke="#d97706" strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={80} cy={95} r={17} fill={lens} fillOpacity={dead ? 0.15 : 0.32} stroke="#d97706" strokeWidth={3} style={{ transition: T }} />
        <circle cx={120} cy={95} r={17} fill={lens} fillOpacity={dead ? 0.15 : 0.32} stroke="#d97706" strokeWidth={3} style={{ transition: T }} />
        <Eye cx={80} cy={95} r={5.5} color={lens} open={open} hollow={dead} glow={glow} />
        <Eye cx={120} cy={95} r={5.5} color={lens} open={open} hollow={dead} glow={glow} />
        <Brows left={80} right={120} y={70} expression={e} color="#1c1917" />
        <path d="M100 100 L95 118 Q100 121 105 118" fill="none" stroke="#44403c" strokeWidth={2} strokeLinecap="round" />
        <Mouth cx={100} cy={135} scale={1} expression={e} line="#292524" teeth="#f5f5f4" />
        {/* sweat drop */}
        <path d="M150 62 Q142 78 150 84 Q158 78 150 62Z" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth={1} style={show(e === "panicked")} />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------- Lich */

const LICH_EYE: Readonly<Record<Expression, string>> = {
  calm: "#8b5cf6",
  scheming: "#c084fc",
  triumphant: "#34d399",
  panicked: "#fde68a",
  menacing: "#ef4444",
  defeated: "#52525b",
};

function LichArt({ expression: e, glow, aura, motion }: ArtProps) {
  const eye = LICH_EYE[e];
  const shocked = e === "panicked";
  const dead = e === "defeated";
  const tilt = e === "scheming" ? "rotate(-9deg)" : "rotate(0deg)";
  return (
    <g>
      <circle cx={100} cy={100} r={96} fill={`url(#${aura})`} />
      {/* robe */}
      <path d="M14 200 Q36 160 78 156 L122 156 Q164 160 186 200 Z" fill="#1c1033" stroke="#6d28d9" strokeOpacity={0.6} strokeWidth={2} />
      <path d="M70 156 L58 132 L84 150 M130 156 L142 132 L116 150" fill="#2e1065" stroke="#7c3aed" strokeOpacity={0.6} strokeWidth={1.5} />
      <g style={{ transform: tilt, transformOrigin: "100px 150px", transition: T }}>
        {/* tattered crown */}
        <g>
          <path d="M56 56 L62 22 L80 44 L96 10 L112 42 L132 18 L144 56 L136 52 L128 58 L118 52 L100 58 L84 52 L72 58 Z" fill="#78350f" stroke="#f59e0b" strokeWidth={2} strokeLinejoin="round" />
          <path d="M96 10 L92 20 M132 18 L128 28" stroke="#0c0a09" strokeWidth={2} />
          <path d="M98 14 L96 30 L104 40 L100 54" fill="none" stroke="#fde68a" strokeWidth={2.5} filter={`url(#${glow})`} style={show(shocked)} />
        </g>
        {/* skull */}
        <ellipse cx={100} cy={92} rx={46} ry={48} fill="#d6d3d1" stroke="#78716c" strokeWidth={2} style={{ opacity: dead ? 0.6 : 1, transition: T }} />
        <path d="M64 108 Q66 138 82 146 L118 146 Q134 138 136 108Z" fill="#c7c2bd" />
        {/* eye sockets */}
        <ellipse cx={80} cy={92} rx={14} ry={16} fill="#0c0a09" />
        <ellipse cx={120} cy={92} rx={14} ry={16} fill="#0c0a09" />
        <Eye cx={80} cy={92} r={7} color={eye} open={EYE_OPEN[e]} hollow={dead} glow={glow} />
        <Eye cx={120} cy={92} r={7} color={eye} open={EYE_OPEN[e]} hollow={dead} glow={glow} />
        <Brows left={80} right={120} y={68} expression={e} color="#44403c" width={5} half={13} />
        <path d="M100 106 L93 122 Q100 126 107 122Z" fill="#0c0a09" />
        {/* jaw drops when shocked */}
        <g style={{ transform: shocked ? "translateY(14px)" : "none", transition: T }}>
          <path d="M68 146 Q100 156 132 146 L126 168 Q100 178 74 168Z" fill="#d6d3d1" stroke="#78716c" strokeWidth={2} />
          <path d="M82 148 L82 164 M92 150 L92 168 M108 150 L108 168 M118 148 L118 164" stroke="#78716c" strokeWidth={2} />
        </g>
        <Mouth cx={100} cy={142} scale={0.9} expression={e === "panicked" ? "calm" : e} line="#292524" teeth="#fafaf9" />
        {shocked ? <ellipse cx={100} cy={152} rx={14} ry={8} fill="#0c0a09" opacity={0.85} /> : null}
      </g>
      {/* phylactery */}
      <g>
        <path d="M134 150 Q150 156 156 168" fill="none" stroke="#d97706" strokeWidth={2} />
        <g className={motion ? "portrait-pulse" : undefined}>
          <ellipse cx={160} cy={180} rx={11} ry={15} fill={eye} fillOpacity={0.35} stroke="#f59e0b" strokeWidth={2.5} filter={`url(#${glow})`} style={{ transition: T }} />
          <ellipse cx={160} cy={182} rx={5} ry={8} fill={eye} style={{ transition: T }} />
        </g>
        <rect x={155} y={162} width={10} height={6} fill="#78350f" stroke="#f59e0b" strokeWidth={1.5} />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ Bosses */

interface BossTheme {
  readonly aura: string;
  readonly eye: string;
  readonly accent: string;
}

const BOSS_THEME: Readonly<Record<BossId, BossTheme>> = {
  auditorOfAshes: { aura: "#f59e0b", eye: "#fbbf24", accent: "#d97706" },
  venomVc: { aura: "#84cc16", eye: "#bef264", accent: "#65a30d" },
  hydraOfRivals: { aura: "#dc2626", eye: "#f87171", accent: "#b91c1c" },
  reaperOfRegulators: { aura: "#8b5cf6", eye: "#e9d5ff", accent: "#a78bfa" },
};

interface BossArtProps extends ArtProps {
  readonly id: BossId;
}

/** Horn pair: intact when alive, broken stub plus falling shards when defeated. */
function Horns({ intactL, intactR, stubL, stubR, color, edge, dead }: { readonly intactL: string; readonly intactR: string; readonly stubL: string; readonly stubR: string; readonly color: string; readonly edge: string; readonly dead: boolean }) {
  return (
    <g>
      <g style={show(!dead)}>
        <path d={intactL} fill={color} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
        <path d={intactR} fill={color} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
      </g>
      <g style={show(dead)}>
        <path d={stubL} fill={color} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
        <path d={stubR} fill={color} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
        <g style={{ transform: dead ? "translate(-10px, 26px) rotate(-30deg)" : "translate(0, 0)", transition: T }}>
          <path d="M30 40 L40 26 L44 44Z" fill={color} stroke={edge} strokeWidth={1.5} />
        </g>
        <g style={{ transform: dead ? "translate(12px, 34px) rotate(40deg)" : "translate(0, 0)", transition: T }}>
          <path d="M160 40 L172 28 L170 46Z" fill={color} stroke={edge} strokeWidth={1.5} />
        </g>
      </g>
    </g>
  );
}

function BossShell({ id, expression: e, glow, aura, motion, children }: BossArtProps & { readonly children: ReactNode }) {
  const t = BOSS_THEME[id];
  const dead = e === "defeated";
  const cracked = e === "panicked";
  const roar = e === "menacing";
  return (
    <g>
      {/* aura, cracks open under pressure, dies when defeated */}
      <circle cx={100} cy={100} r={96} fill={`url(#${aura})`} style={{ opacity: dead ? 0.15 : 1, transition: T }} />
      <g style={show(cracked)} stroke="#fafaf9" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${glow})`}>
        <path d="M14 70 L34 82 L26 98 L48 108" />
        <path d="M186 64 L166 78 L176 94 L154 104" />
        <path d="M100 4 L92 22 L106 34 L96 50" />
        <path d="M30 150 L52 144 L48 164" />
        <path d="M172 150 L150 146 L156 166" />
      </g>
      <g className={roar && motion ? "portrait-roar" : undefined} style={{ transform: dead ? "translateY(8px)" : "none", transition: T, transformBox: "fill-box", transformOrigin: "50% 100%" }}>
        {children}
      </g>
      {/* smoke drifts off when the boss is beaten */}
      <g className={motion && !dead ? "portrait-smoke" : undefined} style={{ opacity: dead ? 0.12 : 0.5, transform: dead ? "translateY(-22px)" : "none", transition: "opacity 1.2s ease, transform 1.2s ease" }}>
        <circle cx={34} cy={186} r={20} fill={t.accent} fillOpacity={0.35} />
        <circle cx={100} cy={196} r={26} fill="#1c1917" fillOpacity={0.6} />
        <circle cx={168} cy={186} r={20} fill={t.accent} fillOpacity={0.35} />
      </g>
    </g>
  );
}

/** The Liquidity Reaper (month 3): a hooded collector of burned ledgers with a glowing scythe. */
function ReaperArt(p: BossArtProps) {
  const e = p.expression;
  const t = BOSS_THEME[p.id];
  const dead = e === "defeated";
  return (
    <BossShell {...p}>
      <path d="M150 20 Q196 22 196 86 Q178 54 148 54Z" fill={t.accent} fillOpacity={0.8} stroke={t.eye} strokeWidth={2} filter={`url(#${p.glow})`} />
      <path d="M158 40 L172 190" stroke="#57534e" strokeWidth={5} strokeLinecap="round" />
      <Horns dead={dead} color="#292524" edge={t.accent} intactL="M56 56 Q26 36 34 6 Q50 30 70 42Z" intactR="M144 56 Q174 36 166 6 Q150 30 130 42Z" stubL="M56 56 Q40 44 38 32 L56 40Z" stubR="M144 56 Q160 44 162 32 L144 40Z" />
      <path d="M100 10 C58 22 38 82 46 142 L34 200 L166 200 L154 142 C162 82 142 22 100 10Z" fill="#0c0a09" stroke="#44403c" strokeWidth={3} />
      <ellipse cx={100} cy={98} rx={34} ry={44} fill="#030303" />
      <Eye cx={84} cy={92} r={6.5} color={t.eye} open={EYE_OPEN[p.expression]} hollow={dead} glow={p.glow} />
      <Eye cx={116} cy={92} r={6.5} color={t.eye} open={EYE_OPEN[p.expression]} hollow={dead} glow={p.glow} />
      <Brows left={84} right={116} y={72} expression={e} color={t.accent} width={4} half={10} />
      <Mouth cx={100} cy={128} scale={0.85} expression={e} line={t.eye} teeth="#e7e5e4" shock />
      <path d="M60 170 L140 170 M70 184 L130 184" stroke={t.accent} strokeOpacity={0.5} strokeWidth={2} />
    </BossShell>
  );
}

/** The CAC Leviathan (month 6): a deep-water serpent whose whiskers drag in every wasted dollar. */
function LeviathanArt(p: BossArtProps) {
  const e = p.expression;
  const t = BOSS_THEME[p.id];
  const dead = e === "defeated";
  return (
    <BossShell {...p}>
      <path d="M44 120 Q20 150 34 190 M70 140 Q56 172 70 196 M156 120 Q180 150 166 190 M130 140 Q144 172 130 196" fill="none" stroke="#3f6212" strokeWidth={5} strokeLinecap="round" />
      <path d="M52 78 L44 46 L66 62 L74 30 L90 56 L100 22 L110 56 L126 30 L134 62 L156 46 L148 78Z" fill="#365314" stroke={t.accent} strokeWidth={2} strokeLinejoin="round" />
      <Horns dead={dead} color="#1a2e05" edge={t.eye} intactL="M54 84 Q22 70 14 32 Q46 50 70 70Z" intactR="M146 84 Q178 70 186 32 Q154 50 130 70Z" stubL="M54 84 Q40 78 34 66 L58 74Z" stubR="M146 84 Q160 78 166 66 L142 74Z" />
      <ellipse cx={100} cy={112} rx={66} ry={54} fill="#14210a" stroke="#4d7c0f" strokeWidth={3} />
      <path d="M52 128 Q100 168 148 128 Q140 178 100 182 Q60 178 52 128Z" fill="#1a2e05" stroke="#4d7c0f" strokeWidth={2} />
      <Eye cx={74} cy={96} r={9} color={t.eye} open={EYE_OPEN[e]} hollow={dead} slit glow={p.glow} />
      <Eye cx={126} cy={96} r={9} color={t.eye} open={EYE_OPEN[e]} hollow={dead} slit glow={p.glow} />
      <Brows left={74} right={126} y={74} expression={e} color="#d9f99d" width={5} half={14} />
      <path d="M96 108 L100 114 L104 108" fill="none" stroke="#84cc16" strokeWidth={2} />
      <Mouth cx={100} cy={142} scale={1.55} expression={e} line="#bef264" teeth="#ecfccb" shock />
    </BossShell>
  );
}

/** The Churn Banshee (month 9): a wailing spirit whose scream empties the customer list. */
function BansheeArt(p: BossArtProps) {
  const e = p.expression;
  const t = BOSS_THEME[p.id];
  const dead = e === "defeated";
  return (
    <BossShell {...p}>
      <path d="M72 64 Q14 96 28 198 L76 198 Q56 128 80 92Z" fill="#1e1b4b" stroke="#7f1d1d" strokeWidth={2} />
      <path d="M128 64 Q186 96 172 198 L124 198 Q144 128 120 92Z" fill="#1e1b4b" stroke="#7f1d1d" strokeWidth={2} />
      <path d="M60 130 Q40 160 44 196 M140 130 Q160 160 156 196" fill="none" stroke="#dc2626" strokeOpacity={0.5} strokeWidth={2} />
      <Horns dead={dead} color="#450a0a" edge="#f87171" intactL="M72 50 Q50 40 52 8 Q70 28 88 40Z" intactR="M128 50 Q150 40 148 8 Q130 28 112 40Z" stubL="M72 50 Q60 44 56 34 L74 42Z" stubR="M128 50 Q140 44 144 34 L126 42Z" />
      <ellipse cx={100} cy={98} rx={34} ry={46} fill="#c7d2fe" stroke="#818cf8" strokeWidth={2} style={{ opacity: dead ? 0.5 : 0.95, transition: T }} />
      <ellipse cx={82} cy={92} rx={11} ry={13} fill="#1e1b4b" />
      <ellipse cx={118} cy={92} rx={11} ry={13} fill="#1e1b4b" />
      <Eye cx={82} cy={92} r={6} color={t.eye} open={EYE_OPEN[e]} hollow={dead} glow={p.glow} />
      <Eye cx={118} cy={92} r={6} color={t.eye} open={EYE_OPEN[e]} hollow={dead} glow={p.glow} />
      <Brows left={82} right={118} y={70} expression={e} color="#312e81" width={4} half={11} />
      <Mouth cx={100} cy={130} scale={1.05} expression={e} line="#312e81" teeth="#f5f5f4" shock />
    </BossShell>
  );
}

/** The Valuation Overlord (month 12): a horned executive in a crown, collar and blood-red tie. */
function OverlordArt(p: BossArtProps) {
  const e = p.expression;
  const t = BOSS_THEME[p.id];
  const dead = e === "defeated";
  return (
    <BossShell {...p}>
      <path d="M20 200 Q36 168 78 162 L122 162 Q164 168 180 200Z" fill="#0f0a1e" stroke="#6d28d9" strokeWidth={2} />
      <path d="M84 162 L100 196 L116 162Z" fill="#f5f5f4" />
      <path d="M96 168 L104 168 L108 196 L100 200 L92 196Z" fill="#b91c1c" />
      <Horns dead={dead} color="#3b0764" edge="#f59e0b" intactL="M56 70 Q6 66 8 8 Q38 24 72 52Z" intactR="M144 70 Q194 66 192 8 Q162 24 128 52Z" stubL="M56 70 Q30 66 22 52 L58 56Z" stubR="M144 70 Q170 66 178 52 L142 56Z" />
      <path d="M52 62 Q100 28 148 62 L158 122 Q152 170 100 184 Q48 170 42 122Z" fill="#2e1065" stroke="#7c3aed" strokeWidth={3} />
      <path d="M54 66 Q100 42 146 66 L146 80 Q100 60 54 80Z" fill="#92400e" stroke="#f59e0b" strokeWidth={2} />
      <path d="M96 52 L100 40 L104 52 L100 62Z" fill="#fde68a" stroke="#f59e0b" strokeWidth={1.5} filter={`url(#${p.glow})`} />
      <Eye cx={76} cy={100} r={8} color={t.eye} open={EYE_OPEN[e]} hollow={dead} glow={p.glow} />
      <Eye cx={124} cy={100} r={8} color={t.eye} open={EYE_OPEN[e]} hollow={dead} glow={p.glow} />
      <Brows left={76} right={124} y={82} expression={e} color="#fde68a" width={5} half={14} />
      <path d="M100 106 L94 124 Q100 128 106 124" fill="none" stroke="#5b21b6" strokeWidth={2.5} strokeLinecap="round" />
      <Mouth cx={100} cy={148} scale={1.15} expression={e} line="#e9d5ff" teeth="#f5f5f4" shock />
    </BossShell>
  );
}

function auraColor(c: CharacterId, e: Expression): string {
  if (c === "founder") return auraFor(e);
  if (c === "lich") return e === "panicked" ? "#f59e0b" : e === "defeated" ? "#3f3f46" : "#7c3aed";
  return e === "triumphant" ? "#dc2626" : BOSS_THEME[c].aura;
}

function Art({ character, ...p }: ArtProps & { readonly character: CharacterId }) {
  switch (character) {
    case "founder":
      return <FounderArt {...p} />;
    case "lich":
      return <LichArt {...p} />;
    case "auditorOfAshes":
      return <ReaperArt {...p} id={character} />;
    case "venomVc":
      return <LeviathanArt {...p} id={character} />;
    case "hydraOfRivals":
      return <BansheeArt {...p} id={character} />;
    case "reaperOfRegulators":
      return <OverlordArt {...p} id={character} />;
    default: {
      const never: never = character;
      throw new Error(String(never));
    }
  }
}

/**
 * Procedural dark-fantasy portrait. Pure inline SVG, no image files. The face is an
 * ARIA image whose label names the character and the current expression.
 */
export function CharacterPortrait({ character, expression, size = 120, className = "" }: CharacterPortraitProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduced = useReducedMotion();
  const glow = `glow-${uid}`;
  const aura = `aura-${uid}`;
  const label = `${characterName(character)} portrait, expression: ${EXPRESSION_WORD[expression]}`;
  return (
    <svg
      role="img"
      aria-label={label}
      data-character={character}
      data-expression={expression}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible ${className}`}
    >
      <Defs glow={glow} aura={aura} auraColor={auraColor(character, expression)} />
      <g className={reduced ? undefined : "portrait-idle"}>
        <Art character={character} expression={expression} glow={glow} aura={aura} motion={!reduced} />
      </g>
    </svg>
  );
}
