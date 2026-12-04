"use client";

import { AlertTriangle } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { money } from "@/lib/game/format";
import { CHANNELS, rebalance, type Channel } from "@/lib/game/allocation";
import { isChannelUnlocked, STAGE2_LOCK_BADGE, STAGE1_LOCK_BADGE, type GuideStage } from "@/lib/game/guide";
import type { Allocation, Venture } from "@/lib/game/types";
import { LockedPanel } from "./LockedPanel";

export interface ManaDistributorProps {
  readonly venture: Venture;
  readonly allocation: Allocation;
  readonly onChange: (a: Allocation) => void;
  readonly stage?: GuideStage;
  readonly highlight?: boolean;
}

const HELPERS: Readonly<Partial<Record<Channel, string>>> = {
  rd: "Product Quality: how good your product is, so fewer customers leave.",
  marketing: "CAC (Customer Acquisition Cost): what each new customer costs you.",
}

const LABELS: Readonly<Record<Channel, { readonly name: string; readonly term: string }>> = {
  rd: { name: "Product R&D", term: "Raises product quality, lowers churn" },
  marketing: { name: "Marketing", term: "Soul Harvesting: buys customers at CAC" },
  wellness: { name: "Team Wellness", term: "Raises morale and productivity" },
  debt: { name: "Debt Banishment", term: "Pays down principal, cuts interest" },
};

export function ManaDistributor({ venture, allocation, onChange, stage = 3, highlight = false }: ManaDistributorProps) {
  if (stage === 1) return <LockedPanel title="Mana Distributor" badge={STAGE1_LOCK_BADGE} />;
  const pool = Math.max(0, Math.min(venture.cash, venture.manaCap));
  const capped = venture.cash < venture.manaCap;
  const debtDollars = (pool * allocation.debt) / 100;
  const overflow = debtDollars > venture.debt;
  return (
    <fieldset className={`space-y-2 rounded p-2 ${highlight ? "guide-pulse" : ""}`}>
      <legend className="font-display text-lg text-amber-200">
        <Tooltip term="Capital allocation">Mana Distributor</Tooltip>
      </legend>
      <p className="text-xs text-stone-400 tabular-nums">
        Mana Pool this month: <span className="font-bold text-amber-100">{money(pool)}</span> (max {money(venture.manaCap)})
      </p>
      {capped ? (
        <p role="alert" className="flex items-center gap-1 text-xs text-amber-300">
          <AlertTriangle size={12} aria-hidden /> The pool is capped at your available cash.
        </p>
      ) : null}
      {CHANNELS.filter((c) => isChannelUnlocked(stage, c)).map((c) => (
        <label key={c} className="block text-sm text-stone-300">
          <span className="flex justify-between">
            <span title={LABELS[c].term}>{LABELS[c].name}</span>
            <span className="tabular-nums text-amber-100">
              {allocation[c]}% · {money((pool * allocation[c]) / 100)}
            </span>
          </span>
          {stage === 2 && HELPERS[c] ? <span className="block text-xs text-emerald-200">{HELPERS[c]}</span> : null}
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={allocation[c]}
            onChange={(e) => onChange(rebalance(allocation, c, Number(e.target.value)))}
            className="w-full accent-emerald-500"
            aria-label={`${LABELS[c].name} percent`}
          />
        </label>
      ))}
      {stage === 2 ? <LockedPanel title="More levers" badge={STAGE2_LOCK_BADGE} /> : null}
      <p className="text-[10px] text-stone-400 tabular-nums">Total: {CHANNELS.reduce((s, c) => s + allocation[c], 0)}%</p>
      {overflow ? (
        <p className="text-xs text-amber-300">Only {money(venture.debt)} of debt remains. The excess returns to your cash.</p>
      ) : null}
    </fieldset>
  );
}
