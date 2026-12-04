import { Flame } from "lucide-react";
import { comboMultiplier } from "@/lib/game/combo";

export function ComboStreak({ streak }: { readonly streak: number }) {
  const mult = comboMultiplier(streak);
  const hot = mult > 1;
  return (
    <div className="text-center" aria-label={`Profit streak ${streak} months, multiplier x${mult.toFixed(1)}`}>
      <div className="text-[10px] uppercase tracking-widest text-stone-400">Profit Combo</div>
      <div className={`flex items-center justify-center gap-1 text-2xl font-bold tabular-nums ${hot ? "text-amber-300 anim-pulse" : "text-stone-400"}`}>
        <Flame size={20} aria-hidden />x{mult.toFixed(1)}
      </div>
      <div className="text-[10px] text-stone-400 tabular-nums">{streak} profitable months</div>
    </div>
  );
}
