"use client";

import { Coins, Flame, Hourglass, Landmark, Smile } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { money, signedMoney } from "@/lib/game/format";
import type { RunwayValue } from "@/lib/game/types";
import { useCountUp } from "./useCountUp";

export interface TreasuryPanelProps {
  readonly cash: number;
  readonly debt: number;
  readonly netCashFlow: number;
  readonly customers: number;
  readonly runway: RunwayValue;
  /** Show the Debt Curse card (Guided Mode hides it until Stage 3). */
  readonly showDebt?: boolean;
}

function Stat({ icon, label, sub, term, value, tone }: { readonly icon: React.ReactNode; readonly label: string; readonly sub: string; readonly term: string; readonly value: string; readonly tone: string }) {
  return (
    <div className="min-w-[6.5rem]">
      <div className="flex items-center gap-1 text-xs font-bold text-amber-100">
        {icon}
        <Tooltip term={term}>{label}</Tooltip>
      </div>
      <div className={`text-lg font-bold tabular-nums ${tone}`}>{value}</div>
      <div className="text-[10px] text-stone-400">{sub}</div>
    </div>
  );
}

export function TreasuryPanel({ cash, debt, netCashFlow, customers, runway, showDebt = true }: TreasuryPanelProps) {
  const c = useCountUp(cash);
  const d = useCountUp(debt);
  const n = useCountUp(netCashFlow);
  const days = runway.kind === "finite" ? Math.round(runway.months * 30) : null;
  const runwayTone =
    runway.kind === "undying" ? "text-emerald-300" : runway.months < 3 ? "text-red-400" : runway.months < 6 ? "text-amber-300" : "text-emerald-300";
  return (
    <div className="flex flex-wrap gap-4" aria-label="Treasury">
      <Stat icon={<Coins size={12} aria-hidden />} label="Cash Left" sub="Lifeline Mana, cash" term="Cash" value={money(c)} tone={c < 0 ? "text-red-400" : "text-amber-100"} />
      <Stat icon={<Flame size={12} aria-hidden />} label="Monthly Profit/Loss" sub="Life Drain, net burn" term="Net cash flow" value={`${signedMoney(n)}/mo`} tone={n >= 0 ? "text-emerald-300" : "text-red-300"} />
      <Stat
        icon={<Hourglass size={12} aria-hidden />}
        label="Months Until Broke"
        sub="Days Until Final Death, runway"
        term="Runway (months)"
        value={runway.kind === "undying" ? "∞ Undying" : `${runway.months.toFixed(1)} mo (${days} days)`}
        tone={runwayTone}
      />
      <Stat icon={<Smile size={12} aria-hidden />} label="Happy Customers" sub="Soul Income base" term="Customers" value={customers.toLocaleString("en-US")} tone="text-amber-100" />
      {showDebt ? (
        <Stat icon={<Landmark size={12} aria-hidden />} label="Debt Curse" sub="Debt owed" term="Debt" value={money(d)} tone={d > 0 ? "text-red-300" : "text-stone-300"} />
      ) : null}
    </div>
  );
}
