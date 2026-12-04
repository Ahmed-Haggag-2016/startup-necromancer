"use client";

import { Coins, Flame, Hourglass, Landmark } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { money } from "@/lib/game/format";
import type { RunwayValue } from "@/lib/game/types";
import { useCountUp } from "./useCountUp";

export interface TreasuryPanelProps {
  readonly cash: number;
  readonly debt: number;
  readonly lifeDrain: number;
  readonly runway: RunwayValue;
}

function Stat({ icon, label, term, value, tone }: { readonly icon: React.ReactNode; readonly label: string; readonly term: string; readonly value: string; readonly tone: string }) {
  return (
    <div className="min-w-[6.5rem]">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-stone-400">
        {icon}
        <Tooltip term={term}>{label}</Tooltip>
      </div>
      <div className={`text-lg font-bold tabular-nums ${tone}`}>{value}</div>
      <div className="text-[10px] text-stone-400">{term}</div>
    </div>
  );
}

export function TreasuryPanel({ cash, debt, lifeDrain, runway }: TreasuryPanelProps) {
  const c = useCountUp(cash);
  const d = useCountUp(debt);
  const l = useCountUp(lifeDrain);
  const days = runway.kind === "finite" ? Math.round(runway.months * 30) : null;
  const runwayTone =
    runway.kind === "undying" ? "text-emerald-300" : runway.months < 3 ? "text-red-400" : runway.months < 6 ? "text-amber-300" : "text-emerald-300";
  return (
    <div className="flex flex-wrap gap-4" aria-label="Treasury">
      <Stat icon={<Coins size={12} aria-hidden />} label="Lifeline Mana" term="Cash" value={money(c)} tone={c < 0 ? "text-red-400" : "text-amber-100"} />
      <Stat icon={<Landmark size={12} aria-hidden />} label="Debt Curse" term="Debt" value={money(d)} tone={d > 0 ? "text-red-300" : "text-stone-300"} />
      <Stat icon={<Flame size={12} aria-hidden />} label="Life Drain" term="Net burn" value={`${money(l)}/mo`} tone={l > 0 ? "text-red-300" : "text-emerald-300"} />
      <Stat
        icon={<Hourglass size={12} aria-hidden />}
        label="Days Until Final Death"
        term="Runway (months)"
        value={runway.kind === "undying" ? "∞ Undying" : `${days} days (${runway.months.toFixed(1)} mo)`}
        tone={runwayTone}
      />
    </div>
  );
}
