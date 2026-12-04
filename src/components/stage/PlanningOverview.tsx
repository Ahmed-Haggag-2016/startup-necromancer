import { PILLAR_XP_MAX } from "@/data/ranks";
import { Tablet } from "@/components/ui/Tablet";
import { money, pct, signedMoney } from "@/lib/game/format";
import { PILLARS, type GameState, type Pillar } from "@/lib/game/types";
import { PILLAR_LABELS } from "@/lib/game/xp";
import { effectiveStage, type GuideStage } from "@/lib/game/guide";
import { getClass } from "@/data/classes";

const STAGE_INTRO: Readonly<Record<GuideStage, string>> = {
  1: "Lesson 1: Pricing and cash survival. Your price decides how many customers you keep and how much cash you earn.",
  2: "Lesson 2: Growth. Spend on Product R&D to improve Product Quality, and on Marketing to win customers at your Customer Acquisition Cost (CAC).",
  3: "Lesson 3: Full war room. Balance team wellness, debt, and dark rituals while you grow.",
};
const STAGE_PILLARS: Readonly<Record<GuideStage, readonly Pillar[]>> = {
  1: ["pricing"],
  2: ["pricing", "marketing"],
  3: ["strategy", "pricing", "marketing", "finance", "operations", "negotiation"],
};
const STAGE_STATS: Readonly<Record<GuideStage, readonly string[]>> = {
  1: ["Customers", "Price", "Gross margin"],
  2: ["Customers", "Price", "Gross margin", "CAC", "Quality", "Soul Income"],
  3: [],
};

export function PlanningOverview({ state }: { readonly state: GameState }) {
  const v = state.venture;
  const cls = getClass(state.classId);
  const stage = effectiveStage(state);
  const allStats: ReadonlyArray<readonly [string, string, string]> = [
    ["Customers", v.customers.toLocaleString("en-US"), "Customer base"],
    ["Soul Income", money(v.mrr), "MRR"],
    ["Price", money(v.price), "ARPU"],
    ["Gross margin", pct(v.grossMargin, 0), "Margin"],
    ["Base churn", pct(v.baseChurn), "Monthly churn"],
    ["CAC", money(v.cac), "Cost per customer"],
    ["Morale", `${Math.round(v.morale)}`, "Team morale"],
    ["Quality", `${Math.round(v.productQuality)}`, "Product quality"],
  ];
  const stats = state.guided && stage < 3 ? allStats.filter(([l]) => STAGE_STATS[stage].includes(l)) : allStats;
  const pillars = state.guided ? STAGE_PILLARS[stage] : PILLARS;
  return (
    <div className="space-y-4">
      <Tablet aria-label="Venture overview">
        <h2 className="font-display text-3xl text-emerald-300">{cls.title}: Month {state.month}</h2>
        <p className="text-sm text-stone-400">{cls.subtitle}. {state.guided ? STAGE_INTRO[stage] : "Set your price, divide your mana, cast a ritual, then resolve the month."}</p>
        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(([label, value, term]) => (
            <div key={label} className="rounded border border-stone-700 bg-black/40 p-2">
              <dt className="text-[10px] uppercase tracking-wider text-stone-400">{label}</dt>
              <dd className="text-lg font-bold tabular-nums text-amber-100">{value}</dd>
              <dd className="text-[10px] text-stone-400">{term}</dd>
            </div>
          ))}
        </dl>
      </Tablet>
      <Tablet aria-label="Business IQ pillars">
        <h3 className="font-display text-xl text-amber-200">{state.guided ? "Pillars to master now" : "Six Pillars of Business IQ"}</h3>
        <ul className="mt-2 space-y-2">
          {pillars.map((p) => (
            <li key={p}>
              <div className="flex justify-between text-xs text-stone-300">
                <span>{PILLAR_LABELS[p]}</span>
                <span className="tabular-nums">{state.xp[p]} / {PILLAR_XP_MAX}</span>
              </div>
              <div className="h-2 overflow-hidden rounded bg-stone-800">
                <div className="h-full bg-gradient-to-r from-emerald-700 to-emerald-400 transition-all duration-700" style={{ width: `${(state.xp[p] / PILLAR_XP_MAX) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Tablet>
      {state.history.length > 0 ? (
        <Tablet aria-label="Recent months">
          <h3 className="font-display text-xl text-amber-200">Recent Months</h3>
          <ul className="mt-2 space-y-1 text-sm tabular-nums">
            {state.history.slice(-4).reverse().map((t) => (
              <li key={t.month} className="flex justify-between">
                <span className="text-stone-300">Month {t.month}</span>
                <span className={t.metrics.netCashFlow >= 0 ? "text-emerald-300" : "text-red-300"}>{signedMoney(t.metrics.netCashFlow)}</span>
                <span className="text-stone-400">{money(t.venture.cash)} cash</span>
              </li>
            ))}
          </ul>
        </Tablet>
      ) : null}
    </div>
  );
}
