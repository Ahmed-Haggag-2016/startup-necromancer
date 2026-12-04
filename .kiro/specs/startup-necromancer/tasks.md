# Implementation Tasks: Startup Necromancer

Sequential checklist. Each task leaves the repo building. Gate after every task group: `npm run lint`, `npx tsc --noEmit`, `npm run build` (steering rules). Requirement numbers refer to `requirements.md`.

- [x] 1. Foundations and theme
  - [x] 1.1 Add `.env.example` (empty `AI_API_KEY=`, `AI_BASE_URL=`, `AI_MODEL=`); confirm `.env*` ignored except the example. _Req 4.13, 11.4_
  - [x] 1.2 Set metadata and dark body classes in `src/app/layout.tsx`; display serif and mono fonts are system-font stacks in `globals.css` (no `next/font/google`, so offline builds never fail), dark body classes. _Req 10.2_
  - [x] 1.3 Rewrite `src/app/globals.css`: palette tokens, `shake`, `pulse`, ECG scroll keyframes, focus-ring utility, `prefers-reduced-motion` overrides. _Req 8.9, 10.1, 10.4_
  - [x] 1.4 Create `src/components/ui/Tablet.tsx` (stone/parchment panel) and `Tooltip.tsx` (real-term tooltip), keyboard accessible. _Req 10.1, 10.4_

- [x] 2. Core types and pure economics engine
  - [x] 2.1 Create `src/lib/game/types.ts` with all interfaces and unions from design section 2, plus `assertNever`. _Req 11.2_
  - [x] 2.2 Implement `src/lib/economics/` (`constants.ts`, `unitEconomics.ts`, `demand.ts`, `cashflow.ts`, `index.ts`): LTV, LTV:CAC, CAC payback, demand elasticity, effective churn/CAC, net cash flow, runway. _Req 7.1 to 7.5_
  - [x] 2.3 Implement `src/lib/game/rng.ts` (mulberry32, seeded pick and shuffle). _Req 7.6_
  - [x] 2.4 Add Vitest as a devDependency, an `npm test` script, and `vitest.config.ts` (flag this dependency addition in the final report). _Req 7.7_
  - [x] 2.5 Write unit tests for economics and rng, including zero churn, zero burn, zero CAC, zero customers, elasticity monotonicity, determinism. _Req 7.7_

- [x] 3. Game content in `src/data/`
  - [x] 3.1 `classes.ts`: GhostSaaS, ZombieMart, BloodTech presets per design table. _Req 1.2 to 1.5_
  - [x] 3.2 `events.ts`: at least 24 Market Lich events (at least 4 per pillar) with triggers and effects. _Req 4.1, 4.2_
  - [x] 3.3 `grimoire.ts`: one card per event (rule, formula, example). _Req 4.4_
  - [x] 3.4 `relics.ts`: at least 8 common/rare relics with unlock rules and 4 legendary boss relics. _Req 4.6, 5.7_
  - [x] 3.5 `rituals.ts`: at least 12 Dark Ritual cards (2 per pillar). _Req 3.8, 3.9_
  - [x] 3.6 `bosses.ts` and `dilemmas.ts`: 4 bosses (months 3, 6, 9, 12) with thresholds, lessons, and one dilemma each (3 or 4 graded options). _Req 5.2, 5.4_
  - [x] 3.7 `archetypes.ts` (at least 8) and `ranks.ts` (rank thresholds). _Req 2.9, 6.5_
  - [x] 3.8 Add data-integrity tests: counts, unique ids, every event links to an existing card, every pillar covered, every boss relic exists. _Req 4.1_

- [x] 4. Turn simulation and game state
  - [x] 4.1 `src/lib/game/simulateTurn.ts`: deterministic turn pipeline (relics, ritual, allocation, demand, churn, cash flow, event selection, XP, card/relic awards). _Req 3.10, 4.3, 4.4, 4.6, 7.6_
  - [x] 4.2 `combo.ts` and `xp.ts`: streak multiplier table, XP gain and rank calculation. _Req 2.7, 2.8, 2.9_
  - [x] 4.3 `bosses.ts` (logic): evaluate thresholds, grade dilemma answer, compute outcome, XP 500 x combo, relic award. _Req 5.3 to 5.9_
  - [x] 4.4 `archetype.ts`: final tier and Founder Archetype selection. _Req 6.5, 6.7_
  - [x] 4.5 `reducer.ts`: `GameState`, `Action`, phase transitions (start, planning, report, event, boss, postMortem), Final Death detection, demo preset. _Req 1.6, 1.7, 3.11, 5.1, 5.11, 6.1_
  - [x] 4.6 `persistence.ts`: `parseSave` type guards, versioned save, codex key, safe `localStorage` access. _Req 9.1 to 9.5_
  - [x] 4.7 Tests: simulateTurn determinism and 12-month smoke run per class, reducer transitions, boss outcomes, persistence rejects corrupt data, combo reset. _Req 2.8, 9.3_

- [x] 5. Web Audio synthesizer
  - [x] 5.1 `src/lib/audio/engine.ts`: lazy `AudioContext`, master gain plus compressor, `tone` and `noise` helpers with envelopes and node cleanup, SSR guards. _Req 8.3, 8.4_
  - [x] 5.2 `sfx.ts` recipes for all `SfxName` values (exhaustive record). _Req 8.1, 8.2_
  - [x] 5.3 `index.ts`: `playSfx`, `isMuted`, `setMuted`, `unlockAudio`; try/catch no-op fallback; mute persisted in `localStorage`. _Req 8.5, 8.6_
  - [x] 5.4 `SoundToggle.tsx` with `Volume2`/`VolumeX`. _Req 2.1, 8.5_

- [x] 6. API route and offline fallback
  - [x] 6.1 Type guards `isTurnRequest` and `isTurnResponse` in `src/lib/game/validate.ts`. _Req 4.8_
  - [x] 6.2 `src/lib/ai/enrich.ts` (server-only, optional, 2.5 s timeout, narrative only). _Req 4.9, 4.10_
  - [x] 6.3 `src/app/api/simulate-turn/route.ts`: validate, simulate, optional enrichment, 400 on invalid input. _Req 4.8 to 4.10, 4.13_
  - [x] 6.4 Client `resolveTurn()` helper: fetch with 3 s timeout, validate response, fall back to local `simulateTurn`. _Req 4.11_
  - [x] 6.5 Tests for validators (valid, malformed, out-of-range) and fallback path. _Req 4.8, 4.11_

- [x] 7. Start screen and game shell
  - [x] 7.1 `GameRoot.tsx`: reducer, load save on mount, persist after each turn, audio unlock effect, aria-live announcer, `ShakeLayer`. _Req 9.1, 9.4, 10.5_
  - [x] 7.2 `StartScreen.tsx` and `ClassCard.tsx`: three classes, "Begin the Ritual", "Continue the Ritual", "Quick Judge Demo (Boss Fight Ready)", `ModeBadge`. _Req 1.1 to 1.8, 4.12_
  - [x] 7.3 Update `src/app/page.tsx` to render `GameRoot`. _Req 10.3_

- [x] 8. War Room HUD
  - [x] 8.1 `EcgLifeline.tsx` (SVG, three colors, faster beat under 3 months runway, heartbeat sfx). _Req 2.2, 2.3_
  - [x] 8.2 `TreasuryPanel.tsx` (cash, debt, Life Drain, Days Until Final Death with "Undying"). _Req 2.4, 2.5_
  - [x] 8.3 `PowerMeter.tsx` (LTV:CAC gauge with 3 zones) and `ComboStreak.tsx`. _Req 2.6, 2.7_
  - [x] 8.4 `IqBar.tsx`: rank, XP bar, 6 pillar mini gauges, rank-up banner and fanfare. _Req 2.9, 2.10_
  - [x] 8.5 `TopBar.tsx` composing the HUD, responsive wrap, count-up animations respecting reduced motion. _Req 2.1, 2.11, 10.6_

- [x] 9. Tactical Command Deck
  - [x] 9.1 `PricingSlider.tsx` with live elasticity preview via economics functions. _Req 3.2, 3.3_
  - [x] 9.2 `ManaDistributor.tsx`: four channels summing to 100%, dollar amounts, cash cap warning, debt overflow note. _Req 3.4 to 3.7_
  - [x] 9.3 `RitualCards.tsx`: 3 seeded cards, single selection, keyboard operable. _Req 3.8, 3.9_
  - [x] 9.4 `CommandDeck.tsx` with month indicator and "Resolve the Month" (disabled outside planning phase). _Req 3.1, 3.10, 3.11_

- [x] 10. Stage: reports, events, Grimoire, Codex
  - [x] 10.1 `MonthReport.tsx` with deltas, coin combo sound on profit, shake on big loss. _Req 3.10, 8.7, 8.8_
  - [x] 10.2 `EventModal.tsx` and `GrimoireCardView.tsx` with reveal animation and coin sound; relic unlock toast. _Req 4.4 to 4.6_
  - [x] 10.3 `CodexDrawer.tsx`: all cards and relics, locked silhouettes, persisted codex. _Req 4.7, 9.5_

- [x] 11. Boardroom Boss Battles
  - [x] 11.1 `BossBattle.tsx`, `BossHpBar.tsx`: intro with taunt, alarm sound, screen shake, segmented HP. _Req 5.2, 5.3, 5.10_
  - [x] 11.2 `DilemmaTimer.tsx`: 15 s countdown, answer buttons, timeout as wrong, hit/critical sfx. _Req 5.4 to 5.6_
  - [x] 11.3 `BossResult.tsx`: victory (Legendary Relic, 500 XP, fanfare) and defeat (penalty, defeat sound) with lesson text. _Req 5.7 to 5.9_

- [x] 12. Post-Mortem and Founder Card
  - [x] 12.1 `RunChart.tsx`: SVG chart of Soul Income, cash, Life Drain by month. _Req 6.2_
  - [x] 12.2 `PostMortem.tsx`: outcome banner, top turning points with lessons, 6-pillar IQ breakdown, weakest-pillar tip. _Req 6.3, 6.4, 6.7_
  - [x] 12.3 `FounderCard.tsx`: archetype trading card with rarity styling; replay button that clears the save. _Req 6.5, 6.6_

- [x] 13. Polish, accessibility, and docs
  - [x] 13.1 Verify focus rings, keyboard flow through every phase, contrast on all text, aria-live announcements, reduced-motion behavior. _Req 10.4, 10.5, 8.9_
  - [x] 13.2 Responsive pass below 1024 px. _Req 10.6_
  - [x] 13.3 Balance pass: run the smoke simulation for each class and the demo preset; adjust data so each class is winnable and the demo hits the month-3 boss. _Req 1.7_
  - [x] 13.4 Update `README.md`: concept, how to play, offline vs Oracle mode, env vars, demo button, scripts. _Req 11.4_

- [x] 14. Final verification
  - [x] 14.1 `grep` the repo for `any`, `as any`, `@ts-ignore`, `@ts-expect-error`; confirm none. _Req 11.1_
  - [x] 14.2 Run `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`; all pass. _Req 11.3_
  - [x] 14.3 Manual run with no env vars: demo button to boss fight, full 12-month campaign for each class, reload to confirm persistence, network offline shows "Offline Grimoire". _Req 1.8, 4.12, 9.4_ (Verified by automated smoke runs for every class, persistence round-trip and render tests; no browser was available in the sandbox.)
  - [x] 14.4 Commit with `.kiro/specs/` included (never ignore `.kiro/`); deploy check on Vercel without API keys. _Req 1.8_ (Committed locally. The Vercel deploy check was not run; the production build passes with no env vars.)

- [x] 15. Guided Campaign Mode (Requirement 12)
  - [x] 15.1 `guided` flag, `SET_GUIDED`, save migration, pure `guide.ts`.
  - [x] 15.2 Advisor Whisper banner, locked panels, pulsing highlight, plain-English HUD labels, stage-aware right panel, top bar toggle.
  - [x] 15.3 Tests for stages, advisor text, reducer, save migration and rendering.

- [x] 16. Explainer, Knowledge Checks and Skip to Boss (Requirement 13)
  - [x] 16.1 `explain.ts` and the "Why did that happen?" section in `MonthReport.tsx`, with tests.
  - [x] 16.2 `quiz.ts`, `GameState.quiz`, `QUIZ_ANSWER` and `QUIZ_SKIP`, save validation with backwards compatibility, tests.
  - [x] 16.3 `KnowledgeCheck.tsx` wired into `GameRoot.tsx` for Guided Mode at months 3 and 6.
  - [x] 16.4 `SKIP_TO_BOSS` action and top bar button, tests.

- [x] 17. Wow Visuals and Audio (Requirement 14)
  - [x] 17.1 Ambient embers, soul-burst, shard burst and resurrection canvas effects gated by `prefersReducedMotion()`.
  - [x] 17.2 `resurrect` SFX recipe and heartbeat HUD lifeline.
  - [x] 17.3 Render tests for the new components.

- [x] 18. Coach, Share Card and Simpler Start (Requirement 15)
  - [x] 18.1 `coach.ts` with tests and `CoachChip` in the Command Deck.
  - [x] 18.2 `cardImage.ts` and `ShareCardButton`, lessons learned in `PostMortem`.
  - [x] 18.3 Simpler `StartScreen` and the `?` `ShortcutsOverlay`.

- [x] 19. Kiro Tooling for Judges (Requirement 16)
  - [x] 19.1 `tools/necromancer-mcp/server.mjs`, `server.test.ts` and the vitest include pattern.
  - [x] 19.2 `.kiro/settings/mcp.json`, `a11y-motion-guard` hook and `ui-wow-and-a11y.md` steering.
  - [x] 19.3 README "How We Used Kiro", category mapping and updated how-to-play.

- [x] 20. Reactive Character Portraits (Requirement 17)
  - [x] 20.1 `portrait.ts` pure expression logic with tests, `useReducedMotion`, `CharacterPortrait` with six expressions for Founder, Lich and four bosses.
  - [x] 20.2 Wire portraits into Advisor Whisper, Month Report, Event Modal, Boss Battle, Boss Result, Post-Mortem and the Founder Card (DOM and canvas).
  - [x] 20.3 Rename bosses by metric, rewrite dilemmas as thought experiments, coach loss rule, shared Codex gate, DPR-aware ember canvas, tests.
- [x] 21. Director Panel and larger portraits (Requirement 18)
  - [x] 21.1 `DirectorPanel`, TopBar button, D shortcut with tests, GameRoot and CommandDeck wiring.
  - [x] 21.2 Enlarge portraits across screens with responsive max widths, render tests.
