import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import { cacPaybackMonths, clampPrice, demandRatio, ltv, ltvToCac, runway } from "@/lib/economics";

const SERVER = fileURLToPath(new URL("./server.mjs", import.meta.url));

type Rpc = { id: number; result?: Record<string, unknown>; error?: { code: number } };

async function converse(messages: readonly object[]): Promise<Rpc[]> {
  const child = spawn(process.execPath, [SERVER], { stdio: ["pipe", "pipe", "inherit"] });
  const expected = messages.filter((m) => "id" in m).length;
  const replies: Rpc[] = [];
  const done = new Promise<void>((resolve) => {
    createInterface({ input: child.stdout }).on("line", (line) => {
      replies.push(JSON.parse(line) as Rpc);
      if (replies.length === expected) resolve();
    });
  });
  for (const m of messages) child.stdin.write(`${JSON.stringify(m)}\n`);
  await done;
  child.kill();
  return replies;
}

const call = (id: number, name: string, args: object) => ({
  jsonrpc: "2.0",
  id,
  method: "tools/call",
  params: { name, arguments: args },
});

const payload = (r: Rpc): Record<string, number | boolean | null | string> => {
  const content = r.result?.content as { text: string }[];
  return JSON.parse(content[0].text);
};

describe("necromancer MCP server over stdio", () => {
  it("answers initialize, tools/list and tools/call, matching the game's formulas", async () => {
    const replies = await converse([
      { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "tools/list" },
      call(3, "ltv", { arpu: 50, grossMargin: 0.8, churn: 0.09 }),
      call(4, "cac_ratio", { arpu: 50, grossMargin: 0.8, churn: 0.09, cac: 120 }),
      call(5, "runway", { cash: 90000, monthlyNetBurn: 15000 }),
      call(6, "runway", { cash: 90000, monthlyNetBurn: 0 }),
      call(7, "price_elasticity", { fromPrice: 50, toPrice: 60, elasticity: 1.5 }),
      call(8, "ltv", { arpu: "x", grossMargin: 0.8, churn: 0.09 }),
      call(9, "nope", {}),
      { jsonrpc: "2.0", id: 10, method: "bogus" },
    ]);
    const byId = new Map(replies.map((r) => [r.id, r]));

    expect(byId.get(1)?.result).toMatchObject({ serverInfo: { name: "necromancer-mcp" }, capabilities: { tools: {} } });
    const names = (byId.get(2)?.result?.tools as { name: string }[]).map((t) => t.name);
    expect(names).toEqual(["ltv", "cac_ratio", "runway", "price_elasticity"]);

    const l = ltv(50, 0.8, 0.09);
    expect(payload(byId.get(3)!).ltv).toBeCloseTo(l, 9);
    const ratio = payload(byId.get(4)!);
    expect(ratio.ltvToCac).toBeCloseTo(ltvToCac(l, 120), 9);
    expect(ratio.paybackMonths).toBeCloseTo(cacPaybackMonths(120, 50, 0.8), 9);
    const finite = runway(90000, 15000);
    expect(payload(byId.get(5)!).months).toBeCloseTo(finite.kind === "finite" ? finite.months : NaN, 9);
    expect(payload(byId.get(6)!)).toMatchObject({ undying: true, months: null });
    expect(payload(byId.get(7)!).demandRatio).toBeCloseTo(demandRatio(50, 60, 1.5), 9);

    expect(byId.get(8)?.result?.isError).toBe(true);
    expect(byId.get(9)?.error?.code).toBe(-32602);
    expect(byId.get(10)?.error?.code).toBe(-32601);
  });

  it("returns the no-CAC sentinel instead of NaN", async () => {
    const [r] = await converse([call(1, "cac_ratio", { arpu: 50, grossMargin: 0.8, churn: 0.09, cac: 0 })]);
    expect(payload(r).ltvToCac).toBe(999);
  });

  it("matches the game's formulas on edge values", async () => {
    const replies = await converse([
      call(1, "ltv", { arpu: 50, grossMargin: 0.8, churn: 0 }),
      call(2, "ltv", { arpu: 50, grossMargin: 1.5, churn: 0.1 }),
      call(3, "cac_ratio", { arpu: 50, grossMargin: 0.8, churn: 0.1, cac: -10 }),
      call(4, "cac_ratio", { arpu: 0, grossMargin: 0.8, churn: 0.1, cac: 100 }),
      call(5, "price_elasticity", { fromPrice: 50, toPrice: 500, elasticity: 1.5 }),
      call(6, "price_elasticity", { fromPrice: 50, toPrice: 1, elasticity: 1.5 }),
    ]);
    const byId = new Map(replies.map((r) => [r.id, r]));
    expect(payload(byId.get(1)!).ltv).toBeCloseTo(ltv(50, 0.8, 0), 9);
    expect(payload(byId.get(2)!).ltv).toBeCloseTo(ltv(50, 1.5, 0.1), 9);
    expect(payload(byId.get(3)!).ltvToCac).toBe(ltvToCac(ltv(50, 0.8, 0.1), -10));
    expect(payload(byId.get(4)!).ltvToCac).toBe(ltvToCac(ltv(0, 0.8, 0.1), 100));
    expect(payload(byId.get(5)!).demandRatio).toBeCloseTo(demandRatio(50, clampPrice(500, 50), 1.5), 9);
    expect(payload(byId.get(6)!).demandRatio).toBeCloseTo(demandRatio(50, clampPrice(1, 50), 1.5), 9);
  });
});
