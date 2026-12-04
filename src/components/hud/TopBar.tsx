"use client";

import { BookOpen, Clapperboard, Compass, FastForward } from "lucide-react";
import { runwayMonths } from "@/lib/economics";
import { bossForMonth } from "@/data/bosses";
import { effectiveStage } from "@/lib/game/guide";
import { directorAvailable } from "@/lib/game/shortcuts";
import { vitals } from "@/lib/game/preview";
import type { GameState } from "@/lib/game/types";
import { BTN_GHOST, BTN_GOLD } from "@/components/ui/styles";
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
  /** True while the help overlay is open: the shared shortcut gate keeps the Codex closed. */
  readonly codexBlocked?: boolean;
  readonly onToggleGuided: () => void;
  readonly onSkipToBoss: () => void;
  /** Opens the Director panel. The button shows only in Full Sandbox and demo runs. */
  readonly onToggleDirector?: () => void;
  readonly directorOpen?: boolean;
}

export function TopBar({ state, onOpenCodex, codexBlocked = false, onToggleGuided, onSkipToBoss, onToggleDirector, directorOpen = false }: TopBarProps) {
  const v = vitals(state.venture, state.history[state.history.length - 1]);
  const stage = effectiveStage(state);
  const canSkip = state.phase.kind === "planning" && bossForMonth(state.month) !== undefined;
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-stone-700 bg-gradient-to-b from-stone-900 to-zinc-950 px-4 py-3 shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
      <EcgLifeline runwayMonths={runwayMonths(v.runway)} />
      <TreasuryPanel cash={state.venture.cash} debt={state.venture.debt} netCashFlow={v.netCashFlow} customers={state.venture.customers} runway={v.runway} showDebt={stage >= 3} />
      {stage >= 2 ? <PowerMeter ratio={v.ltvToCac} /> : null}
      {stage >= 2 ? <ComboStreak streak={state.streak} /> : null}
      <IqBar xp={state.xp} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={state.guided}
          onClick={onToggleGuided}
          title="Guided Mode unlocks controls step by step. Full Sandbox shows everything."
          className={`${BTN_GHOST} !px-3 !py-2 text-sm ${state.guided ? "!border-emerald-500 text-emerald-200" : ""}`}
        >
          <Compass size={16} aria-hidden /> {state.guided ? "Guided Mode: ON" : "Full Sandbox"}
        </button>
        {canSkip ? (
          <button
            type="button"
            onClick={onSkipToBoss}
            title="Resolve this month with a balanced plan and go straight to the Boardroom Boss Battle."
            className={`${BTN_GOLD} !px-3 !py-2 text-sm`}
          >
            <FastForward size={16} aria-hidden /> Skip to Boss
          </button>
        ) : null}
        {onToggleDirector && directorAvailable(state) ? (
          <button
            type="button"
            aria-pressed={directorOpen}
            onClick={onToggleDirector}
            title="Skip ahead to each boss and switch the Founder's mood (D)"
            className={`${BTN_GHOST} !px-3 !py-2 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 ${directorOpen ? "!border-emerald-500 text-emerald-200" : ""}`}
          >
            <Clapperboard size={16} aria-hidden /> Director
          </button>
        ) : null}
        <ModeBadge mode={state.mode} />
        <SoundToggle />
        <button type="button" onClick={onOpenCodex} disabled={codexBlocked} className={`${BTN_GHOST} !px-3 !py-2 text-sm`}>
          <BookOpen size={16} aria-hidden /> Codex
        </button>
      </div>
    </header>
  );
}
