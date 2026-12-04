"use client";

import { Crown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PILLAR_XP_MAX } from "@/data/ranks";
import { playSfx } from "@/lib/audio";
import { PILLARS, type PillarXp } from "@/lib/game/types";
import { PILLAR_LABELS, rankFor, rankIndex, rankProgress, totalXp } from "@/lib/game/xp";
import { useCountUp } from "./useCountUp";

export function IqBar({ xp }: { readonly xp: PillarXp }) {
  const total = totalXp(xp);
  const shown = useCountUp(total);
  const rank = rankFor(total);
  const idx = rankIndex(total);
  const prevIdx = useRef(idx);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (idx > prevIdx.current) {
      setBanner(rank.title);
      playSfx("levelUp");
      const t = setTimeout(() => setBanner(null), 3500);
      prevIdx.current = idx;
      return () => clearTimeout(t);
    }
    prevIdx.current = idx;
  }, [idx, rank.title]);

  return (
    <div className="relative min-w-[14rem]">
      <div className="text-[10px] uppercase tracking-widest text-stone-400">Business IQ</div>
      <div className="flex items-center gap-1 text-sm font-bold text-amber-200">
        <Crown size={14} aria-hidden />
        {rank.title}
      </div>
      <div
        className="my-1 h-2 w-full overflow-hidden rounded bg-stone-800"
        role="progressbar"
        aria-label="Progress to next rank"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(rankProgress(total) * 100)}
      >
        <div className="h-full bg-gradient-to-r from-emerald-600 to-amber-400 transition-all duration-700" style={{ width: `${rankProgress(total) * 100}%` }} />
      </div>
      <div className="text-[10px] tabular-nums text-stone-400">{Math.round(shown)} XP</div>
      <div className="mt-1 flex gap-1" aria-label="Pillar progress">
        {PILLARS.map((p) => (
          <div key={p} title={`${PILLAR_LABELS[p]}: ${xp[p]} / ${PILLAR_XP_MAX}`} className="h-4 w-3 overflow-hidden rounded-sm bg-stone-800">
            <div className="mt-auto h-full origin-bottom bg-emerald-500 transition-transform duration-700" style={{ transform: `scaleY(${xp[p] / PILLAR_XP_MAX})` }} />
          </div>
        ))}
      </div>
      {banner ? (
        <div role="status" className="anim-card-reveal absolute -bottom-9 left-0 z-20 whitespace-nowrap rounded border border-amber-400 bg-black px-3 py-1 text-sm font-bold text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.6)]">
          RANK UP: {banner}
        </div>
      ) : null}
    </div>
  );
}
