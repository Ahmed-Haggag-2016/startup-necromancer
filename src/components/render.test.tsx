import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BossBattle } from "./boss/BossBattle";
import { CodexDrawer } from "./codex/CodexDrawer";
import { CommandDeck } from "./deck/CommandDeck";
import { PostMortem } from "./end/PostMortem";
import { ShortcutsOverlay } from "./ui/ShortcutsOverlay";
import { CoachChip } from "./deck/CoachChip";
import { buildCardModel, cardShareText, renderCardPng } from "@/lib/game/cardImage";
import { lessonsLearned } from "./end/PostMortem";
import { AmbientCanvas } from "./ui/AmbientCanvas";
import { BurstCanvas } from "./ui/BurstCanvas";
import { ResurrectionFx } from "./ui/ResurrectionFx";
import { SFX_RECIPES, runSfx } from "@/lib/audio/sfx";
import { GameRoot } from "./GameRoot";
import { TopBar } from "./hud/TopBar";
import { DirectorPanel } from "./hud/DirectorPanel";
import { AdvisorWhisper } from "./deck/AdvisorWhisper";
import { FounderCard } from "./end/FounderCard";
import { BossResult } from "./boss/BossResult";
import { CharacterPortrait, characterName, type CharacterId } from "./ui/CharacterPortrait";
import { getBoss } from "@/data/bosses";
import { EXPRESSIONS } from "@/lib/game/portrait";
import { EventModal } from "./stage/EventModal";
import { KnowledgeCheck } from "./stage/KnowledgeCheck";
import { MonthReport } from "./stage/MonthReport";
import { PlanningOverview } from "./stage/PlanningOverview";
import { StartScreen } from "./start/StartScreen";
import { QUIZ } from "@/data/quiz";
import { createDemoState, createInitialState, reducer } from "@/lib/game/reducer";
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
    expect(renderToStaticMarkup(<TopBar state={s} onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} />)).toContain("Business IQ");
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
    const report = renderToStaticMarkup(<MonthReport turn={turn} why={["You held price at $50", "Net cash flow +$10"]} onShake={noop} onContinue={noop} />);
    expect(report).toContain("Month 3 Report");
    expect(report).toContain("Why did that happen?");
    expect(report).toContain("You held price at $50");
    const ev = renderToStaticMarkup(<EventModal turn={turn} bossNext onShake={noop} onContinue={noop} />);
    expect(ev).toContain("Founder Rule");
    expect(ev).toContain(turn.narrative.slice(0, 20));
    const common = { bossId: "auditorOfAshes" as const, turn, month: 3, onShake: noop, onBegin: noop, onAnswer: noop, onContinue: noop };
    expect(renderToStaticMarkup(<BossBattle {...common} step={{ kind: "intro" }} />)).toContain("The Liquidity Reaper");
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

  it("renders guided stages and the plain-English HUD", () => {
    const base = { ...createInitialState("ghostSaas", 1), phase: { kind: "planning" } as const };
    const d1 = renderToStaticMarkup(<CommandDeck state={base} busy={false} onResolve={noop} />);
    expect(d1).toContain("Unlocks at Month 4 after mastering Pricing");
    expect(d1).toContain("Advisor Whisper");
    expect(d1).toContain("guide-pulse");
    expect(d1).toContain("End Month");
    expect(d1).not.toContain("Marketing");
    const d2 = renderToStaticMarkup(<CommandDeck state={{ ...base, month: 5 }} busy={false} onResolve={noop} />);
    expect(d2).toContain("Product R&amp;D");
    expect(d2).toContain("Marketing");
    expect(d2).not.toContain("Team Wellness");
    const d3 = renderToStaticMarkup(<CommandDeck state={{ ...base, month: 8 }} busy={false} onResolve={noop} />);
    expect(d3).toContain("Team Wellness");
    expect(d3).toContain("Debt Banishment");
    expect(d3).toContain("Dark Rituals");
    const demo = renderToStaticMarkup(<CommandDeck state={createDemoState()} busy={false} onResolve={noop} />);
    expect(demo).toContain("Resolve the Month");
    expect(demo).toContain("Team Wellness");
    const bar = renderToStaticMarkup(<TopBar state={base} onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} />);
    for (const t of ["Guided Mode: ON", "Cash Left", "Monthly Profit/Loss", "Months Until Broke", "Happy Customers"]) expect(bar).toContain(t);
    expect(renderToStaticMarkup(<TopBar state={createDemoState()} onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} />)).toContain("Full Sandbox");
  });

  it("renders the knowledge check with radio semantics and a skip button", () => {
    const qs = QUIZ.filter((q) => q.month === 3);
    const html = renderToStaticMarkup(<KnowledgeCheck questions={qs} records={[]} onAnswer={noop} onSkip={noop} />);
    expect(html).toContain("Knowledge Check 1 of 2");
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('role="radio"');
    expect(html).toContain("Skip");
    const done = qs.map((q) => ({ id: q.id, choice: null, correct: false }));
    expect(renderToStaticMarkup(<KnowledgeCheck questions={qs} records={done} onAnswer={noop} onSkip={noop} />)).toBe("");
  });

  it("shows Skip to Boss only when planning a boss month", () => {
    const demo = createDemoState();
    expect(renderToStaticMarkup(<TopBar state={demo} onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} />)).toContain("Skip to Boss");
    const m1 = { ...createInitialState("ghostSaas", 1), phase: { kind: "planning" } as const };
    expect(renderToStaticMarkup(<TopBar state={m1} onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} />)).not.toContain("Skip to Boss");
  });

  it("renders wow effects as aria-hidden, non-interactive layers", () => {
    for (const html of [
      renderToStaticMarkup(<AmbientCanvas />),
      renderToStaticMarkup(<BurstCanvas />),
      renderToStaticMarkup(<ResurrectionFx intensity={0.5} critical />),
    ]) {
      expect(html).toContain('aria-hidden="true"');
      expect(html).toContain("pointer-events-none");
    }
  });

  it("defines a synth recipe for every sound effect including resurrect", () => {
    expect(typeof SFX_RECIPES.resurrect).toBe("function");
    for (const fn of Object.values(SFX_RECIPES)) expect(typeof fn).toBe("function");
  });

  it("schedules audio nodes when resurrect runs against a stub output", () => {
    const created: string[] = [];
    const param = {
      value: 0,
      setValueAtTime: noop,
      linearRampToValueAtTime: noop,
      exponentialRampToValueAtTime: noop,
    };
    const node = () => ({ connect: noop, disconnect: noop, start: noop, stop: noop, frequency: param, gain: param, Q: param, type: "", onended: null, buffer: null, loop: false });
    const ctx = {
      currentTime: 0,
      sampleRate: 8000,
      createOscillator: () => (created.push("osc"), node()),
      createGain: () => (created.push("gain"), node()),
      createBiquadFilter: () => (created.push("filter"), node()),
      createBufferSource: () => (created.push("noise"), node()),
      createBuffer: () => ({ getChannelData: () => new Float32Array(8000) }),
    };
    runSfx("resurrect", { ctx: ctx as unknown as AudioContext, dest: node() as unknown as AudioNode }, { intensity: 0.8 });
    expect(created.filter((c) => c === "osc").length).toBeGreaterThanOrEqual(5);
    expect(created).toContain("noise");
  });

  it("renders coach chip, shortcuts, how-it-works, lessons and share button", async () => {
    const s = afterResolve();
    expect(renderToStaticMarkup(<CoachChip venture={s.venture} last={null} />)).toContain("Next Move");
    expect(renderToStaticMarkup(<CommandDeck state={s} busy={false} onResolve={noop} />)).toContain("Next Move");
    expect(renderToStaticMarkup(<ShortcutsOverlay open onClose={noop} />)).toContain("Keyboard shortcuts");
    expect(renderToStaticMarkup(<ShortcutsOverlay open={false} onClose={noop} />)).toBe("");
    expect(renderToStaticMarkup(<StartScreen mode="offline" hasSave={false} onBegin={noop} onDemo={noop} onContinue={noop} />)).toContain("How it works");
    const outcome = { kind: "survived" as const, tier: "gold" as const };
    const pm = renderToStaticMarkup(<PostMortem state={s} outcome={outcome} onReplay={noop} />);
    expect(pm).toContain("Lessons Learned");
    expect(pm).toContain("Share Founder Card");
    expect(lessonsLearned(s).length).toBeGreaterThan(0);
    const card = buildCardModel(s, outcome);
    expect(cardShareText(card)).toContain("LTV:CAC");
    expect(await renderCardPng(card)).toBeNull();
  });

  it("renders every character in every expression as a labelled inline SVG with no images", () => {
    const characters: readonly CharacterId[] = ["founder", "lich", "auditorOfAshes", "venomVc", "hydraOfRivals", "reaperOfRegulators"];
    for (const c of characters) {
      const faces = new Set<string>();
      for (const e of EXPRESSIONS) {
        const html = renderToStaticMarkup(<CharacterPortrait character={c} expression={e} size={96} />);
        expect(html, `${c}/${e}`).toContain('role="img"');
        expect(html).toContain(`aria-label="${characterName(c)} portrait, expression: ${e}"`);
        expect(html).toContain(`data-expression="${e}"`);
        expect(html).not.toMatch(/<image|<img|href=|xlink:href|url\((?!#)/);
        expect(html).not.toContain("portrait-idle");
        faces.add(html.replace(/glow-[A-Za-z0-9]+|aura-[A-Za-z0-9]+/g, ""));
      }
      expect(faces.size, `${c} faces differ`).toBe(EXPRESSIONS.length);
    }
    expect(characterName("venomVc")).toBe("The CAC Leviathan");
    expect(getBoss("hydraOfRivals").name).toBe("The Churn Banshee");
  });

  it("gives each boss a distinct silhouette", () => {
    const art = (id: CharacterId) => renderToStaticMarkup(<CharacterPortrait character={id} expression="menacing" />).replace(/glow-[A-Za-z0-9]+|aura-[A-Za-z0-9]+/g, "");
    const all = ["auditorOfAshes", "venomVc", "hydraOfRivals", "reaperOfRegulators"].map((id) => art(id as CharacterId));
    expect(new Set(all).size).toBe(4);
  });

  it("shows the Founder, Lich and boss faces in the game screens", () => {
    const s = afterResolve();
    const turn = s.history[s.history.length - 1];
    expect(renderToStaticMarkup(<AdvisorWhisper text="Hello" expression="panicked" />)).toContain("Founder Necromancer portrait, expression: panicked");
    expect(renderToStaticMarkup(<CommandDeck state={createDemoState()} busy={false} onResolve={noop} />)).toContain("Founder Necromancer portrait");
    expect(renderToStaticMarkup(<MonthReport turn={turn} why={[]} onShake={noop} onContinue={noop} />)).toContain("Market Lich portrait");
    expect(renderToStaticMarkup(<EventModal turn={turn} bossNext onShake={noop} onContinue={noop} />)).toContain("Market Lich portrait");
    const common = { bossId: "venomVc" as const, turn, month: 6, onShake: noop, onBegin: noop, onAnswer: noop, onContinue: noop };
    expect(renderToStaticMarkup(<BossBattle {...common} step={{ kind: "intro" }} />)).toContain("The CAC Leviathan portrait, expression: menacing");
    const lose = { victory: false, thresholdsMet: [false, false], answer: "wrong" as const, optionIndex: 1, xp: 0, relic: null };
    const win = { ...lose, victory: true, answer: "best" as const, relic: "relic-venom-fang" };
    const boss = getBoss("venomVc");
    expect(renderToStaticMarkup(<BossResult boss={boss} outcome={lose} isFinal={false} onContinue={noop} />)).toContain("expression: triumphant");
    expect(renderToStaticMarkup(<BossResult boss={boss} outcome={win} isFinal={false} onContinue={noop} />)).toContain("expression: defeated");
    expect(renderToStaticMarkup(<FounderCard state={s} outcome={{ kind: "finalDeath", month: 3 }} />)).toContain("expression: defeated");
    expect(renderToStaticMarkup(<PostMortem state={s} outcome={{ kind: "finalDeath", month: 3 }} onReplay={noop} />)).toContain("Founder Necromancer portrait, expression: defeated");
  });

  it("disables the TopBar Codex button while the shared shortcut gate is closed", () => {
    const s = createDemoState();
    const open = renderToStaticMarkup(<TopBar state={s} onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} />);
    const blocked = renderToStaticMarkup(<TopBar state={s} codexBlocked onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} />);
    expect(/<button[^>]*disabled=""[^>]*>[^<]*<svg[\s\S]*?<\/svg> Codex/.test(blocked)).toBe(true);
    expect(/<button[^>]*disabled=""[^>]*>[^<]*<svg[\s\S]*?<\/svg> Codex/.test(open)).toBe(false);
  });

  it("renders the Director panel with four bosses and five moods", () => {
    const demo = createDemoState();
    const html = renderToStaticMarkup(<DirectorPanel state={demo} onJump={noop} onScenario={noop} onScheme={noop} onClose={noop} />);
    expect(html).toContain('role="dialog"');
    expect(html).toContain("Summon a Boss");
    for (const b of ["Liquidity Reaper", "CAC Leviathan", "Churn Banshee", "Valuation Overlord"]) expect(html).toContain(b);
    expect(html).toContain("Next Boss (+3 months)");
    for (const m of ["Thriving Horde", "Steady Crypt", "Scheming Hour", "Cash Crunch", "Bankrupt Grave"]) expect(html).toContain(m);
    expect(html.match(/data-scenario=/g)).toHaveLength(5);
    // Only the next boss is enabled; moods are enabled while planning.
    expect(html.match(/disabled=""/g)?.length ?? 0).toBe(3);
    const reporting = { ...demo, phase: { kind: "event", eventId: "x" } as const };
    const off = renderToStaticMarkup(<DirectorPanel state={reporting} onJump={noop} onScenario={noop} onScheme={noop} onClose={noop} />);
    expect(off.match(/disabled=""/g)).toHaveLength(10);
  });

  it("shows the Director button in demo and Full Sandbox but not Guided Mode", () => {
    const bar = (s: GameState) => renderToStaticMarkup(<TopBar state={s} onOpenCodex={noop} onToggleGuided={noop} onSkipToBoss={noop} onToggleDirector={noop} />);
    const demo = createDemoState();
    expect(bar({ ...demo, guided: false })).toContain("Director");
    expect(bar({ ...demo, isDemo: false, guided: false })).toContain("Director");
    expect(bar({ ...demo, isDemo: false, guided: true })).not.toContain("Director");
    expect(bar(createInitialState("ghostSaas", 1))).not.toContain("Director");
  });

  it("renders the characters larger than before", () => {
    const width = (html: string): number => Number(/<svg[^>]*width="(\d+)"/.exec(html)?.[1] ?? 0);
    expect(width(renderToStaticMarkup(<AdvisorWhisper text="x" expression="calm" />))).toBeGreaterThanOrEqual(132);
    const s = afterResolve();
    const lastTurn = s.history[s.history.length - 1];
    expect(width(renderToStaticMarkup(<MonthReport turn={lastTurn} why={[]} onShake={noop} onContinue={noop} />))).toBeGreaterThanOrEqual(168);
    expect(width(renderToStaticMarkup(<EventModal turn={lastTurn} bossNext={false} onShake={noop} onContinue={noop} />))).toBeGreaterThanOrEqual(184);
  });
});
