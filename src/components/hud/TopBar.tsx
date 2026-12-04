"use client";

import { BookOpen } from "lucide-react";
import { runwayMonths } from "@/lib/economics";
import { vitals } from "@/lib/game/preview";
import type { GameState } from "@/lib/game/types";
import { BTN_GHOST } from "@/components/ui/styles";
import { ComboStreak } from "./ComboStreak";
import { EcgLifeline } from "./EcgLifeline";
import { IqBar } from "./IqBar";
import { ModeBadge } from "./ModeBadge";
import { PowerMeter } from "./PowerMeter";
import { SoundToggle } from "./SoundToggle";
import { TreasuryPanel } from "./TreasuryPanel";

export interface TopBarProps {
  readonly state: GameState;
  readonly onOpenCodex: () => void;
}

export function TopBar({ state, onOpenCodex }: TopBarProps) {
  const v = vitals(state.venture, state.history[state.history.length - 1]);
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-stone-700 bg-gradient-to-b from-stone-900 to-zinc-950 px-4 py-3 shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
      <EcgLifeline runwayMonths={runwayMonths(v.runway)} />
      <TreasuryPanel cash={state.venture.cash} debt={state.venture.debt} lifeDrain={v.lifeDrain} runway={v.runway} />
      <PowerMeter ratio={v.ltvToCac} />
      <ComboStreak streak={state.streak} />
      <IqBar xp={state.xp} />
      <div className="flex items-center gap-2">
        <ModeBadge mode={state.mode} />
        <SoundToggle />
        <button type="button" onClick={onOpenCodex} className={`${BTN_GHOST} !px-3 !py-2 text-sm`}>
          <BookOpen size={16} aria-hidden /> Codex
        </button>
      </div>
    </header>
  );
}
