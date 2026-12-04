import { describe, expect, it } from "vitest";
import { createInitialState, defaultDecision } from "@/lib/game/reducer";
import { simulateTurn } from "@/lib/game/simulateTurn";
import { POST } from "./route";

function post(body: string): Request {
  return new Request("http://localhost/api/simulate-turn", { method: "POST", body, headers: { "Content-Type": "application/json" } });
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
});
