import { NextResponse } from "next/server";
import { bossForMonth } from "@/data/bosses";
import { getEvent } from "@/data/events";
import { enrichNarrative } from "@/lib/ai/enrich";
import { simulateTurn } from "@/lib/game/simulateTurn";
import type { TurnResponse, TurnResult } from "@/lib/game/types";
import { isTurnRequest } from "@/lib/game/validate";

export const runtime = "nodejs";

/** Fixed-window per-IP limit on turns that may reach the optional AI enrichment. */
export const RATE_LIMIT_MAX = 30;
export const RATE_LIMIT_WINDOW_MS = 60_000;
/** Upper bound on tracked IPs; expired entries are pruned first, then the oldest are dropped. */
export const RATE_LIMIT_MAX_TRACKED = 5000;

interface Window {
  readonly start: number;
  readonly count: number;
}

const windows = new Map<string, Window>();

function readLimit(name: string, fallback: number): number {
  const parsed = Number(process.env[name]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function clientIp(request: Request): string {
  const first = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return first ? first : "unknown";
}

function prune(now: number, windowMs: number): void {
  for (const [ip, w] of windows) {
    if (now - w.start >= windowMs) windows.delete(ip);
  }
  while (windows.size >= RATE_LIMIT_MAX_TRACKED) {
    const oldest = windows.keys().next();
    if (oldest.done) break;
    windows.delete(oldest.value);
  }
}

/** Returns true when the request is within the limit and records it. */
function allow(ip: string, now: number): boolean {
  const max = readLimit("RATE_LIMIT_MAX", RATE_LIMIT_MAX);
  const windowMs = readLimit("RATE_LIMIT_WINDOW_MS", RATE_LIMIT_WINDOW_MS);
  const current = windows.get(ip);
  if (current && now - current.start < windowMs) {
    if (current.count >= max) return false;
    windows.set(ip, { start: current.start, count: current.count + 1 });
    return true;
  }
  if (windows.size >= RATE_LIMIT_MAX_TRACKED) prune(now, windowMs);
  windows.set(ip, { start: now, count: 1 });
  return true;
}

/** Test hook: clears limiter state. */
export function resetRateLimit(): void {
  windows.clear();
}

function wantsEnrichment(result: TurnResult): boolean {
  return getEvent(result.eventId)?.crisis === true || bossForMonth(result.month) !== undefined;
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body must be JSON" }, { status: 400 });
  }
  if (!isTurnRequest(body)) {
    return NextResponse.json({ error: "Invalid turn request" }, { status: 400 });
  }
  const result = simulateTurn(body);
  // Ordinary turns never spend a rate-limit slot or an AI call.
  const narrative =
    wantsEnrichment(result) && allow(clientIp(request), Date.now()) ? await enrichNarrative(result) : null;
  const response: TurnResponse = narrative
    ? { mode: "oracle", result: { ...result, narrative } }
    : { mode: "offline", result };
  return NextResponse.json(response);
}
