import { describe, expect, it } from "vitest";
import { mixSeed, mulberry32, pick, shuffleSeeded } from "./rng";

describe("rng", () => {
  it("is deterministic for the same seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 20; i++) expect(a()).toBe(b());
  });

  it("differs across seeds and stays in [0, 1)", () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    expect(a()).not.toBe(b());
    const c = mulberry32(7);
    for (let i = 0; i < 200; i++) {
      const v = c();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("shuffles deterministically without losing items", () => {
    const items = [1, 2, 3, 4, 5, 6];
    const s1 = shuffleSeeded(items, mulberry32(9));
    const s2 = shuffleSeeded(items, mulberry32(9));
    expect(s1).toEqual(s2);
    expect([...s1].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("picks from the list and mixes seeds", () => {
    expect(pick(["a", "b", "c"], mulberry32(3))).toMatch(/[abc]/);
    expect(() => pick([], mulberry32(3))).toThrow();
    expect(mixSeed(1, 2)).not.toBe(mixSeed(1, 3));
    expect(mixSeed(1, 2)).toBe(mixSeed(1, 2));
  });
});
