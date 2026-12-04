import { getClass } from "@/data/classes";
import { selectArchetype } from "./archetype";
import { money } from "./format";
import { founderCardExpression, type Expression } from "./portrait";
import { drawFounderPortrait } from "./portraitCanvas";
import type { GameState, RunOutcome } from "./types";
import { rankFor, totalXp } from "./xp";

export interface CardModel {
  readonly classTitle: string;
  readonly rarity: "common" | "rare" | "legendary";
  readonly name: string;
  readonly blurb: string;
  readonly rank: string;
  /** Founder Necromancer face drawn on the card. */
  readonly expression: Expression;
  readonly stats: ReadonlyArray<readonly [string, string]>;
}

export function buildCardModel(state: GameState, outcome: RunOutcome): CardModel {
  const a = selectArchetype(state, outcome);
  const last = state.history[state.history.length - 1];
  const total = totalXp(state.xp);
  return {
    classTitle: getClass(state.classId).title,
    rarity: a.rarity,
    name: a.name,
    blurb: a.blurb,
    rank: rankFor(total).title,
    expression: founderCardExpression(outcome),
    stats: [
      ["Final cash", money(state.venture.cash)],
      ["Months", `${state.history.length} / 12`],
      ["Bosses slain", `${state.bossesDefeated.length} / 4`],
      ["LTV:CAC", `${last ? last.metrics.ltvToCac.toFixed(1) : "0"}:1`],
      ["Business IQ", `${total} XP`],
    ],
  };
}

/** Plain-text fallback for clipboard sharing. */
export function cardShareText(card: CardModel): string {
  const lines = card.stats.map(([k, v]) => `${k}: ${v}`);
  return [`Startup Necromancer: ${card.name} (${card.rarity})`, card.blurb, ...lines, `Rank: ${card.rank}`].join("\n");
}

const RARITY_COLOR: Readonly<Record<CardModel["rarity"], string>> = {
  common: "#a8a29e",
  rare: "#34d399",
  legendary: "#f59e0b",
};

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): readonly string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      out.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) out.push(line);
  return out;
}

/** Draws the card on a 5:7 canvas. Returns null when Canvas 2D is unavailable (SSR, jsdom). */
export function drawCard(card: CardModel): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 750;
  canvas.height = 1050;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const color = RARITY_COLOR[card.rarity];

  const bg = ctx.createLinearGradient(0, 0, 0, 1050);
  bg.addColorStop(0, "#1c1917");
  bg.addColorStop(1, "#09090b");
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, 750, 1050);
  ctx.fillStyle = bg;
  ctx.fillRect(30, 30, 690, 990);
  ctx.lineWidth = 12;
  ctx.strokeStyle = color;
  ctx.strokeRect(30, 30, 690, 990);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 26px sans-serif";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(card.classTitle.toUpperCase(), 70, 100);
  ctx.textAlign = "right";
  ctx.fillText(card.rarity.toUpperCase(), 680, 100);
  ctx.textAlign = "left";

  drawFounderPortrait(ctx, 375, 220, 200, card.expression);

  ctx.fillStyle = "#fef3c7";
  ctx.font = "bold 60px Georgia, serif";
  let y = 370;
  for (const l of wrap(ctx, card.name, 610)) {
    ctx.fillText(l, 70, y);
    y += 64;
  }
  ctx.font = "italic 28px Georgia, serif";
  y += 4;
  for (const l of wrap(ctx, card.blurb, 610)) {
    ctx.fillText(l, 70, y);
    y += 38;
  }

  y = Math.max(y + 30, 600);
  ctx.fillStyle = "#e7e5e4";
  ctx.font = "30px sans-serif";
  for (const [k, v] of card.stats) {
    ctx.textAlign = "left";
    ctx.fillText(k, 70, y);
    ctx.textAlign = "right";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(v, 680, y);
    ctx.font = "30px sans-serif";
    y += 50;
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#34d399";
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText(card.rank, 375, 960);
  ctx.textAlign = "left";
  return canvas;
}

/** Renders the card to a PNG blob, or null when Canvas is unavailable. */
export function renderCardPng(card: CardModel): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      const canvas = drawCard(card);
      if (!canvas) return resolve(null);
      canvas.toBlob((b) => resolve(b), "image/png");
    } catch {
      resolve(null);
    }
  });
}
