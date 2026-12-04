import { describe, expect, it, vi } from "vitest";
import { createInitialState, defaultDecision } from "./reducer";
import { resolveTurn } from "./resolveTurn";
import { simulateTurn } from "./simulateTurn";
import type { TurnRequest } from "./types";
import { isTurnRequest, isTurnResponse } from "./validate";

function req(): TurnRequest {
  const s = createInitialState("ghostSaas", 5);
  return {
    seed: s.seed,
    month: 1,
    venture: s.venture,
    decision: defaultDecision(s.venture),
    relics: [],
    collectedCards: [],
    streak: 0,
  };
}

describe("isTurnRequest", () => {
  it("accepts a valid request", () => {
    expect(isTurnRequest(JSON.parse(JSON.stringify(req())))).toBe(true);
  });

  it("rejects malformed input", () => {
    for (const bad of [null, undefined, 5, "x", [], {}, { ...req(), venture: null }]) {
      expect(isTurnRequest(bad)).toBe(false);
    }
  });

  it("rejects out-of-range values", () => {
    const r = req();
    expect(isTurnRequest({ ...r, month: 0 })).toBe(false);
    expect(isTurnRequest({ ...r, month: 13 })).toBe(false);
    expect(isTurnRequest({ ...r, streak: -1 })).toBe(false);
    expect(isTurnRequest({ ...r, decision: { ...r.decision, price: 1 } })).toBe(false);
    expect(isTurnRequest({ ...r, decision: { ...r.decision, price: 1e9 } })).toBe(false);
    const alloc = { rd: 50, marketing: 50, wellness: 10, debt: 0 };
    expect(isTurnRequest({ ...r, decision: { ...r.decision, allocation: alloc } })).toBe(false);
    expect(isTurnRequest({ ...r, decision: { ...r.decision, ritualId: "ritual-fake" } })).toBe(false);
    expect(isTurnRequest({ ...r, relics: ["relic-fake"] })).toBe(false);
    expect(isTurnRequest({ ...r, collectedCards: ["card-fake"] })).toBe(false);
    expect(isTurnRequest({ ...r, venture: { ...r.venture, cash: Number.NaN } })).toBe(false);
  });
});

describe("isTurnResponse", () => {
  it("accepts a real response and rejects tampered ones", () => {
    const good = { mode: "offline", result: simulateTurn(req()) };
    expect(isTurnResponse(JSON.parse(JSON.stringify(good)))).toBe(true);
    expect(isTurnResponse({ ...good, mode: "weird" })).toBe(false);
    expect(isTurnResponse({ ...good, result: { ...good.result, eventId: "nope" } })).toBe(false);
    expect(isTurnResponse({ mode: "offline" })).toBe(false);
    expect(isTurnResponse(null)).toBe(false);
  });
});

describe("resolveTurn fallback", () => {
  const local = simulateTurn(req());

  it("falls back to the local engine when fetch rejects", async () => {
    const failing = vi.fn().mockRejectedValue(new Error("offline"));
    const res = await resolveTurn(req(), failing as unknown as typeof fetch);
    expect(res).toEqual({ mode: "offline", result: local });
  });

  it("falls back on a non-ok status and on an invalid body", async () => {
    const notOk = vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    expect((await resolveTurn(req(), notOk as unknown as typeof fetch)).result).toEqual(local);
    const badBody = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ junk: 1 }) });
    expect((await resolveTurn(req(), badBody as unknown as typeof fetch)).result).toEqual(local);
  });

  it("uses a valid server response (oracle mode)", async () => {
    const oracle = { mode: "oracle", result: { ...local, narrative: "Whispers from the Oracle." } };
    const ok = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => oracle });
    const res = await resolveTurn(req(), ok as unknown as typeof fetch);
    expect(res.mode).toBe("oracle");
    expect(res.result.narrative).toBe("Whispers from the Oracle.");
    expect(res.result.metrics).toEqual(local.metrics);
  });
});
