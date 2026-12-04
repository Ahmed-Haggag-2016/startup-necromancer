import type { Boss } from "@/lib/game/types";

export interface BossHpBarProps {
  readonly boss: Boss;
  readonly thresholdsMet: readonly boolean[];
  /** null while the dilemma is unanswered. */
  readonly dilemmaCleared: boolean | null;
  readonly flash?: boolean;
}

/** Segmented HP: each unmet threshold and an unanswered dilemma keep their share of HP. */
export function BossHpBar({ boss, thresholdsMet, dilemmaCleared, flash = false }: BossHpBarProps) {
  const segments = [
    ...boss.thresholds.map((t, i) => ({ label: t.label, alive: !thresholdsMet[i] })),
    { label: "Strategic dilemma", alive: dilemmaCleared !== true },
  ];
  const hp = Math.round((segments.filter((s) => s.alive).length / segments.length) * 100);
  return (
    <div className={flash ? "anim-flash-crit" : ""}>
      <div className="flex justify-between text-xs uppercase tracking-widest text-stone-400">
        <span>Boss HP</span>
        <span className="tabular-nums text-red-300">{hp}%</span>
      </div>
      <div className="mt-1 flex gap-1" role="progressbar" aria-label="Boss HP" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hp}>
        {segments.map((s) => (
          <div key={s.label} className="flex-1" title={s.label}>
            <div className={`h-4 rounded-sm border transition-all duration-700 ${s.alive ? "border-red-600 bg-gradient-to-b from-red-500 to-red-800 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : "border-stone-700 bg-stone-900"}`} />
            <div className={`mt-1 text-[10px] leading-tight ${s.alive ? "text-red-300" : "text-stone-500 line-through"}`}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
