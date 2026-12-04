"use client";

import { Clapperboard, FastForward, Skull, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { BOSSES } from "@/data/bosses";
import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import { BTN_GHOST, BTN_GOLD } from "@/components/ui/styles";
import { SCENARIOS, type Scenario } from "@/lib/game/scenarios";
import type { GameState, ScenarioId } from "@/lib/game/types";

export interface DirectorPanelProps {
  readonly state: GameState;
  readonly onJump: () => void;
  readonly onScenario: (id: ScenarioId) => void;
  /** Scheming changes no venture state, so it is a UI-only pulse. */
  readonly onScheme: () => void;
  readonly onClose: () => void;
}

/** The next boss still to fight, from the current month. */
function nextBossId(state: GameState): string | undefined {
  return BOSSES.find((b) => b.month >= state.month && !state.bossesDefeated.includes(b.id))?.id;
}

/** JUMP_TO_BOSS works from planning, or from a boss result before month 12. */
function canJump(state: GameState): boolean {
  const p = state.phase;
  if (p.kind === "planning") return true;
  return p.kind === "boss" && p.step.kind === "result" && state.month < 12;
}

/** Sandbox and demo only: skip ahead to each boss and switch the Founder's situation to see every face. */
export function DirectorPanel({ state, onJump, onScenario, onScheme, onClose }: DirectorPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [onClose]);

  const planning = state.phase.kind === "planning";
  const jumpOk = canJump(state);
  const next = nextBossId(state);
  const whyNoJump = "Finish the current screen first. Boss jumps work while planning a month.";
  const whyNoMood = "Moods can be switched while planning a month.";

  const pick = (s: Scenario): void => {
    if (s.id === "scheming") onScheme();
    else onScenario(s.id);
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Director panel"
      tabIndex={-1}
      className="fixed right-3 top-20 z-50 max-h-[calc(100vh-6rem)] w-[min(24rem,calc(100vw-1.5rem))] overflow-y-auto rounded-lg border-2 border-emerald-600/70 bg-gradient-to-b from-stone-900 to-zinc-950 p-4 text-stone-100 shadow-[0_0_30px_rgba(16,185,129,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display flex items-center gap-2 text-2xl text-emerald-300"><Clapperboard size={20} aria-hidden /> Director</h2>
        <button type="button" onClick={onClose} className={`${BTN_GHOST} !p-2 focus-visible:ring-2 focus-visible:ring-emerald-400`} aria-label="Close Director panel">
          <X size={18} aria-hidden />
        </button>
      </div>

      <section aria-label="Summon a Boss" className="mt-3">
        <h3 className="text-sm font-bold uppercase tracking-widest text-amber-200">Summon a Boss</h3>
        <ul className="mt-2 space-y-1">
          {BOSSES.map((b) => {
            const done = state.bossesDefeated.includes(b.id);
            const passed = b.month < state.month;
            const isNext = b.id === next;
            const why = done ? "Already defeated." : passed ? "This month has passed." : !isNext ? "Fight the earlier boss first." : "";
            return (
              <li key={b.id}>
                <button
                  type="button"
                  disabled={!jumpOk || !isNext}
                  onClick={onJump}
                  title={!jumpOk ? whyNoJump : why || `Fast-forward to month ${b.month}.`}
                  aria-label={`Summon boss: Month ${b.month}, ${b.name}${done ? ", defeated" : ""}`}
                  className={`${BTN_GHOST} w-full !justify-start text-left text-sm focus-visible:ring-2 focus-visible:ring-emerald-400`}
                >
                  <CharacterPortrait character={b.id} expression="menacing" size={32} />
                  <span>Month {b.month}: {b.name}{done ? " (defeated)" : ""}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          disabled={!jumpOk || next === undefined}
          onClick={onJump}
          title={!jumpOk ? whyNoJump : next === undefined ? "No boss left to summon." : "Resolve months with the balanced plan until the next boss."}
          className={`${BTN_GOLD} mt-2 w-full text-sm focus-visible:ring-2 focus-visible:ring-emerald-400`}
        >
          <FastForward size={16} aria-hidden /> Next Boss (+3 months)
        </button>
      </section>

      <section aria-label="Founder Moods" className="mt-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-amber-200">Founder Moods</h3>
        <ul className="mt-2 space-y-1">
          {SCENARIOS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                disabled={!planning}
                onClick={() => pick(s)}
                title={planning ? s.subtitle : whyNoMood}
                aria-label={`${s.label}: ${s.expected} face. ${s.subtitle}`}
                data-scenario={s.id}
                className={`${BTN_GHOST} w-full !justify-start text-left text-sm focus-visible:ring-2 focus-visible:ring-emerald-400`}
              >
                <CharacterPortrait character="founder" expression={s.expected} size={44} />
                <span className="block">
                  <span className="block font-bold">{s.label}</span>
                  <span className="block text-xs font-normal text-stone-300">{s.subtitle}</span>
                </span>
                {s.id === "bankrupt" ? <Skull size={14} className="ml-auto text-red-300" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-stone-400">Moods rewrite the venture&apos;s real cash and customers, so the HUD matches the face. Bankrupt ends the run.</p>
      </section>
    </div>
  );
}
