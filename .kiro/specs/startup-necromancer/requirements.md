# Requirements: Startup Necromancer

A single-screen, dark-fantasy "Haunted Venture War Room" where the player resurrects a Cursed Venture (startup) over 12 monthly turns. The game teaches real business economics, and raises the player's **Business IQ**, through RPG feedback: combo multipliers, boss battles, relic loot, XP bars, procedural sound and screen shake.

Project rules in `.kiro/steering/necromancer-rules.md` apply to every requirement below (theme, zero `any`, Web Audio only, offline fallback, lint/tsc/build gates).

## Glossary

| In-world term | Real business term |
|---|---|
| Cursed Venture | Startup / company |
| Soul Income | Revenue (MRR) |
| Life Drain | Net burn rate |
| Days Until Final Death | Runway (shown in months, with days equivalent) |
| Lifeline Mana | Cash |
| Debt Curse | Debt |
| Soul Harvesting | Marketing and growth (CAC, LTV, viral loops) |
| Alchemy of Value | Pricing and margin |
| Boardroom Boss Battle | Quarterly board meeting / crisis negotiation |
| Market Lich | Market events engine |
| Grimoire card | Educational card explaining an economic rule |
| Founder Relic | Passive modifier unlocked by play |
| Business IQ | Cumulative knowledge score across 6 pillars |

The six pillars: Strategy & Moat ("Territory & Competitor Siege"), Pricing & Margin ("Alchemy of Value & Elasticity"), Marketing & Growth ("Soul Harvesting & Viral Loops"), Finance & Cash Flow ("Lifeline Mana, Burn Rate & Debt Curses"), Operations & Team Morale ("Necromancer Squad Sanity & Productivity"), Negotiation & Crisis ("Quarterly Demon Boardroom Boss Fights").

EARS patterns used: **Ubiquitous** (The system shall), **Event-driven** (WHEN ... the system shall), **State-driven** (WHILE ... the system shall), **Unwanted behavior** (IF ... THEN the system shall), **Optional feature** (WHERE ... the system shall).

---

## Requirement 1: Class Selection (RPG Start Screen)

**User story:** As a player, I want to choose a company class with distinct strengths and curses, so that each run plays differently and teaches a different business model.

### Acceptance criteria
1. WHEN the app loads with no saved game, THE SYSTEM SHALL show the RPG start screen with three class cards: GhostSaaS, ZombieMart, BloodTech, and a "Quick Judge Demo (Boss Fight Ready)" button.
2. THE SYSTEM SHALL define GhostSaaS ("Arcane Software") with +80% gross margin and a high monthly churn curse.
3. THE SYSTEM SHALL define ZombieMart ("Merchant Guild") with 2x customer volume relative to the baseline and a thin 28% gross margin.
4. THE SYSTEM SHALL define BloodTech ("Forge & Hardware") with a high enterprise ticket price, heavy starting debt, and heavy R&D burn.
5. EACH class card SHALL display its key stats (gross margin, churn, starting cash, debt, customer volume, ticket size) with the real business term in a tooltip or subtitle.
6. WHEN the player selects a class and activates "Begin the Ritual", THE SYSTEM SHALL start month 1 of 12 with that class's starting state.
7. WHEN the player activates "Quick Judge Demo (Boss Fight Ready)", THE SYSTEM SHALL start a preset run (fixed seed, mid-strength class state) that places the player at month 3 with the first Boardroom Boss Battle ready, within one click and without any prompts.
8. THE SYSTEM SHALL be fully playable offline, with zero environment variables and no login.

## Requirement 2: Live War Room Telemetry and Combo HUD

**User story:** As a player, I want a live top-bar HUD showing my venture's vital signs, so that I can read the consequences of every decision at a glance.

### Acceptance criteria
1. THE SYSTEM SHALL render a top bar containing: ECG Lifeline, Treasury and Runway, Unit Economics Power Meter, Profitability Combo Streak, Business IQ rank with XP bar, and a sound toggle.
2. THE SYSTEM SHALL render the ECG Lifeline as an animated SVG waveform whose color is emerald `#10B981` when healthy, amber `#F59E0B` when cautionary, and crimson `#EF4444` when runway is below 3 months.
3. WHILE runway is below 3 months, THE SYSTEM SHALL show the ECG in crimson with a faster beat rate.
4. THE SYSTEM SHALL display Treasury in `$`, Debt, and Life Drain (net burn), each with its real term ("Cash", "Debt", "Net burn") and `tabular-nums` figures.
5. THE SYSTEM SHALL display runway as "Days Until Final Death" with the real term "Runway (months)". IF net burn is zero or negative, THEN THE SYSTEM SHALL show an infinity indicator ("Undying") instead of a number.
6. THE SYSTEM SHALL show the LTV:CAC ratio in a Power Meter gauge with three zones: below 1 (crimson), 1 to 3 (amber), 3 and above (emerald).
7. THE SYSTEM SHALL show the Profitability Combo Streak as consecutive profitable months, with multipliers x1.0 (0 to 1 months), x1.5 (2 to 3), x2.0 (4 to 5), x3.0 (6 or more).
8. WHEN a month ends with negative net cash flow, THE SYSTEM SHALL reset the streak to 0.
9. THE SYSTEM SHALL show Business IQ as a rank title, a total XP value, and an XP progress bar toward the next rank, plus per-pillar mini gauges for all 6 pillars.
10. WHEN XP crosses a rank threshold, THE SYSTEM SHALL play the level-up fanfare and show a rank-up banner.
11. WHEN the HUD values change, THE SYSTEM SHALL animate the change (count-up or flash) unless reduced motion is requested.

## Requirement 3: Tactical Command Deck (12 Monthly Turns)

**User story:** As a player, I want to set price, allocate capital, and cast one ritual each month, so that I make meaningful trade-offs with visible predicted effects.

### Acceptance criteria
1. THE SYSTEM SHALL provide a left-side Command Deck for each of 12 monthly turns, showing the current month and a "Resolve the Month" action.
2. THE SYSTEM SHALL provide a Pricing Alchemy slider in `$` with a bounded range derived from the class baseline price.
3. WHEN the player moves the price slider, THE SYSTEM SHALL update a live Price Elasticity preview showing predicted demand change (%), predicted customers, predicted Soul Income, and predicted gross profit, computed by the pure economics functions.
4. THE SYSTEM SHALL provide a 4-way Mana/Capital Distributor with four channels: Product R&D, Marketing, Team Wellness, Debt Banishment.
5. THE SYSTEM SHALL keep the four allocation percentages summing to exactly 100% and show the dollar amount per channel.
6. IF the player attempts to allocate more than available cash, THEN THE SYSTEM SHALL cap the Mana Pool at available cash and show a warning.
7. IF the Debt channel receives more than outstanding debt, THEN THE SYSTEM SHALL apply only the outstanding debt and return the remainder to cash.
8. THE SYSTEM SHALL offer exactly 3 Dark Ritual Action Cards per turn, drawn deterministically from a seeded pool, and let the player cast at most one.
9. EACH ritual card SHALL show its cost, its effect, and the pillar it trains, and SHALL be selectable by keyboard.
10. WHEN the player resolves the month, THE SYSTEM SHALL apply the decision, run the turn simulation, show a month report (Soul Income, Life Drain, deltas, any event), award XP, and advance the month.
11. THE SYSTEM SHALL prevent resolving a month while a modal event, boss battle, or end screen is active.

## Requirement 4: Market Lich, Grimoire Relics and Codex

**User story:** As a player, I want reactive market crises that reward me with collectible cards, so that I learn real economic rules and gain lasting power-ups.

### Acceptance criteria
1. THE SYSTEM SHALL include at least 24 Market Lich events in `src/data/`, covering all 6 pillars with at least 3 events per pillar.
2. EACH event SHALL define: id, pillar, in-world title, narrative text, trigger condition (state predicate or tag), effect deltas, and a linked Grimoire card.
3. THE SYSTEM SHALL select the event for each turn deterministically from the game seed, month, and current state.
4. WHEN an event resolves, THE SYSTEM SHALL award its Grimoire card, which explains the real economic rule behind the event in plain language and, where relevant, shows the formula.
5. WHEN a Grimoire card is awarded, THE SYSTEM SHALL play the coin combo sound and a card reveal animation.
6. THE SYSTEM SHALL unlock a passive Founder Relic when the player collects a defined set of Grimoire cards or meets an event milestone, and SHALL apply that relic's modifier to the economics engine for the rest of the run.
7. THE SYSTEM SHALL provide a "Codex of Mastery" drawer listing all Grimoire cards and relics, with collected items shown in full and uncollected items shown as locked silhouettes.
8. THE SYSTEM SHALL expose `POST /api/simulate-turn`, which validates its request body as `unknown`, runs the deterministic economics engine, and returns the turn result.
9. WHERE a server-side AI key is configured, THE SYSTEM SHALL optionally enrich only the narrative text of the event (never numbers) through the route.
10. IF the AI key is missing, the request fails, or it exceeds the timeout, THEN THE SYSTEM SHALL return or use deterministic local content from `src/data/` without error.
11. IF the `/api/simulate-turn` call fails or times out, THEN THE CLIENT SHALL compute the turn locally with the same pure engine so gameplay continues.
12. THE SYSTEM SHALL display the active content mode ("Offline Grimoire" or "Oracle Connected") in the UI.
13. THE SYSTEM SHALL read API keys only on the server from `process.env`, never expose them to the client, and document optional variables with empty values in `.env.example`.

## Requirement 5: Boardroom Boss Battles (Months 3, 6, 9, 12)

**User story:** As a player, I want quarterly boss fights that test both my numbers and my judgment, so that each quarter ends with a climactic payoff.

### Acceptance criteria
1. WHEN the player resolves month 3, 6, 9, or 12, THE SYSTEM SHALL start a Boardroom Boss Battle after the month report.
2. THE SYSTEM SHALL define four named business bosses, one per quarter, each with a title, taunt, pillar focus, and a set of metric thresholds (for example runway, LTV:CAC, gross margin, churn, morale, or Soul Income).
3. THE SYSTEM SHALL show a boss HP bar made of the boss's threshold checks, where each unmet threshold keeps its share of HP.
4. THE SYSTEM SHALL present one fast strategic dilemma question with 3 or 4 options and a visible countdown timer (default 15 seconds).
5. WHEN the player picks the best option, THE SYSTEM SHALL deal critical damage and play the critical hit sound; a partially correct option SHALL deal normal damage; a wrong option SHALL deal none.
6. WHEN the timer expires with no answer, THE SYSTEM SHALL treat the dilemma as wrong.
7. WHEN the boss HP reaches 0 (thresholds met and dilemma answered at least partially correct), THE SYSTEM SHALL show a victory screen, award a Legendary Relic and 500 XP (scaled by the combo multiplier), and play the level-up fanfare.
8. IF the boss is not defeated, THEN THE SYSTEM SHALL show a defeat screen with a consequence (cash or morale penalty, not game over) and play the defeat sound.
9. EVERY boss battle SHALL end with a short explanation of the economic lesson on the victory or defeat screen.
10. WHEN a boss battle starts, THE SYSTEM SHALL play the boss alarm and trigger a screen shake.
11. WHILE a boss battle is active, THE SYSTEM SHALL block other turn actions.

## Requirement 6: Post-Mortem Autopsy and Founder Trading Card

**User story:** As a player, I want an end-of-game analysis and a shareable collectible card, so that I understand why I won or lost and want to play again.

### Acceptance criteria
1. WHEN month 12 and its boss battle complete, OR WHEN cash falls below zero with no recovery option (Final Death), THE SYSTEM SHALL show the Post-Mortem Autopsy screen.
2. THE SYSTEM SHALL render an end-of-game chart (SVG) of Soul Income, cash, and Life Drain across all played months.
3. THE SYSTEM SHALL list the top turning points (largest swings in cash or net cash flow) with the decision or event that caused each and a one-line lesson.
4. THE SYSTEM SHALL show a 6-pillar Business IQ breakdown with per-pillar score, rank, and a tip for the weakest pillar.
5. THE SYSTEM SHALL assign one Founder Archetype from a defined set based on final state, pillar scores, and class, and render it as a collectible trading card (name, class, archetype, rarity, key stats, relics, Business IQ rank).
6. WHEN the player activates the replay button, THE SYSTEM SHALL start a new run from the start screen in one click and clear the previous save.
7. THE SYSTEM SHALL show the final result (survived with outcome tier, or Final Death) with a clear victory or defeat treatment.

## Requirement 7: Economics Engine Correctness

**User story:** As a player, I want the simulation to follow real economics, so that what I learn transfers to real businesses.

### Acceptance criteria
1. THE SYSTEM SHALL implement all formulas as pure, side-effect-free, unit-testable functions in `src/lib/economics/`.
2. THE SYSTEM SHALL compute LTV = ARPU x gross margin / churn, LTV:CAC, CAC payback, gross profit, net cash flow, and runway = cash / net burn.
3. THE SYSTEM SHALL model demand with constant-elasticity price response.
4. IF churn is zero or negative, THEN THE SYSTEM SHALL clamp it to a documented minimum to avoid division by zero.
5. IF CAC is zero, THEN THE SYSTEM SHALL return a defined sentinel instead of `NaN`.
6. THE SYSTEM SHALL produce identical results for identical seed and inputs (seeded PRNG, no `Math.random` and no `Date.now` inside the engine).
7. THE SYSTEM SHALL cover each formula with unit tests including edge cases (zero churn, zero burn, zero CAC, zero customers).

## Requirement 8: Audio, Juice and Feedback

**User story:** As a player, I want punchy sound and screen effects, so that the game feels exciting.

### Acceptance criteria
1. THE SYSTEM SHALL synthesize all sounds procedurally with the Web Audio API in `src/lib/audio/`, with no audio files and no audio libraries.
2. THE SYSTEM SHALL expose `playSfx(name: SfxName): void` and provide at least: heartbeat pulse, coin combo, boss alarm, level-up fanfare, plus hit, critical, defeat, and UI click.
3. THE SYSTEM SHALL create the `AudioContext` lazily on the first user gesture and reuse one instance.
4. THE SYSTEM SHALL apply a gain envelope to every sound and stop and disconnect nodes after playback.
5. THE SYSTEM SHALL provide a visible mute toggle (`Volume2` / `VolumeX`) persisted in `localStorage`.
6. IF Web Audio is unavailable or throws, THEN `playSfx` SHALL be a silent no-op.
7. WHEN a profitable month extends the combo streak, THE SYSTEM SHALL play a coin combo with pitch rising with the streak.
8. WHEN a major event fires (boss start, big loss, crit), THE SYSTEM SHALL apply a screen-shake animation.
9. WHILE `prefers-reduced-motion` is set, THE SYSTEM SHALL disable screen shake and replace large animations with fades.

## Requirement 9: Persistence and Mode

**User story:** As a player, I want my run to survive a page refresh, so that I do not lose progress.

### Acceptance criteria
1. THE SYSTEM SHALL save game state to `localStorage` after each resolved turn.
2. WHEN loading saved data, THE SYSTEM SHALL parse it as `unknown` and validate it with a type guard including a schema version.
3. IF saved data is missing, corrupt, or from an unknown version, THEN THE SYSTEM SHALL discard it and show the start screen.
4. WHEN a valid save exists, THE SYSTEM SHALL offer "Continue the Ritual" alongside a new game.
5. THE SYSTEM SHALL persist the Codex (collected cards and relics) across runs under a separate key.

## Requirement 10: Visual Theme and Accessibility

**User story:** As a player and judge, I want a cohesive dark-fantasy look that remains readable and accessible.

### Acceptance criteria
1. THE SYSTEM SHALL use the palette and surfaces from the project rules (near-black backgrounds, bone/parchment text, emerald/crimson/gold accents) and `lucide-react` as the only icon library.
2. THE SYSTEM SHALL load a serif or blackletter display font and a sans or mono body font through `next/font`.
3. THE SYSTEM SHALL render the whole game on one screen route (`src/app/page.tsx`) with phases (start, playing, boss, post-mortem) switching in place.
4. THE SYSTEM SHALL meet WCAG AA text contrast, show visible themed focus rings, and make every interactive element keyboard reachable.
5. THE SYSTEM SHALL expose HUD values to assistive technology through text labels or `aria-live` regions that announce month results and boss outcomes.
6. WHILE the viewport is narrower than the desktop layout width, THE SYSTEM SHALL stack panels vertically in a usable order.

## Requirement 11: Code Quality Gates

**User story:** As a maintainer, I want enforced quality gates so that the submission is judge-ready.

### Acceptance criteria
1. THE CODEBASE SHALL contain zero uses of `any`, `as any`, `@ts-ignore`, or `@ts-expect-error`.
2. THE SYSTEM SHALL model game phase and events as discriminated unions with exhaustive `switch` statements ending in a `never` check.
3. `npm run lint`, `npx tsc --noEmit`, and `npm run build` SHALL pass with zero errors.
4. THE CODEBASE SHALL include `.env.example` and a README section describing how to play with and without an API key.

## Requirement 12: Guided Campaign Mode

**User Story:** As a player with no business background, I want controls to unlock step by step, so I can learn from the ground up.

1. Guided Mode is ON by default for new games. A top bar toggle switches between "Guided Mode: ON" and "Full Sandbox". Quick Judge Demo starts in Full Sandbox.
2. Stage 1 (months 1-3) shows only the Pricing Slider and core vitals. The Mana Distributor and Dark Rituals are collapsed with the badge "Unlocks at Month 4 after mastering Pricing".
3. Stage 2 (months 4-6) unlocks Product R&D and Marketing with plain-English notes on Product Quality and CAC.
4. Stage 3 (months 7-12) unlocks Team Wellness, Debt Banishment and Dark Ritual cards.
5. An "Advisor Whisper" banner above the Command Deck gives one plain-English sentence for the current step, and the recommended control has a pulsing highlight that stops animating under prefers-reduced-motion.
6. HUD cards use Cash Left, Monthly Profit/Loss, Months Until Broke and Happy Customers as primary text, with the RPG term as a subtitle. The right panel shows only the pillars and stats relevant to the stage.
7. Saves without the `guided` field load with Guided Mode ON. Economics formulas are unchanged.

## Requirement 13: Explainer, Knowledge Checks and Skip to Boss

**User Story:** As a player or judge, I want to see why my numbers moved, test what I learned, and reach a boss fight fast.

1. Every month report shows a "Why did that happen?" cause chain in plain English (price change, customers gained and lost, gross profit per customer, spending change, net cash flow). It works in Guided Mode and Full Sandbox and handles unchanged price and zero customers.
2. In Guided Mode only, the month 3 and month 6 reports are followed by two optional Knowledge Checks each, with 3 or 4 options, an explanation, and a Skip button. They are keyboard operable (arrow keys and Enter) and never block boss fights or the end screen.
3. A correct answer awards XP to the question's Business IQ pillar once. Answered and skipped checks are saved. Saves without the `quiz` field load with an empty list.
4. A "Skip to Boss" button appears in the top bar while planning a month that ends in a Boardroom Boss Battle. It resolves that month with the balanced default plan and opens the boss intro. Quick Judge Demo plus Skip to Boss reaches the month 3 boss in 2 clicks.
5. Economics formulas are unchanged.

## Requirement 14: Wow Visuals and Audio

**User Story:** As a judge, I want key moments to feel dramatic without hurting readability or accessibility.

1. An ambient ember canvas runs behind calm screens. A soul-burst effect plays on ritual casts, a shard burst on relic loot, and a resurrection effect with a rising chord (`resurrect` SFX) on boss victory or recovery.
2. The HUD shows a heartbeat lifeline whose pace reflects runway.
3. At most one full-screen canvas effect runs at a time, particle counts are bounded, and loops stop on unmount.
4. WHEN the user prefers reduced motion, no canvas loop starts and CSS animations are removed or static. Canvas content is `aria-hidden`.
5. All sound is procedural Web Audio and respects the mute toggle. Economics formulas are unchanged.

## Requirement 15: Next-Move Coach, Share Card and Simpler Start

**User Story:** As a new player, I want one clear suggestion, an easy start and a card I can share.

1. A coach chip above the Command Deck gives one plain-English next move derived from current vitals (`coach.ts`, pure and deterministic).
2. The start screen leads with one primary action and keeps secondary options collapsed.
3. A `?` shortcuts overlay lists keyboard controls, traps focus, closes on Escape and returns focus.
4. The Post-Mortem shows lessons learned from the run, and a button saves the Founder Card as an image generated on a canvas (`cardImage.ts`), with no network use.

## Requirement 16: Kiro Tooling for Judges

**User Story:** As a maintainer, I want the Kiro workflow reproducible and the economics checkable by the agent.

1. A dependency-free stdio MCP server in `tools/necromancer-mcp/server.mjs` answers `initialize`, `tools/list` and `tools/call` for `ltv`, `cac_ratio`, `runway` and `price_elasticity`, and is registered in `.kiro/settings/mcp.json`.
2. Its results SHALL match `src/lib/economics`, verified by a test that runs in `npm test`. Invalid input returns a tool error, never a crash.
3. A second hook (`a11y-motion-guard`) checks reduced-motion, effect budget and audio rules on UI saves.
4. A steering doc `ui-wow-and-a11y.md` documents the effect budget and the reduced-motion rule for `src/components/**`.
5. The README "How We Used Kiro" section documents specs, steering, hooks, MCP, vibe coding and hackathon category mapping.

## Requirement 17: Reactive Character Portraits

**User Story:** As a player and as a judge, I want the characters to react to my decisions so every turn feels like a face-to-face duel.

1. `CharacterPortrait` draws the Founder Necromancer, the Market Lich and four boss demons as inline SVG with no image files. Each shows six expressions: `calm`, `scheming`, `triumphant`, `panicked`, `menacing`, `defeated`.
2. WHEN the player has positive cash flow, or LTV:CAC of 3 or more or a combo while cash flow is not negative, THE Founder SHALL look triumphant. WHEN monthly net cash flow is negative, THE Founder SHALL NOT look triumphant and SHALL look calm instead (unless panicked, scheming or defeated applies). WHILE the player drags the Pricing, Mana or Ritual controls, THE Founder SHALL look scheming. WHEN runway is under 3 months or Team Sanity under 35%, THE Founder SHALL look panicked. WHEN the run ends in Final Death, THE Founder SHALL look defeated. Priority: defeated, panicked, scheming, triumphant, calm.
3. THE Market Lich SHALL look menacing for crises and hostile effects, scheming for neutral or trade-off events, and panicked when the player outsmarts the market with a profitable growth surge.
4. THE boss SHALL roar (menacing) in the intro, crack (panicked) during the dilemma when every threshold is met, shatter (defeated) on victory and gloat (triumphant) when the player fails.
5. Each portrait has an ARIA label naming the character and expression, and a visible text caption. Idle breathing and flicker animation follow `prefers-reduced-motion` live, and expression changes become instant under reduced motion.
6. The Founder Card shows the Founder in the DOM and on the saved PNG, drawn with canvas paths.
7. Boss names follow the metric they test (Liquidity Reaper, CAC Leviathan, Churn Banshee, Valuation Overlord). Boss dilemmas are phrased as thought experiments so they never contradict live HUD numbers.
8. WHEN net cash flow is negative, THE Coach SHALL NOT say the economics are healthy. The Codex button obeys the same gate as the C shortcut. Economics formulas are unchanged.

### Requirement 18: Director Panel (boss jumps and Founder moods)
1. IN Full Sandbox and demo runs, THE Director panel (TopBar button or D key) SHALL offer Summon a Boss (months 3, 6, 9, 12 plus Next Boss +3 months) and Founder Moods (Thriving, Steady, Scheming, Cash Crunch, Bankrupt). It is hidden in the Guided campaign.
2. Mood buttons rewrite real venture state so the Founder face and HUD numbers agree. Scheming is a short UI-only pulse.
3. The panel is a labelled dialog, closes on Esc, keeps emerald focus rings and adds no motion.
4. Founder, Lich and boss portraits are larger and shrink on narrow screens without horizontal overflow.
