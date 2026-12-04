import { afterEach, describe, expect, it, vi } from "vitest";
import { buildCardModel, drawCard, renderCardPng } from "./cardImage";
import { createDemoState } from "./reducer";

interface Recorder {
  readonly calls: string[];
  readonly ctx: CanvasRenderingContext2D;
}

/** A recording 2D context: every method logs its name, gradients are stubbed, properties are plain fields. */
function recorder(): Recorder {
  const calls: string[] = [];
  const target: Record<string, unknown> = { measureText: () => ({ width: 10 }) };
  const ctx = new Proxy(target, {
    get(t, key: string) {
      if (key in t) return t[key];
      if (key === "createLinearGradient" || key === "createRadialGradient") {
        return (...a: unknown[]) => {
          calls.push(key);
          void a;
          return { addColorStop: () => calls.push("addColorStop") };
        };
      }
      return (...a: unknown[]) => {
        calls.push(key);
        void a;
      };
    },
    set(t, key: string, value: unknown) {
      t[key] = value;
      return true;
    },
  });
  return { calls, ctx: ctx as unknown as CanvasRenderingContext2D };
}

function stubDocument(ctx: CanvasRenderingContext2D | null, blob: Blob | null = new Blob(["png"], { type: "image/png" })): void {
  const canvas = {
    width: 0,
    height: 0,
    getContext: (kind: string) => (kind === "2d" ? ctx : null),
    toBlob: (cb: (b: Blob | null) => void) => cb(blob),
  };
  vi.stubGlobal("document", { createElement: (tag: string) => (tag === "canvas" ? canvas : {}) });
}

afterEach(() => vi.unstubAllGlobals());

describe("Founder Card canvas path", () => {
  const state = createDemoState();
  const survived = { kind: "survived" as const, tier: "gold" as const };

  it("draws the card frame, text and the Founder portrait with a 2D context", () => {
    const { calls, ctx } = recorder();
    stubDocument(ctx);
    const canvas = drawCard(buildCardModel(state, survived));
    expect(canvas).not.toBeNull();
    expect(canvas?.width).toBe(750);
    expect(canvas?.height).toBe(1050);
    expect(calls).toContain("fillRect");
    expect(calls).toContain("strokeRect");
    expect(calls).toContain("fillText");
    // portrait: radial aura, hood curves, glowing eyes, mouth curves
    expect(calls).toContain("createRadialGradient");
    expect(calls).toContain("bezierCurveTo");
    expect(calls).toContain("ellipse");
    expect(calls).toContain("quadraticCurveTo");
    expect(calls.filter((c) => c === "arc").length).toBeGreaterThanOrEqual(3);
  });

  it("draws a different face for Final Death", () => {
    const alive = recorder();
    stubDocument(alive.ctx);
    drawCard(buildCardModel(state, survived));
    const dead = recorder();
    stubDocument(dead.ctx);
    drawCard(buildCardModel(state, { kind: "finalDeath", month: 3 }));
    expect(buildCardModel(state, { kind: "finalDeath", month: 3 }).expression).toBe("defeated");
    expect(buildCardModel(state, survived).expression).toBe("triumphant");
    expect(dead.calls).toContain("rotate");
    expect(alive.calls).not.toContain("rotate");
  });

  it("renders a non-empty PNG blob when the canvas works", async () => {
    stubDocument(recorder().ctx);
    const blob = await renderCardPng(buildCardModel(state, survived));
    expect(blob?.size).toBeGreaterThan(0);
    expect(blob?.type).toBe("image/png");
  });

  it("returns null when the 2D context is missing", async () => {
    stubDocument(null);
    expect(drawCard(buildCardModel(state, survived))).toBeNull();
    expect(await renderCardPng(buildCardModel(state, survived))).toBeNull();
  });
});
