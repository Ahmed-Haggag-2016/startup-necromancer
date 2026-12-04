import { NextResponse } from "next/server";
import { enrichNarrative } from "@/lib/ai/enrich";
import { simulateTurn } from "@/lib/game/simulateTurn";
import type { TurnResponse } from "@/lib/game/types";
import { isTurnRequest } from "@/lib/game/validate";

export const runtime = "nodejs";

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
  const narrative = await enrichNarrative(result);
  const response: TurnResponse = narrative
    ? { mode: "oracle", result: { ...result, narrative } }
    : { mode: "offline", result };
  return NextResponse.json(response);
}
