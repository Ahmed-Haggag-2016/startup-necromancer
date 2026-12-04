"use client";

import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { TopBar } from "@/components/hud/TopBar";
import { CommandDeck } from "@/components/deck/CommandDeck";
import { BossBattle } from "@/components/boss/BossBattle";
import { CodexDrawer } from "@/components/codex/CodexDrawer";
import { DirectorPanel } from "@/components/hud/DirectorPanel";
import { PostMortem } from "@/components/end/PostMortem";
import { EventModal } from "@/components/stage/EventModal";
import { KnowledgeCheck } from "@/components/stage/KnowledgeCheck";
import { MonthReport } from "@/components/stage/MonthReport";
import { PlanningOverview } from "@/components/stage/PlanningOverview";
import { StartScreen } from "@/components/start/StartScreen";
import { AmbientCanvas } from "@/components/ui/AmbientCanvas";
import { ShortcutsOverlay } from "@/components/ui/ShortcutsOverlay";
import { ShakeLayer } from "@/components/ui/ShakeLayer";
import { getBoss, bossForMonth } from "@/data/bosses";
import { unlockAudio } from "@/lib/audio";
import { getClass } from "@/data/classes";
import { quizForMonth } from "@/data/quiz";
import { explainTurn } from "@/lib/game/explain";
import { createVenture, initialState, reducer } from "@/lib/game/reducer";
import { resolveTurn } from "@/lib/game/resolveTurn";
import { canOpenCodex, directorAvailable, shortcutAction } from "@/lib/game/shortcuts";
import {
  clearSave,
  loadCodex,
  loadSave,
  mergeCodex,
  writeCodex,
  writeSave,
} from "@/lib/game/persistence";
import {
  assertNever,
  type ClassId,
  type CodexState,
  type GamePhase,
  type GameState,
  type TurnDecision,
} from "@/lib/game/types";

function announce(phase: GamePhase, state: GameState): string {
  switch (phase.kind) {
    case "start":
      return "Choose a company class.";
    case "planning":
      return `Month ${state.month} of 12. Plan your turn.`;
    case "report": {
      const m = phase.turn.metrics;
      return `Month ${phase.turn.month} report. Net cash flow ${Math.round(m.netCashFlow)} dollars. ${phase.turn.profitable ? "Profitable." : "Loss."}`;
    }
    case "event":
      return "The Market Lich speaks.";
    case "boss":
      return `Boardroom Boss Battle against ${getBoss(phase.bossId).name}.${phase.step.kind === "result" ? (phase.step.outcome.victory ? " Victory." : " Defeat.") : ""}`;
    case "postMortem":
      return phase.outcome.kind === "survived" ? "You survived. Post-mortem autopsy." : "Final Death. Post-mortem autopsy.";
    default:
      return assertNever(phase);
  }
}

export function GameRoot() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [saved, setSaved] = useState<GameState | null>(null);
  const [codex, setCodex] = useState<CodexState>({ cards: [], relics: [] });
  const [codexOpen, setCodexOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [directorOpen, setDirectorOpen] = useState(false);
  const [schemePulse, setSchemePulse] = useState(0);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const closeDirector = useCallback(() => setDirectorOpen(false), []);
  const closeHelp = useCallback(() => setHelpOpen(false), []);
  const triggerShake = useCallback(() => setShake((n) => n + 1), []);

  // Load save and codex once on mount.
  useEffect(() => {
    setSaved(loadSave());
    setCodex(loadCodex());
  }, []);

  // Global shortcuts: ? for help, C for the Codex. Ignored while typing or with modifiers.
  const phaseKind = state.phase.kind;
  const canDirect = directorAvailable(state);
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const t = e.target;
      const typing = t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
      const action = shortcutAction(e, { typing, helpOpen, codexOpen, onStart: phaseKind === "start", directorAvailable: canDirect });
      if (action === "toggleHelp") setHelpOpen((o) => !o);
      else if (action === "toggleCodex") setCodexOpen((o) => !o);
      else if (action === "toggleDirector") setDirectorOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [helpOpen, codexOpen, phaseKind, canDirect]);

  // Unlock Web Audio on the first user gesture.
  useEffect(() => {
    const unlock = (): void => {
      unlockAudio();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Persist the run and the cross-run codex.
  useEffect(() => {
    if (state.phase.kind === "start") return;
    writeSave(state);
    setCodex((prev) => {
      const next = mergeCodex(prev, state);
      if (next.cards.length === prev.cards.length && next.relics.length === prev.relics.length) return prev;
      writeCodex(next);
      return next;
    });
  }, [state]);

  const onResolve = useCallback(
    async (decision: TurnDecision): Promise<void> => {
      setBusy(true);
      const response = await resolveTurn({
        seed: state.seed,
        month: state.month,
        venture: state.venture,
        decision,
        relics: state.relics,
        collectedCards: state.cards,
        streak: state.streak,
      });
      dispatch({ kind: "TURN_RESOLVED", response });
      setBusy(false);
    },
    [state.seed, state.month, state.venture, state.relics, state.cards, state.streak],
  );

  const codexView = useMemo(() => mergeCodex(codex, state), [codex, state]);
  const announcement = announce(state.phase, state);
  const phase = state.phase;

  if (phase.kind === "start") {
    return (
      <>
        <AmbientCanvas />
        <StartScreen
          mode={state.mode}
          hasSave={saved !== null}
          onBegin={(classId: ClassId) => dispatch({ kind: "START_GAME", classId, seed: Math.floor(Math.random() * 2 ** 31) })}
          onDemo={() => dispatch({ kind: "START_DEMO" })}
          onContinue={() => saved && dispatch({ kind: "CONTINUE", state: saved })}
        />
        <ShortcutsOverlay open={helpOpen} onClose={closeHelp} />
        <div aria-live="polite" className="sr-only">{announcement}</div>
      </>
    );
  }

  const lastTurn = state.history[state.history.length - 1];

  let stage: React.ReactNode;
  switch (phase.kind) {
    case "planning":
      stage = <PlanningOverview state={state} />;
      break;
    case "report": {
      const idx = state.history.findIndex((h) => h.month === phase.turn.month);
      const before = idx > 0 ? state.history[idx - 1].venture : createVenture(getClass(state.classId).start);
      const prevMetrics = idx > 0 ? state.history[idx - 1].metrics : null;
      const quizQuestions = state.guided ? quizForMonth(phase.turn.month) : [];
      stage = (
        <div className="space-y-4">
          <MonthReport key={phase.turn.month} turn={phase.turn} why={explainTurn(before, prevMetrics, phase.turn)} onShake={triggerShake} onContinue={() => dispatch({ kind: "DISMISS_REPORT" })} />
          {quizQuestions.length > 0 ? (
            <KnowledgeCheck
              key={`quiz-${phase.turn.month}`}
              questions={quizQuestions}
              records={state.quiz}
              onAnswer={(quizId, choice) => dispatch({ kind: "QUIZ_ANSWER", quizId, choice })}
              onSkip={() => dispatch({ kind: "QUIZ_SKIP", month: phase.turn.month })}
            />
          ) : null}
        </div>
      );
      break;
    }
    case "event":
      stage = lastTurn ? (
        <EventModal key={lastTurn.month} turn={lastTurn} bossNext={bossForMonth(state.month) !== undefined} onShake={triggerShake} onContinue={() => dispatch({ kind: "DISMISS_EVENT" })} />
      ) : null;
      break;
    case "boss":
      stage = lastTurn ? (
        <BossBattle
          key={phase.bossId}
          bossId={phase.bossId}
          step={phase.step}
          turn={lastTurn}
          month={state.month}
          onShake={triggerShake}
          onBegin={() => dispatch({ kind: "BOSS_BEGIN_DILEMMA" })}
          onAnswer={(optionIndex) => dispatch({ kind: "BOSS_ANSWER", optionIndex })}
          onContinue={() => dispatch({ kind: "BOSS_CONTINUE" })}
        />
      ) : null;
      break;
    case "postMortem":
      stage = (
        <PostMortem
          state={state}
          outcome={phase.outcome}
          onReplay={() => {
            clearSave();
            setSaved(null);
            dispatch({ kind: "REPLAY" });
          }}
        />
      );
      break;
    default:
      stage = assertNever(phase);
  }

  const showDeck = phase.kind !== "postMortem";

  return (
    <ShakeLayer trigger={shake} className="min-h-screen">
      <AmbientCanvas />
      <TopBar state={state} codexBlocked={!canOpenCodex({ helpOpen, onStart: false })} onOpenCodex={() => { if (canOpenCodex({ helpOpen, onStart: false })) setCodexOpen(true); }} onToggleGuided={() => dispatch({ kind: "SET_GUIDED", guided: !state.guided })} onSkipToBoss={() => dispatch({ kind: "SKIP_TO_BOSS" })} onToggleDirector={() => setDirectorOpen((o) => !o)} directorOpen={directorOpen && canDirect} />
      <main className={`mx-auto grid max-w-7xl gap-4 p-4 ${showDeck ? "lg:grid-cols-[22rem_1fr]" : ""}`}>
        {showDeck ? <CommandDeck key={state.month} state={state} busy={busy} onResolve={onResolve} schemePulse={schemePulse} /> : null}
        <div className="min-w-0">{stage}</div>
      </main>
      {directorOpen && canDirect ? (
        <DirectorPanel
          state={state}
          onClose={closeDirector}
          onJump={() => dispatch({ kind: "JUMP_TO_BOSS" })}
          onScenario={(scenario) => dispatch({ kind: "APPLY_SCENARIO", scenario })}
          onScheme={() => setSchemePulse((n) => n + 1)}
        />
      ) : null}
      <CodexDrawer open={codexOpen} onClose={() => setCodexOpen(false)} codex={codexView} xp={state.xp} />
      <ShortcutsOverlay open={helpOpen} onClose={closeHelp} />
      <div aria-live="polite" className="sr-only">{announcement}</div>
    </ShakeLayer>
  );
}
