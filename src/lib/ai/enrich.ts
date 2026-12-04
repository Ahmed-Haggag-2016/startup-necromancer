import type { TurnResult } from "@/lib/game/types";

export const ENRICH_TIMEOUT_MS = 2500;

interface ChatChoice {
  readonly message?: { readonly content?: unknown };
}

function readContent(data: unknown): string | null {
  if (typeof data !== "object" || data === null) return null;
  const choices = (data as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const first: ChatChoice = choices[0] as ChatChoice;
  const content = first.message?.content;
  return typeof content === "string" && content.trim().length > 0 ? content.trim() : null;
}

/**
 * Optional Oracle: rewrites only the narrative text. Returns null on any failure,
 * missing key, or timeout so the caller keeps the deterministic offline text.
 */
export async function enrichNarrative(result: TurnResult): Promise<string | null> {
  const key = process.env.AI_API_KEY;
  if (!key) return null;
  const base = process.env.AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ENRICH_TIMEOUT_MS);
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        max_tokens: 120,
        messages: [
          {
            role: "system",
            content:
              "You are the Market Lich in a dark-fantasy business game. Rewrite the event in 2 vivid sentences. Do not change or add any numbers.",
          },
          { role: "user", content: result.narrative },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return readContent(await res.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
