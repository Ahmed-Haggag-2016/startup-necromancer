"use client";

import { useEffect } from "react";
import { ArrowDown, BookOpen, HelpCircle } from "lucide-react";
import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import { Tablet } from "@/components/ui/Tablet";
import { getEvent } from "@/data/events";
import { ResurrectionFx } from "@/components/ui/ResurrectionFx";
import { FloatingDeltas, type Delta } from "@/components/ui/FloatingDeltas";
import { BTN_GREEN } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { money, signedMoney } from "@/lib/game/format";
import { lichExpression, lichTurn } from "@/lib/game/portrait";
import { PILLARS, type TurnResult } from "@/lib/game/types";

export interface MonthReportProps {
  readonly turn: TurnResult;
  /** Plain-English cause chain from explainTurn. */
  readonly why: readonly string[];
  readonly onShake: () => void;
  readonly onContinue: () => void;
}

function Row({ label, term, value, tone = "" }: { readonly label: string; readonly term: string; readonly value: string; readonly tone?: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-stone-800 py-1">
      <dt className="text-stone-300">{label} <span className="text-[10px] text-stone-400">({term})</span></dt>
      <dd className={`font-bold tabular-nums ${tone}`}>{value}</dd>
    </div>
  );
}

export function MonthReport({ turn, why, onShake, onContinue }: MonthReportProps) {
  const m = turn.metrics;
  const xpTotal = PILLARS.reduce((s, p) => s + turn.xpGain[p], 0);
  const cashBefore = turn.venture.cash - m.netCashFlow + m.debtPaid - m.eventCashDelta;
  const bigLoss = m.netCashFlow < 0 && -m.netCashFlow > Math.max(0.2 * cashBefore, 1);

  // Profit change relative to cash on hand drives the ritual strength.
  const fxIntensity = turn.profitable ? Math.min(1, m.netCashFlow / Math.max(cashBefore, 1)) : 0;
  const criticalGood = turn.profitable && (fxIntensity >= 0.15 || turn.streak >= 3);

  useEffect(() => {
    if (turn.profitable) {
      playSfx("resurrect", { intensity: fxIntensity });
      playSfx("coinCombo", { intensity: turn.streak });
    }
    if (bigLoss) {
      onShake();
      playSfx("hit");
    }
    // Fire once when the report appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lich = lichExpression(lichTurn(getEvent(turn.eventId), turn));

  const deltas: Delta[] = [
    { id: "cash", text: `${signedMoney(m.netCashFlow)}`, tone: m.netCashFlow >= 0 ? "gain" : "loss" },
    { id: "xp", text: `+${xpTotal} XP`, tone: "xp" },
  ];
  if (turn.comboMultiplier > 1) deltas.push({ id: "combo", text: `COMBO x${turn.comboMultiplier.toFixed(1)}`, tone: "combo" });

  return (
    <Tablet className="relative space-y-3" aria-label="Month report">
      {turn.profitable ? <ResurrectionFx intensity={fxIntensity} critical={criticalGood} /> : null}
      <FloatingDeltas deltas={deltas} />
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl text-amber-200">Month {turn.month} Report</h2>
          <p className={`text-sm font-semibold ${turn.profitable ? "text-emerald-300" : "text-red-300"}`}>
            {turn.profitable ? "The venture turned a profit. The combo grows." : "The venture bled this month. The combo is broken."}
          </p>
        </div>
        <div className="shrink-0 text-center">
          <CharacterPortrait character="lich" expression={lich} size={168} className="h-auto max-w-[32vw]" />
          <div data-testid="lich-mood" className="text-[10px] font-bold uppercase tracking-widest text-violet-200">Market Lich: {lich}</div>
        </div>
      </div>
      <dl className="text-sm">
        <Row label="Soul Income" term="Revenue" value={money(m.revenue)} />
        <Row label="Cost of souls" term="COGS" value={`-${money(m.cogs)}`} tone="text-red-300" />
        <Row label="Gross profit" term="Revenue - COGS" value={money(m.grossProfit)} />
        <Row label="Operating spend" term="Opex incl. ritual" value={`-${money(m.opex)}`} tone="text-red-300" />
        <Row label="Interest" term="Debt cost" value={`-${money(m.interest)}`} tone="text-red-300" />
        <Row label="Net cash flow" term="Profit this month" value={signedMoney(m.netCashFlow)} tone={m.netCashFlow >= 0 ? "text-emerald-300" : "text-red-400"} />
        <Row label="Life Drain" term="Net burn" value={`${money(m.lifeDrain)}/mo`} />
        <Row label="Customers" term="New / churned" value={`+${m.newCustomers} / -${m.churnedCustomers} = ${turn.venture.customers}`} />
        <Row label="LTV:CAC" term={`LTV ${money(m.ltv)} / CAC ${money(m.cac)}`} value={m.ltvToCac >= 999 ? "No CAC" : `${m.ltvToCac.toFixed(1)}:1`} />
        {m.debtPaid > 0 ? <Row label="Debt banished" term="Principal repaid" value={money(m.debtPaid)} /> : null}
      </dl>
      <section aria-labelledby="why-heading" className="rounded border border-stone-700 bg-stone-950/60 p-3">
        <h3 id="why-heading" className="flex items-center gap-2 font-display text-lg text-amber-200">
          <HelpCircle size={16} aria-hidden /> Why did that happen?
        </h3>
        <ol className="mt-2 space-y-1 text-sm text-stone-200">
          {why.map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <ArrowDown size={14} className="mt-1 shrink-0 text-emerald-400" aria-hidden />
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
      <button type="button" className={`${BTN_GREEN} w-full`} onClick={onContinue}>
        <BookOpen size={16} aria-hidden /> Consult the Market Lich
      </button>
    </Tablet>
  );
}
