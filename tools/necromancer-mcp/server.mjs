#!/usr/bin/env node
// Startup Necromancer MCP server. Dependency-free, stdio, newline-delimited JSON-RPC 2.0.
// The formulas mirror src/lib/economics (same clamps and sentinels); server.test.ts keeps them honest.
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";

const MIN_CHURN = 0.005;
const NO_CAC_RATIO = 999;
const PRICE_MIN_FACTOR = 0.4;
const PRICE_MAX_FACTOR = 2.5;
const PROTOCOL_VERSION = "2024-11-05";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const num = (args, key, { min = -Infinity } = {}) => {
  const v = args?.[key];
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`"${key}" must be a finite number`);
  if (v < min) throw new Error(`"${key}" must be >= ${min}`);
  return v;
};

function ltv(args) {
  const arpu = num(args, "arpu", { min: 0 });
  const margin = clamp(num(args, "grossMargin"), 0, 1);
  const churn = Math.max(MIN_CHURN, num(args, "churn"));
  const value = (arpu * margin) / churn;
  return { ltv: value, formula: "LTV = ARPU x gross margin / max(churn, 0.005)" };
}

function cacRatio(args) {
  const { ltv: l } = ltv(args);
  const cac = num(args, "cac");
  const ratio = l <= 0 ? 0 : cac <= 0 ? NO_CAC_RATIO : Math.min(NO_CAC_RATIO, l / cac);
  const monthly = Math.max(0, args.arpu) * clamp(args.grossMargin, 0, 1);
  const payback = monthly <= 0 ? null : Math.max(0, cac) / monthly;
  return {
    ltv: l,
    ltvToCac: ratio,
    paybackMonths: payback,
    healthy: ratio >= 3,
    formula: "LTV:CAC = LTV / CAC (999 means no CAC); payback = CAC / (ARPU x gross margin)",
  };
}

function runway(args) {
  const cash = num(args, "cash");
  const burn = num(args, "monthlyNetBurn");
  if (burn <= 0) return { undying: true, months: null, formula: "Runway = cash / net burn; zero burn is undying" };
  return { undying: false, months: Math.max(0, cash) / burn, formula: "Runway = cash / net burn" };
}

function priceElasticity(args) {
  const from = num(args, "fromPrice");
  const to = num(args, "toPrice");
  const e = num(args, "elasticity");
  const ref = args.refPrice === undefined ? from : num(args, "refPrice");
  const target = ref > 0 ? clamp(to, ref * PRICE_MIN_FACTOR, ref * PRICE_MAX_FACTOR) : to;
  const ratio = from <= 0 || target <= 0 ? 1 : Math.pow(target / from, -e);
  return {
    demandRatio: ratio,
    demandChangePct: (ratio - 1) * 100,
    formula: "Demand ratio = (p1 / p0)^(-elasticity); price is clamped to 0.4x-2.5x of the reference",
  };
}

const obj = (properties, required) => ({ type: "object", properties, required, additionalProperties: false });
const n = (description) => ({ type: "number", description });

const TOOLS = [
  {
    name: "ltv",
    description: "Customer lifetime value: ARPU x gross margin / monthly churn.",
    inputSchema: obj(
      { arpu: n("Monthly revenue per customer"), grossMargin: n("0 to 1"), churn: n("Monthly churn, 0 to 1") },
      ["arpu", "grossMargin", "churn"],
    ),
    run: ltv,
  },
  {
    name: "cac_ratio",
    description: "LTV:CAC ratio and CAC payback months. 3:1 or better is healthy.",
    inputSchema: obj(
      {
        arpu: n("Monthly revenue per customer"),
        grossMargin: n("0 to 1"),
        churn: n("Monthly churn, 0 to 1"),
        cac: n("Customer acquisition cost"),
      },
      ["arpu", "grossMargin", "churn", "cac"],
    ),
    run: cacRatio,
  },
  {
    name: "runway",
    description: "Months of cash left: cash / monthly net burn. Zero burn returns undying.",
    inputSchema: obj({ cash: n("Cash on hand"), monthlyNetBurn: n("Monthly net burn") }, ["cash", "monthlyNetBurn"]),
    run: runway,
  },
  {
    name: "price_elasticity",
    description: "Demand change for a price move with constant elasticity: (p1 / p0)^(-e).",
    inputSchema: obj(
      {
        fromPrice: n("Current price"),
        toPrice: n("New price"),
        elasticity: n("Price elasticity of demand, positive means demand falls as price rises"),
        refPrice: n("Optional reference price for the 0.4x-2.5x clamp, defaults to fromPrice"),
      },
      ["fromPrice", "toPrice", "elasticity"],
    ),
    run: priceElasticity,
  },
];

const ok = (id, result) => ({ jsonrpc: "2.0", id, result });
const fail = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

/** Handles one parsed JSON-RPC message. Returns a response object, or null for notifications. */
export function handleMessage(msg) {
  if (typeof msg !== "object" || msg === null || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return fail(msg?.id, -32600, "Invalid Request");
  }
  const { id, method, params } = msg;
  const isNotification = id === undefined;
  switch (method) {
    case "initialize":
      return ok(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: "necromancer-mcp", version: "1.0.0" },
      });
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: t.inputSchema })) });
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === params?.name);
      if (!tool) return fail(id, -32602, `Unknown tool: ${String(params?.name)}`);
      try {
        const result = tool.run(params.arguments ?? {});
        return ok(id, { content: [{ type: "text", text: JSON.stringify(result) }], isError: false });
      } catch (err) {
        return ok(id, { content: [{ type: "text", text: err instanceof Error ? err.message : "Bad input" }], isError: true });
      }
    }
    default:
      return isNotification ? null : fail(id, -32601, `Method not found: ${method}`);
  }
}

function main() {
  const rl = createInterface({ input: process.stdin });
  rl.on("line", (line) => {
    if (!line.trim()) return;
    let response;
    try {
      response = handleMessage(JSON.parse(line));
    } catch {
      response = fail(null, -32700, "Parse error");
    }
    if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
