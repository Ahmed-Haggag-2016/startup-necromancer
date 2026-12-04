"use client";

import { Gem, Lock, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { GRIMOIRE, getCard } from "@/data/grimoire";
import { PILLAR_XP_MAX } from "@/data/ranks";
import { RELICS } from "@/data/relics";
import { BTN_GHOST } from "@/components/ui/styles";
import { PILLARS, type CodexState, type PillarXp, type Relic } from "@/lib/game/types";
import { PILLAR_LABELS } from "@/lib/game/xp";
import { GrimoireCardView } from "@/components/stage/GrimoireCardView";

export interface CodexDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly codex: CodexState;
  readonly xp: PillarXp;
}

const FORMULAS: ReadonlyArray<readonly [string, string, string]> = [
  ["LTV (lifetime value)", "LTV = ARPU x gross margin / churn", "A $60 customer at 80% margin and 9% churn is worth $533."],
  ["LTV:CAC", "LTV:CAC = LTV / CAC", "3:1 or better means each customer repays acquisition three times."],
  ["CAC payback", "Payback (months) = CAC / (ARPU x gross margin)", "CAC $96, ARPU $60, margin 80% pays back in 2 months."],
  ["Gross margin", "Gross margin = (Revenue - COGS) / Revenue", "Revenue $10k and COGS $2k gives 80%."],
  ["Price elasticity", "%change in demand = -e x %change in price", "With e = 2, a 10% price rise loses about 20% of demand."],
  ["Net cash flow", "Net cash flow = gross profit - opex - interest", "Positive means the venture feeds its own vault."],
  ["Runway", "Runway (months) = cash / net burn", "$60k cash and $15k burn leaves 4 months."],
  ["Viral coefficient", "k = invites per user x conversion rate", "10 invites at 5% gives k = 0.5."],
];

function RelicTile({ relic, owned }: { readonly relic: Relic; readonly owned: boolean }) {
  if (!owned) {
    return (
      <li className="flex items-center gap-2 rounded border border-dashed border-stone-700 bg-black/40 p-2 text-stone-500">
        <Lock size={16} aria-hidden />
        <span className="text-sm">
          ??? <span className="text-[10px]">({relic.rarity}) {unlockHint(relic)}</span>
        </span>
      </li>
    );
  }
  const legendary = relic.rarity === "legendary";
  return (
    <li className={`flex items-start gap-2 rounded border p-2 ${legendary ? "border-amber-400 bg-amber-950/50 shadow-[0_0_14px_rgba(245,158,11,0.4)]" : relic.rarity === "rare" ? "border-emerald-500 bg-emerald-950/40" : "border-stone-500 bg-stone-900"}`}>
      <Gem size={16} className={legendary ? "text-amber-300" : "text-emerald-300"} aria-hidden />
      <div>
        <div className="text-sm font-bold text-amber-100">{relic.name} <span className="text-[10px] uppercase text-stone-400">{relic.rarity}</span></div>
        <div className="text-xs text-stone-300">{relic.description}</div>
      </div>
    </li>
  );
}

function unlockHint(relic: Relic): string {
  const u = relic.unlock;
  switch (u.kind) {
    case "pillarCards":
      return `Collect ${u.count} ${PILLAR_LABELS[u.pillar]} card${u.count > 1 ? "s" : ""}`;
    case "cardSet":
      return `Collect: ${u.cards.map((c) => getCard(c)?.title ?? c).join(", ")}`;
    case "bossVictory":
      return "Defeat a Boardroom Boss";
    default: {
      const never: never = u;
      return String(never);
    }
  }
}

export function CodexDrawer({ open, onClose, codex, xp }: CodexDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Codex of Mastery"
        onClick={(e) => e.stopPropagation()}
        className="anim-fade-in h-full w-full max-w-xl overflow-y-auto border-l-2 border-amber-700 bg-zinc-950 p-4 shadow-[0_0_40px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl text-amber-200">Codex of Mastery</h2>
          <button ref={closeRef} type="button" onClick={onClose} className={`${BTN_GHOST} !p-2`} aria-label="Close Codex">
            <X size={18} aria-hidden />
          </button>
        </div>

        <section className="mt-4" aria-label="Pillar progress">
          <h3 className="font-display text-xl text-emerald-300">Business IQ: 6 Pillars</h3>
          <ul className="mt-2 space-y-2">
            {PILLARS.map((p) => (
              <li key={p}>
                <div className="flex justify-between text-xs text-stone-300"><span>{PILLAR_LABELS[p]}</span><span className="tabular-nums">{xp[p]} / {PILLAR_XP_MAX}</span></div>
                <div className="h-2 overflow-hidden rounded bg-stone-800"><div className="h-full bg-emerald-500 transition-all duration-700" style={{ width: `${(xp[p] / PILLAR_XP_MAX) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6" aria-label="Relics">
          <h3 className="font-display text-xl text-emerald-300">Relics ({codex.relics.length}/{RELICS.length})</h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {RELICS.map((r) => <RelicTile key={r.id} relic={r} owned={codex.relics.includes(r.id)} />)}
          </ul>
        </section>

        <section className="mt-6" aria-label="Real-world formulas">
          <h3 className="font-display text-xl text-emerald-300">Real-World Formulas</h3>
          <dl className="mt-2 space-y-2">
            {FORMULAS.map(([name, formula, example]) => (
              <div key={name} className="rounded border border-stone-700 bg-stone-900 p-2">
                <dt className="text-sm font-bold text-amber-100">{name}</dt>
                <dd className="font-mono text-xs text-emerald-300">{formula}</dd>
                <dd className="text-xs text-stone-400">{example}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-6" aria-label="Grimoire cards">
          <h3 className="font-display text-xl text-emerald-300">Grimoire ({codex.cards.length}/{GRIMOIRE.length})</h3>
          <div className="mt-2 space-y-3">
            {GRIMOIRE.map((c) =>
              codex.cards.includes(c.id) ? (
                <GrimoireCardView key={c.id} card={c} heading="Founder Rule" />
              ) : (
                <div key={c.id} className="flex items-center gap-2 rounded border border-dashed border-stone-700 bg-black/40 p-2 text-stone-500">
                  <Lock size={14} aria-hidden /><span className="text-sm">??? ({PILLAR_LABELS[c.pillar]}) Resolve more months to reveal.</span>
                </div>
              ),
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}
