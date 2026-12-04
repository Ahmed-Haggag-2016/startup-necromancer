import { simulateTurn } from "./simulateTurn";
import type { TurnRequest, TurnResponse } from "./types";
import { isTurnResponse } from "./validate";

export const CLIENT_TIMEOUT_MS = 3000;

/**
 * Tries the server route first, then falls back to the same pure engine locally.
 * The numbers are identical either way. Only the narrative may come from the Oracle.
 */
export async function resolveTurn(
  request: TurnRequest,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = CLIENT_TIMEOUT_MS,
): Promise<TurnResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl("/api/simulate-turn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data: unknown = await res.json();
    if (!isTurnResponse(data)) throw new Error("invalid response");
    return data;
  } catch {
    return { mode: "offline", result: simulateTurn(request) };
  } finally {
    clearTimeout(timer);
  }
}
