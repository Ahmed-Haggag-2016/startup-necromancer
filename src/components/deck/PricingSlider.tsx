"use client";

import { Tooltip } from "@/components/ui/Tooltip";
import { PRICE_MAX_FACTOR, PRICE_MIN_FACTOR } from "@/lib/economics";
import { money } from "@/lib/game/format";
import { previewPrice } from "@/lib/game/preview";
import type { Venture } from "@/lib/game/types";

export interface PricingSliderProps {
  readonly venture: Venture;
  readonly price: number;
  readonly onChange: (price: number) => void;
  readonly highlight?: boolean;
}

export function PricingSlider({ venture, price, onChange, highlight = false }: PricingSliderProps) {
  const min = venture.refPrice * Math.max(0.5, PRICE_MIN_FACTOR);
  const max = venture.refPrice * Math.min(2, PRICE_MAX_FACTOR);
  const step = Math.max(0.5, Math.round(venture.refPrice / 60));
  const p = previewPrice(venture, price);
  const up = p.demandChangePct >= 0;
  return (
    <fieldset className={`space-y-2 rounded p-2 ${highlight ? "guide-pulse" : ""}`}>
      <legend className="font-display text-lg text-amber-200">
        <Tooltip term="Pricing and price elasticity">Pricing Alchemy</Tooltip>
      </legend>
      <label className="block text-sm text-stone-300">
        Price per soul: <span className="font-bold tabular-nums text-amber-100">{money(price)}</span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={price}
          onChange={(e) => onChange(Number(e.target.value))}
          className="mt-1 w-full accent-emerald-500"
        />
      </label>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded border border-stone-700 bg-black/40 p-2 text-xs tabular-nums">
        <dt className="text-stone-400">Demand change</dt>
        <dd className={up ? "text-emerald-300" : "text-red-300"}>{up ? "+" : ""}{p.demandChangePct.toFixed(1)}%</dd>
        <dt className="text-stone-400">Predicted customers</dt>
        <dd>{p.customers.toLocaleString("en-US")}</dd>
        <dt className="text-stone-400">Soul Income (MRR)</dt>
        <dd>{money(p.mrr)}</dd>
        <dt className="text-stone-400">Gross profit</dt>
        <dd>{money(p.grossProfit)}</dd>
        <dt className="col-span-2 mt-1 text-[10px] text-stone-400">Elasticity {venture.elasticity.toFixed(1)}: demand changes {venture.elasticity.toFixed(1)}% per 1% of price.</dt>
      </dl>
    </fieldset>
  );
}
