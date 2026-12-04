import { Ghost, Hammer, Skull, type LucideIcon } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { money, pct } from "@/lib/game/format";
import type { ClassId, CompanyClass } from "@/lib/game/types";

const ICONS: Readonly<Record<ClassId, LucideIcon>> = { ghostSaas: Ghost, zombieMart: Skull, bloodTech: Hammer };

export interface ClassCardProps {
  readonly cls: CompanyClass;
  readonly selected: boolean;
  readonly onSelect: () => void;
}

export function ClassCard({ cls, selected, onSelect }: ClassCardProps) {
  const Icon = ICONS[cls.id];
  const s = cls.start;
  const stats: ReadonlyArray<readonly [string, string, string]> = [
    ["Gross margin", pct(s.grossMargin, 0), "Gross margin"],
    ["Churn", `${pct(s.baseChurn, 0)}/mo`, "Monthly churn"],
    ["Cash", money(s.cash), "Starting cash"],
    ["Debt", money(s.debt), "Debt"],
    ["Customers", s.customers.toLocaleString("en-US"), "Customer volume"],
    ["Ticket", money(s.price), "ARPU"],
  ];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`glow-card flex flex-col gap-2 rounded-lg border-2 bg-gradient-to-b from-stone-900 to-black p-4 text-left ${selected ? "border-emerald-400 shadow-[0_0_28px_rgba(16,185,129,0.55)]" : "border-stone-700"}`}
    >
      <div className="flex items-center gap-3">
        <Icon size={36} className="text-emerald-400" aria-hidden />
        <div>
          <div className="font-display text-3xl text-amber-200">{cls.title}</div>
          <div className="text-xs uppercase tracking-widest text-stone-400">{cls.subtitle}</div>
        </div>
      </div>
      <p className="text-sm text-stone-300">{cls.blurb}</p>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
        {stats.map(([label, value, term]) => (
          <div key={label} className="flex justify-between border-b border-stone-800">
            <dt className="text-stone-400"><Tooltip term={term}>{label}</Tooltip></dt>
            <dd className="font-bold tabular-nums text-amber-100">{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="text-xs text-red-300">
        {cls.curses.map((c) => <li key={c}>Curse: {c}</li>)}
      </ul>
    </button>
  );
}
