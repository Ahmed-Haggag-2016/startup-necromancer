import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BossBattle } from "./boss/BossBattle";
import { CodexDrawer } from "./codex/CodexDrawer";
import { CommandDeck } from "./deck/CommandDeck";
import { PostMortem } from "./end/PostMortem";
import { GameRoot } from "./GameRoot";
import { TopBar } from "./hud/TopBar";
import { EventModal } from "./stage/EventModal";
import { MonthReport } from "./stage/MonthReport";
import { PlanningOverview } from "./stage/PlanningOverview";
import { StartScreen } from "./start/StartScreen";
import { createDemoState, reducer } from "@/lib/game/reducer";
import { simulateTurn } from "@/lib/game/simulateTurn";
import { defaultDecision } from "@/lib/game/reducer";
import type { GameState } from "@/lib/game/types";

const noop = (): void => {};

function afterResolve(): GameState {
  const s = createDemoState();
  return reducer(s, {
    kind: "TURN_RESOLVED",
    response: {
      mode: "offline",
      result: simulateTurn({ seed: s.seed, month: s.month, venture: s.venture, decision: defaultDecision(s.venture), relics: s.relics, collectedCards: s.cards, streak: s.streak }),
    },
  });
}

describe("render smoke", () => {
  it("renders the start screen and the root", () => {
    expect(renderToStaticMarkup(<GameRoot />)).toContain("Quick Judge Demo (Boss Fight Ready)");
    expect(renderToStaticMarkup(<StartScreen mode="offline" hasSave onBegin={noop} onDemo={noop} onContinue={noop} />)).toContain("Continue the Ritual");
  });

  it("renders the planning view, HUD, deck and codex", () => {
    const s = createDemoState();
    expect(renderToStaticMarkup(<TopBar state={s} onOpenCodex={noop} />)).toContain("Business IQ");
    expect(renderToStaticMarkup(<PlanningOverview state={s} />)).toContain("Month 3");
    const deck = renderToStaticMarkup(<CommandDeck state={s} busy={false} onResolve={noop} />);
    expect(deck).toContain("Resolve the Month");
    expect(deck).toContain("Dark Rituals");
    const codex = renderToStaticMarkup(<CodexDrawer open onClose={noop} codex={{ cards: s.cards, relics: s.relics }} xp={s.xp} />);
    expect(codex).toContain("Codex of Mastery");
    expect(codex).toContain("Real-World Formulas");
  });

  it("renders report, event with Founder Rule card, and the boss phases", () => {
    const s = afterResolve();
    const turn = s.history[s.history.length - 1];
    expect(renderToStaticMarkup(<MonthReport turn={turn} onShake={noop} onContinue={noop} />)).toContain("Month 3 Report");
    const ev = renderToStaticMarkup(<EventModal turn={turn} bossNext onShake={noop} onContinue={noop} />);
    expect(ev).toContain("Founder Rule");
    expect(ev).toContain(turn.narrative.slice(0, 20));
    const common = { bossId: "auditorOfAshes" as const, turn, month: 3, onShake: noop, onBegin: noop, onAnswer: noop, onContinue: noop };
    expect(renderToStaticMarkup(<BossBattle {...common} step={{ kind: "intro" }} />)).toContain("The Auditor of Ashes");
    expect(renderToStaticMarkup(<BossBattle {...common} step={{ kind: "dilemma", remainingMs: 15000 }} />)).toContain("Pressure");
    const outcome = { victory: true, thresholdsMet: [true, true], answer: "best" as const, optionIndex: 0, xp: 500, relic: "relic-auditor-crown" };
    const res = renderToStaticMarkup(<BossBattle {...common} step={{ kind: "result", outcome }} />);
    expect(res).toContain("VICTORY");
    expect(res).toContain("Legendary Relic loot");
  });

  it("renders the post-mortem for survival and final death", () => {
    const s = afterResolve();
    expect(renderToStaticMarkup(<PostMortem state={s} outcome={{ kind: "survived", tier: "gold" }} onReplay={noop} />)).toContain("Founder trading card");
    expect(renderToStaticMarkup(<PostMortem state={s} outcome={{ kind: "finalDeath", month: 3 }} onReplay={noop} />)).toContain("Final Death");
  });
});
