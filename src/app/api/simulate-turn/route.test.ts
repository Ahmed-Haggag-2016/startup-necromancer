import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bossForMonth } from "@/data/bosses";
import { getEvent } from "@/data/events";
import { createInitialState, defaultDecision } from "@/lib/game/reducer";
import { simulateTurn } from "@/lib/game/simulateTurn";
import { POST, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS, resetRateLimit } from "./route";

function post(body: string, ip = "1.2.3.4"): Request {
  return new Request("http://localhost/api/simulate-turn", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/json", "x-forwarded-for": `${ip}, 10.0.0.1` },
  });
}

describe("POST /api/simulate-turn", () => {
  const s = createInitialState("ghostSaas", 11);
  const req = { seed: 11, month: 1, venture: s.venture, decision: defaultDecision(s.venture), relics: [], collectedCards: [], streak: 0 };

  it("returns the deterministic result in offline mode without an API key", async () => {
    const res = await POST(post(JSON.stringify(req)));
    expect(res.status).toBe(200);
    const data: unknown = await res.json();
    expect(data).toEqual({ mode: "offline", result: JSON.parse(JSON.stringify(simulateTurn(req))) });
  });

  it("returns 400 for invalid JSON and invalid shapes", async () => {
    expect((await POST(post("{nope"))).status).toBe(400);
    expect((await POST(post(JSON.stringify({ month: 1 })))).status).toBe(400);
  });

  describe("limiter and AI gating", () => {
    const bossReq = { ...req, month: 3 };
    const crisisReq = (() => {
      for (let month = 1; month <= 12; month += 1) {
        for (let seed = 1; seed < 200; seed += 1) {
          const r = { ...req, seed, month };
          if (!bossForMonth(month) && getEvent(simulateTurn(r).eventId)?.crisis) return r;
        }
      }
      throw new Error("no crisis turn found");
    })();
    const ordinaryReq = (() => {
      for (let seed = 1; seed < 200; seed += 1) {
        const r = { ...req, seed };
        if (!getEvent(simulateTurn(r).eventId)?.crisis) return r;
      }
      throw new Error("no ordinary turn found");
    })();
    let fetchMock: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      resetRateLimit();
      vi.stubEnv("AI_API_KEY", "test-key");
      fetchMock = vi.fn(async () => Response.json({ choices: [{ message: { content: "The lich whispers." } }] }));
      vi.stubGlobal("fetch", fetchMock);
    });
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    });

    it("does not call the AI on ordinary turns", async () => {
      const res = await POST(post(JSON.stringify(ordinaryReq)));
      expect(res.status).toBe(200);
      expect(fetchMock).not.toHaveBeenCalled();
      expect(((await res.json()) as { mode: string }).mode).toBe("offline");
    });

    it("calls the AI on boss and crisis turns when a key is set", async () => {
      const boss = await POST(post(JSON.stringify(bossReq)));
      expect(((await boss.json()) as { mode: string }).mode).toBe("oracle");
      const crisis = await POST(post(JSON.stringify(crisisReq)));
      expect(((await crisis.json()) as { mode: string }).mode).toBe("oracle");
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("blocks the AI after the limit but still returns the deterministic result", async () => {
      for (let i = 0; i < RATE_LIMIT_MAX; i += 1) await POST(post(JSON.stringify(bossReq)));
      expect(fetchMock).toHaveBeenCalledTimes(RATE_LIMIT_MAX);
      const res = await POST(post(JSON.stringify(bossReq)));
      expect(res.status).toBe(200);
      expect(fetchMock).toHaveBeenCalledTimes(RATE_LIMIT_MAX);
      expect(await res.json()).toEqual({ mode: "offline", result: JSON.parse(JSON.stringify(simulateTurn(bossReq))) });
      const other = await POST(post(JSON.stringify(bossReq), "9.9.9.9"));
      expect(((await other.json()) as { mode: string }).mode).toBe("oracle");
    });

    it("resets the window after it expires", async () => {
      vi.useFakeTimers();
      for (let i = 0; i < RATE_LIMIT_MAX + 1; i += 1) await POST(post(JSON.stringify(bossReq)));
      expect(fetchMock).toHaveBeenCalledTimes(RATE_LIMIT_MAX);
      vi.advanceTimersByTime(RATE_LIMIT_WINDOW_MS + 1);
      const res = await POST(post(JSON.stringify(bossReq)));
      expect(((await res.json()) as { mode: string }).mode).toBe("oracle");
      expect(fetchMock).toHaveBeenCalledTimes(RATE_LIMIT_MAX + 1);
    });
  });
});
