import { describe, expect, it } from "vitest";
import { ARCHETYPES } from "./archetypes";
import { BOSSES } from "./bosses";
import { CLASSES } from "./classes";
import { DILEMMAS } from "./dilemmas";
import { EVENTS } from "./events";
import { GRIMOIRE } from "./grimoire";
import { RELICS } from "./relics";
import { RITUALS } from "./rituals";
import { PILLARS } from "@/lib/game/types";

const unique = (ids: readonly string[]): boolean => new Set(ids).size === ids.length;

describe("data integrity", () => {
  it("has the required counts", () => {
    expect(CLASSES).toHaveLength(3);
    expect(EVENTS.length).toBeGreaterThanOrEqual(24);
    expect(GRIMOIRE.length).toBeGreaterThanOrEqual(EVENTS.length);
    expect(RELICS.filter((r) => r.rarity !== "legendary").length).toBeGreaterThanOrEqual(8);
    expect(RELICS.filter((r) => r.rarity === "legendary")).toHaveLength(4);
    expect(RITUALS.length).toBeGreaterThanOrEqual(12);
    expect(BOSSES.map((b) => b.month)).toEqual([3, 6, 9, 12]);
    expect(ARCHETYPES.length).toBeGreaterThanOrEqual(8);
  });

  it("has unique ids", () => {
    expect(unique(EVENTS.map((e) => e.id))).toBe(true);
    expect(unique(GRIMOIRE.map((c) => c.id))).toBe(true);
    expect(unique(RELICS.map((r) => r.id))).toBe(true);
    expect(unique(RITUALS.map((r) => r.id))).toBe(true);
    expect(unique(ARCHETYPES.map((a) => a.id))).toBe(true);
  });

  it("links every event to an existing card of the same pillar", () => {
    for (const e of EVENTS) {
      const card = GRIMOIRE.find((c) => c.id === e.cardId);
      expect(card, e.id).toBeDefined();
      expect(card?.pillar).toBe(e.pillar);
    }
    expect(unique(EVENTS.map((e) => e.cardId))).toBe(true);
  });

  it("covers every pillar in events, cards and rituals", () => {
    for (const p of PILLARS) {
      expect(EVENTS.filter((e) => e.pillar === p).length).toBeGreaterThanOrEqual(4);
      expect(GRIMOIRE.filter((c) => c.pillar === p).length).toBeGreaterThanOrEqual(4);
      expect(RITUALS.filter((r) => r.pillar === p).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("links bosses to dilemmas and legendary relics", () => {
    for (const b of BOSSES) {
      const d = DILEMMAS.find((x) => x.id === b.dilemmaId);
      expect(d, b.id).toBeDefined();
      expect(d?.seconds).toBe(15);
      expect(d?.options.length).toBeGreaterThanOrEqual(3);
      expect(d?.options.length).toBeLessThanOrEqual(4);
      expect(d?.options.some((o) => o.quality === "best")).toBe(true);
      const relic = RELICS.find((r) => r.id === b.legendaryRelic);
      expect(relic?.rarity).toBe("legendary");
      expect(relic?.unlock).toEqual({ kind: "bossVictory", bossId: b.id });
    }
  });

  it("references only existing cards in relic unlocks", () => {
    for (const r of RELICS) {
      if (r.unlock.kind === "cardSet") {
        for (const c of r.unlock.cards) expect(GRIMOIRE.some((g) => g.id === c)).toBe(true);
      }
    }
  });

  it("keeps GhostSaaS margin at 0.80 and ZombieMart at 2x volume", () => {
    expect(CLASSES.find((c) => c.id === "ghostSaas")?.start.grossMargin).toBe(0.8);
    expect(CLASSES.find((c) => c.id === "zombieMart")?.start.volumeMultiplier).toBe(2);
    expect(CLASSES.find((c) => c.id === "zombieMart")?.start.grossMargin).toBe(0.28);
  });

  it("frames boss dilemmas as thought experiments so they never contradict the live HUD", () => {
    for (const d of DILEMMAS) {
      if (/\d/.test(d.question)) expect(d.question, d.id).toMatch(/^(Suppose|Imagine|Picture)\b/);
      expect(d.question, d.id).toMatch(/not your live books/);
      // No present-tense claim about the player's own stats ("You have 2 months...").
      expect(d.question, d.id).not.toMatch(/\b(you have|your (runway|cash|margin|churn))\b[^.?]*\d/i);
    }
  });

  it("names the four quarterly bosses after the metrics they test", () => {
    expect(BOSSES.map((b) => b.name)).toEqual(["The Liquidity Reaper", "The CAC Leviathan", "The Churn Banshee", "The Valuation Overlord"]);
    const banshee = BOSSES.find((b) => b.id === "hydraOfRivals");
    expect(banshee?.thresholds.map((t) => t.metric)).toEqual(["churn", "mrr"]);
  });
});
