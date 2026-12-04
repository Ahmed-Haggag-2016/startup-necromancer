import { Compass } from "lucide-react";
import { coachTip } from "@/lib/game/coach";
import type { TurnMetrics, Venture } from "@/lib/game/types";

export interface CoachChipProps {
  readonly venture: Venture;
  readonly last: TurnMetrics | null;
}

export function CoachChip({ venture, last }: CoachChipProps) {
  const tip = coachTip(venture, last);
  const warn = tip.rule !== "healthy";
  return (
    <p
      aria-label="Next move"
      className={`flex items-start gap-2 rounded border px-3 py-2 text-sm ${warn ? "border-amber-600/70 bg-amber-950/30 text-amber-100" : "border-emerald-600/60 bg-emerald-950/30 text-emerald-100"}`}
    >
      <Compass size={16} className="mt-0.5 shrink-0" aria-hidden />
      <span>
        <strong className="font-display">Next Move: </strong>
        {tip.text}
      </span>
    </p>
  );
}
