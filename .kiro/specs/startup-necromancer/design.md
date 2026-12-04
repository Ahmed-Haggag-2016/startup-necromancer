# Design: Startup Necromancer

Implements `requirements.md` under the rules in `.kiro/steering/necromancer-rules.md`.

## 1. Architecture

Next.js 15 App Router, React 19, strict TypeScript, Tailwind v4, `lucide-react`. One page, one client-side game store, a pure engine, and an optional server route.

```
src/
  app/
    layout.tsx            next/font (display serif/blackletter + mono), theme body classes
    page.tsx              Server Component shell that renders <GameRoot/> (client)
    globals.css           palette tokens, shake/pulse keyframes, reduced-motion rules
    api/simulate-turn/route.ts   POST handler (server only, reads process.env)
  components/
    GameRoot.tsx          "use client"; owns reducer, persistence, phase switch
    start/StartScreen.tsx, ClassCard.tsx
    hud/TopBar.tsx, EcgLifeline.tsx, TreasuryPanel.tsx, PowerMeter.tsx,
        ComboStreak.tsx, IqBar.tsx, SoundToggle.tsx, ModeBadge.tsx
    deck/CommandDeck.tsx, PricingSlider.tsx, ManaDistributor.tsx, RitualCards.tsx
    stage/MonthReport.tsx, EventModal.tsx, GrimoireCardView.tsx
    boss/BossBattle.tsx, BossHpBar.tsx, DilemmaTimer.tsx, BossResult.tsx
    codex/CodexDrawer.tsx
    end/PostMortem.tsx, RunChart.tsx, FounderCard.tsx
    ui/Tablet.tsx, Tooltip.tsx, ShakeLayer.tsx
  lib/
    economics/            pure formulas (section 3), index.ts barrel
    game/                 types.ts, reducer.ts, simulateTurn.ts, rng.ts, combo.ts,
                          xp.ts, bosses.ts (logic), relics.ts, archetype.ts, persistence.ts
    audio/                engine.ts, sfx.ts (recipes), index.ts (playSfx, mute API)
    ai/enrich.ts          server-only optional narrative enrichment
  data/
    classes.ts, events.ts (24+), grimoire.ts, relics.ts, rituals.ts,
    bosses.ts, dilemmas.ts, archetypes.ts, ranks.ts
.env.example
```

### Data flow

```
UI event -> dispatch(Action) -> reducer(GameState, Action) -> GameState
Resolve Month:
  client builds TurnRequest -> tries POST /api/simulate-turn (3 s timeout)
     ok    -> TurnResponse { mode, result, narrative? }
     fail  -> simulateTurn(state, decision)  (same pure function, mode = "offline")
  dispatch({ kind: "TURN_RESOLVED", result, mode })
  reducer: apply result, update combo/XP/cards/relics, choose next phase
  effect: persist to localStorage; play sfx; trigger shake
```

`simulateTurn` is the single source of truth. The route calls it server-side, validates input, and only the narrative string may come from AI. The client calls the same function on failure, so results are identical either way.

### Phase state machine

```ts
type GamePhase =
  | { readonly kind: "start" }
  | { readonly kind: "planning" }                                  // command deck active
  | { readonly kind: "report"; readonly turn: TurnResult }         // month report
  | { readonly kind: "event"; readonly eventId: EventId }          // Market Lich modal
  | { readonly kind: "boss"; readonly bossId: BossId; readonly step: BossStep }
  | { readonly kind: "postMortem"; readonly outcome: RunOutcome };
```

Transitions: `start -> planning -> report -> (event?) -> (boss on months 3/6/9/12) -> planning | postMortem`. `postMortem -> start` on replay. Reducer and renderers use exhaustive `switch` with `assertNever(x: never): never`.

## 2. TypeScript Interfaces

All defined in `src/lib/game/types.ts` unless noted. No `any`; boundaries use `unknown` plus guards.

```ts
export type ClassId = "ghostSaas" | "zombieMart" | "bloodTech";
export type Pillar = "strategy" | "pricing" | "marketing" | "finance" | "operations" | "negotiation";
export type BossId = "auditorOfAshes" | "venomVc" | "hydraOfRivals" | "reaperOfRegulators"; // names final in data
export type EventId = string & { readonly __brand: "EventId" };   // ids validated against data tables
export type CardId = string & { readonly __brand: "CardId" };
export type RelicId = string & { readonly __brand: "RelicId" };
export type RitualId = string & { readonly __brand: "RitualId" };

export interface CompanyClass {
  readonly id: ClassId;
  readonly title: string;            // "GhostSaaS"
  readonly subtitle: string;         // "Arcane Software"
  readonly blurb: string;
  readonly start: VentureStart;
  readonly curses: readonly string[];
}

export interface VentureStart {
  readonly cash: number;
  readonly debt: number;
  readonly customers: number;
  readonly price: number;              // monthly ARPU baseline
  readonly grossMargin: number;        // 0..1
  readonly baseChurn: number;          // monthly, 0..1
  readonly cac: number;                // blended $ per new customer
  readonly fixedCosts: number;         // payroll + overhead per month
  readonly rdBurn: number;             // mandatory monthly R&D
  readonly interestRate: number;       // monthly on debt
  readonly elasticity: number;         // price elasticity of demand, positive number (e.g. 1.4)
  readonly morale: number;             // 0..100
  readonly productQuality: number;     // 0..100
  readonly volumeMultiplier: number;   // ZombieMart = 2
}

export interface Venture extends VentureStart {
  readonly mrr: number;                // Soul Income
  readonly refPrice: number;           // price at which demand = baseline
  readonly refCustomers: number;
}

export interface Allocation {          // percentages, integers summing to 100
  readonly rd: number;
  readonly marketing: number;
  readonly wellness: number;
  readonly debt: number;
}

export interface TurnDecision {
  readonly price: number;
  readonly allocation: Allocation;
  readonly ritualId: RitualId | null;
}

export interface TurnRequest {
  readonly seed: number;
  readonly month: number;              // 1..12
  readonly venture: Venture;
  readonly decision: TurnDecision;
  readonly relics: readonly RelicId[];
  readonly collectedCards: readonly CardId[];
  readonly streak: number;
}

export interface TurnMetrics {
  readonly revenue: number;
  readonly cogs: number;
  readonly grossProfit: number;
  readonly opex: number;
  readonly interest: number;
  readonly netCashFlow: number;
  readonly lifeDrain: number;          // max(0, -netCashFlow)
  readonly runwayMonths: number;       // Infinity encoded as null in JSON, see RunwayValue
  readonly ltv: number;
  readonly cac: number;
  readonly ltvToCac: number;
}

export type RunwayValue = { readonly kind: "finite"; readonly months: number } | { readonly kind: "undying" };

export interface TurnResult {
  readonly month: number;
  readonly venture: Venture;           // state after the turn
  readonly metrics: TurnMetrics;
  readonly profitable: boolean;
  readonly event: MarketEvent | null;
  readonly awardedCard: CardId | null;
  readonly unlockedRelic: RelicId | null;
  readonly xpGain: Readonly<Record<Pillar, number>>;
  readonly narrative: string;
}

export interface TurnResponse {
  readonly mode: ContentMode;
  readonly result: TurnResult;
}
export type ContentMode = "offline" | "oracle";   // UI: "Offline Grimoire" | "Oracle Connected"

export interface MarketEvent {
  readonly id: EventId;
  readonly pillar: Pillar;
  readonly title: string;
  readonly narrative: string;
  readonly trigger: EventTrigger;
  readonly effects: readonly EventEffect[];
  readonly cardId: CardId;
}

export type EventTrigger =
  | { readonly kind: "always" }
  | { readonly kind: "monthRange"; readonly from: number; readonly to: number }
  | { readonly kind: "metricBelow"; readonly metric: TriggerMetric; readonly value: number }
  | { readonly kind: "metricAbove"; readonly metric: TriggerMetric; readonly value: number };
export type TriggerMetric = "runway" | "ltvToCac" | "churn" | "morale" | "cash" | "debt" | "grossMargin";

export type EventEffect =
  | { readonly kind: "cashDelta"; readonly amount: number }
  | { readonly kind: "demandMultiplier"; readonly factor: number; readonly months: number }
  | { readonly kind: "churnDelta"; readonly amount: number }
  | { readonly kind: "cacMultiplier"; readonly factor: number }
  | { readonly kind: "moraleDelta"; readonly amount: number }
  | { readonly kind: "marginDelta"; readonly amount: number }
  | { readonly kind: "interestDelta"; readonly amount: number };

export interface GrimoireCard {
  readonly id: CardId;
  readonly pillar: Pillar;
  readonly title: string;              // "The Elasticity Rune"
  readonly rule: string;               // plain-language economic rule
  readonly formula: string | null;     // e.g. "LTV = ARPU x GM / churn"
  readonly example: string;
}

export interface Relic {
  readonly id: RelicId;
  readonly name: string;
  readonly rarity: "common" | "rare" | "legendary";
  readonly description: string;
  readonly modifier: RelicModifier;
  readonly unlock: RelicUnlock;
}
export type RelicModifier =
  | { readonly kind: "churnMultiplier"; readonly factor: number }
  | { readonly kind: "cacMultiplier"; readonly factor: number }
  | { readonly kind: "marginBonus"; readonly amount: number }
  | { readonly kind: "interestMultiplier"; readonly factor: number }
  | { readonly kind: "moraleFloor"; readonly value: number }
  | { readonly kind: "xpMultiplier"; readonly factor: number };
export type RelicUnlock =
  | { readonly kind: "cardSet"; readonly cards: readonly CardId[] }
  | { readonly kind: "pillarCards"; readonly pillar: Pillar; readonly count: number }
  | { readonly kind: "bossVictory"; readonly bossId: BossId };

export interface Ritual {
  readonly id: RitualId;
  readonly name: string;
  readonly pillar: Pillar;
  readonly cost: number;
  readonly description: string;
  readonly effects: readonly EventEffect[];
}

export interface Boss {
  readonly id: BossId;
  readonly month: 3 | 6 | 9 | 12;
  readonly name: string;
  readonly title: string;
  readonly taunt: string;
  readonly pillar: Pillar;
  readonly thresholds: readonly BossThreshold[];
  readonly dilemmaId: string;
  readonly lesson: string;
  readonly legendaryRelic: RelicId;
}
export interface BossThreshold {
  readonly metric: TriggerMetric | "mrr";
  readonly op: "gte" | "lte";
  readonly value: number;
  readonly label: string;             // "Runway of at least 6 months"
}
export interface Dilemma {
  readonly id: string;
  readonly question: string;
  readonly options: readonly DilemmaOption[];   // 3 or 4
  readonly seconds: number;                     // default 15
}
export interface DilemmaOption {
  readonly text: string;
  readonly quality: "best" | "partial" | "wrong";
  readonly explanation: string;
}
export type BossStep =
  | { readonly kind: "intro" }
  | { readonly kind: "dilemma"; readonly remainingMs: number }
  | { readonly kind: "result"; readonly outcome: BossOutcome };
export interface BossOutcome {
  readonly victory: boolean;
  readonly thresholdsMet: readonly boolean[];
  readonly answer: "best" | "partial" | "wrong" | "timeout";
  readonly xp: number;
  readonly relic: RelicId | null;
}

export interface GameState {
  readonly version: 1;
  readonly seed: number;
  readonly classId: ClassId;
  readonly month: number;              // 1..12 (current)
  readonly venture: Venture;
  readonly streak: number;
  readonly xp: Readonly<Record<Pillar, number>>;
  readonly cards: readonly CardId[];
  readonly relics: readonly RelicId[];
  readonly history: readonly TurnResult[];
  readonly phase: GamePhase;
  readonly mode: ContentMode;
  readonly isDemo: boolean;
}

export type RunOutcome =
  | { readonly kind: "survived"; readonly tier: "bronze" | "silver" | "gold" }
  | { readonly kind: "finalDeath"; readonly month: number };

export type Action =
  | { readonly kind: "START_GAME"; readonly classId: ClassId; readonly seed: number }
  | { readonly kind: "START_DEMO" }
  | { readonly kind: "CONTINUE"; readonly state: GameState }
  | { readonly kind: "TURN_RESOLVED"; readonly response: TurnResponse; readonly decision: TurnDecision }
  | { readonly kind: "DISMISS_REPORT" }
  | { readonly kind: "DISMISS_EVENT" }
  | { readonly kind: "BOSS_BEGIN_DILEMMA" }
  | { readonly kind: "BOSS_ANSWER"; readonly optionIndex: number | null }  // null = timeout
  | { readonly kind: "BOSS_CONTINUE" }
  | { readonly kind: "REPLAY" };
```

Persistence helpers in `lib/game/persistence.ts`:

```ts
export function parseSave(raw: unknown): GameState | null;       // type guards, version check
export function loadSave(): GameState | null;                    // JSON.parse -> unknown -> parseSave
export function writeSave(state: GameState): void;               // key "necromancer.save.v1"
export function loadCodex(): CodexState;                         // key "necromancer.codex.v1"
```

Audio types in `lib/audio/`:

```ts
export type SfxName = "heartbeat" | "coin" | "coinCombo" | "bossAlarm" | "levelUp"
                    | "hit" | "critical" | "defeat" | "uiClick" | "summon";
export function playSfx(name: SfxName, opts?: { readonly intensity?: number }): void;
export function isMuted(): boolean;
export function setMuted(value: boolean): void;
```

## 3. Economics Formulas (`src/lib/economics/`)

All functions are pure, take plain numbers, and return numbers or discriminated unions. Files: `unitEconomics.ts`, `demand.ts`, `cashflow.ts`, `constants.ts`, `index.ts`.

| Quantity | Formula | Notes |
|---|---|---|
| Soul Income (MRR) | `customers x price` | ARPU = price |
| Gross profit | `revenue x grossMargin` | COGS = `revenue x (1 - grossMargin)` |
| LTV | `ARPU x grossMargin / churn` | churn clamped to `MIN_CHURN = 0.005` |
| LTV:CAC | `LTV / CAC` | `CAC <= 0` returns the finite sentinel `NO_CAC_RATIO = 999` (JSON safe), shown by `formatRatio` as "No CAC" |
| CAC payback (months) | `CAC / (ARPU x grossMargin)` | `ARPU x GM <= 0` returns `Infinity` |
| Demand at price p | `customers = refCustomers x (p / refPrice)^(-elasticity)` | constant elasticity; `p` clamped to `[0.4, 2.5] x refPrice` |
| % demand change | `(p / refPrice)^(-e) - 1` | for the live preview |
| Interest | `debt x interestRate` | monthly |
| Net cash flow | `grossProfit - opex - interest` | opex = fixed + R&D + marketing + wellness spend |
| Life Drain (net burn) | `max(0, -netCashFlow)` | |
| Runway | `cash / lifeDrain` | `lifeDrain = 0` returns `{ kind: "undying" }` |
| New customers | `marketingSpend / effectiveCac x viralFactor` | `viralFactor = 1 + k`, `k` in `[0, 0.4]` from product quality |
| Churned customers | `customers x effectiveChurn` | rounded with deterministic rounding |
| Effective churn | `clamp(baseChurn - 0.0003 x (quality - 50) + 0.0004 x (50 - morale) + priceStress, MIN_CHURN, 0.35)` | `priceStress = max(0, p/refPrice - 1) x 0.02` |
| Effective CAC | `cac x (1 + 0.15 x max(0, spendIntensity - 1))` | diminishing returns on heavy spend |
| Productivity | `0.6 + 0.4 x morale / 100` | scales R&D effect |
| R&D effect | `qualityGain = (rdSpend / rdScale) x productivity`, clamp 0..100 | |
| Wellness effect | `moraleGain = wellnessSpend / wellnessScale`, clamp 0..100; natural decay -2 per month | |

Turn order inside `simulateTurn`:
1. Apply relic modifiers and ritual effects to a working copy.
2. Compute Mana Pool = `min(cash, class.manaCap)`; split by allocation; debt channel reduces debt (excess returns to cash).
3. Compute demand at the chosen price, add acquired customers, subtract churned customers.
4. Compute revenue, COGS, opex, interest, net cash flow, runway, LTV, CAC, LTV:CAC.
5. Update cash, quality, morale; apply event effects (event chosen with seeded PRNG).
6. Compute XP gains per pillar, streak update, card and relic awards.

**Class presets** (`src/data/classes.ts`, tuned in playtest):

| | GhostSaaS | ZombieMart | BloodTech |
|---|---|---|---|
| Price (ARPU) | $60 | $18 | $900 |
| Gross margin | 0.80 (the "+80% Gross Margin" bonus) | 0.28 | 0.55 |
| Monthly churn | 0.09 (curse) | 0.04 | 0.02 |
| Customers | 220 | 2x baseline (900) | 14 |
| Cash / Debt | $90k / $0 | $60k / $15k | $180k / $220k |
| Fixed + R&D | $26k + $6k | $24k + $2k | $42k + $38k |
| Elasticity | 1.2 | 2.0 | 0.7 |

`rng.ts` provides `mulberry32(seed): () => number` and helper `pick`, `shuffleSeeded`. No `Math.random` or `Date.now` in `src/lib/economics` or `src/lib/game/simulateTurn.ts`. Seed is created once at game start (outside the engine) and stored in state.

**Combo:** `comboMultiplier(streak) = streak >= 6 ? 3.0 : streak >= 4 ? 2.0 : streak >= 2 ? 1.5 : 1.0`. XP gain per pillar = base XP x multiplier x relic xp factor.

**XP and ranks** (`src/data/ranks.ts`): total XP thresholds, e.g. Apprentice Grave-Digger 0, Bone Accountant 300, Ledger Wraith 800, Soul Banker 1600, Lich CFO 2800, Archlich of Industry 4500. Each pillar has its own gauge (0..1000).

**Final tier:** gold if cash > 2x starting cash and LTV:CAC >= 3 and all four bosses defeated; silver if at least 2 bosses defeated and cash > 0; bronze otherwise when alive. Final Death when cash < 0 after the turn and no ritual/debt option can fix it.

## 4. Web Audio Synthesizer (`src/lib/audio/`)

`engine.ts`
- Module holds `let ctx: AudioContext | null = null`, `master: GainNode | null`. Nothing touches `window` at import time.
- `getContext()`: returns `null` on server or if `AudioContext` missing; lazily constructs one (also `webkitAudioContext` through a typed `Window` augmentation, no `any`), creates `master` gain at 0.5 plus a `DynamicsCompressorNode`; calls `ctx.resume()` if suspended. Invoked only inside `playSfx` after user gesture.
- `unlockAudio()` attached to first `pointerdown`/`keydown` by `GameRoot` effect.
- Mute state: `localStorage["necromancer.muted"]`, read inside `isMuted()` guarded by `try/catch`.
- Helpers: `tone({type, freq, freqEnd?, start, dur, gain, attack, release, filter?})`, `noise({dur, gain, filterType, freq, q})`. Every voice: `GainNode` with `setValueAtTime(0)`, `linearRampToValueAtTime(peak, t+attack)`, `exponentialRampToValueAtTime(0.0001, t+dur)`; `osc.stop(t+dur+0.05)`; `osc.onended` disconnects all nodes.
- Noise buffer is generated once per context (`createBuffer`, filled with `rng` independent of the game engine) and reused as `AudioBufferSourceNode` sources.

`sfx.ts` recipes (`Record<SfxName, (ctx, out, t0, opts) => void>`, exhaustively keyed):

| SfxName | Recipe |
|---|---|
| `heartbeat` | Two sine thumps at 55 Hz sliding to 40 Hz, 90 ms each, 140 ms apart; lowpass 180 Hz. Rate driven by the ECG (called from the ECG beat callback only while runway is critical, throttled). |
| `coin` | Square 1318 Hz then 1976 Hz, 60 ms each, highpass 600 Hz. |
| `coinCombo` | 3 to 6 `coin` notes ascending on a major pentatonic scale; note count and base pitch scale with `intensity` (streak). |
| `bossAlarm` | Sawtooth 220 Hz to 330 Hz siren, 3 sweeps, bandpass 800 Hz plus low sub sine 55 Hz. |
| `levelUp` | Triangle arpeggio C4-E4-G4-C5-E5-G5 (60 ms steps) over a held square chord, with shimmer noise burst. |
| `hit` | Noise burst 80 ms through bandpass 1200 Hz plus sine thump 120 Hz down to 60 Hz. |
| `critical` | `hit` plus sawtooth 880 Hz zap and a bright noise tail 220 ms. |
| `defeat` | Descending saw 330 Hz to 82 Hz over 900 ms with lowpass sweep 1200 to 150 Hz. |
| `uiClick` | Triangle 520 Hz, 30 ms, soft attack. |
| `summon` | Rising sine+saw 110 Hz to 440 Hz over 500 ms with reverb-like noise swell. |

`index.ts` exports `playSfx`, `isMuted`, `setMuted`, `unlockAudio`. `playSfx` wraps everything in `try/catch` and returns silently on any failure or when muted. `SoundToggle.tsx` calls `setMuted` and plays `uiClick` when unmuting.

## 5. UI Layout

Single route `src/app/page.tsx` renders `<GameRoot/>`. Layout at desktop width (>= 1024 px):

```
+--------------------------------------------------------------------------------+
| TOP BAR: [ECG Lifeline] [Treasury $ | Debt | Life Drain | Days Until Final Death]|
|          [LTV:CAC Power Meter] [Combo x1.5] [Business IQ rank + XP bar] [Vol][Codex][Mode] |
+---------------------+----------------------------------------------------------+
| COMMAND DECK (left) |  CENTER STAGE                                            |
|  Month 4 / 12       |   planning: venture summary, 6 pillar gauges, history    |
|  Pricing Alchemy    |   report: month report with deltas                       |
|   slider + preview  |   event: Market Lich modal + Grimoire card reveal        |
|  Mana Distributor   |   boss: BossBattle (HP bar, taunt, dilemma + timer)      |
|   (4 channels)      |   postMortem: Autopsy chart + Founder Card               |
|  3 Dark Rituals     |                                                          |
|  [Resolve Month]    |                                                          |
+---------------------+----------------------------------------------------------+
| Footer: Codex of Mastery drawer trigger, relic shelf, glossary hint              |
+--------------------------------------------------------------------------------+
```

- Below 1024 px: top bar wraps to two rows, deck stacks above stage, drawer becomes full-screen.
- Start screen replaces the grid: title, three class cards, "Quick Judge Demo (Boss Fight Ready)" button (gold, prominent), "Continue the Ritual" when a save exists, mode badge.
- `ShakeLayer` wraps the grid and applies a `shake` CSS class for 400 ms on triggers; disabled under `prefers-reduced-motion` via media query.
- ECG: SVG `<path>` with a scrolling QRS pattern; `stroke` color from state (emerald, amber, crimson); `animation-duration` from beat rate; pure CSS animation, paused under reduced motion (static line).
- Power Meter: SVG semicircle gauge, needle angle = `clamp(log2(ltvToCac + 1) / 4, 0, 1) x 180deg`; zone arcs at 1 and 3.
- Boss HP bar: segmented, one segment per threshold plus one for the dilemma; crit hit flashes.
- Founder Card: 5:7 aspect parchment card with rarity border (common bone, rare emerald, legendary gold glow), archetype name, class, stats, relic icons.
- Fonts via `next/font/google`: display "UnifrakturCook" or "Cinzel Decorative" (heading), "JetBrains Mono" (numbers/body). Fallback system serif/mono, so offline builds do not fail on font fetch errors.
- Focus: `focus-visible:ring-2 ring-emerald-400` with glow. All cards and sliders are native `button`/`input[type=range]` elements. `aria-live="polite"` region announces month results and boss outcomes.

## 6. API Route: `POST /api/simulate-turn`

- Body parsed as `unknown`; `isTurnRequest(x: unknown): x is TurnRequest` validates shape, ranges (price within bounds, allocation integers summing to 100, month 1..12), and that all ids exist in data tables. Invalid input returns `400 { error }`.
- Calls `simulateTurn(request)`. If `process.env.AI_API_KEY` is set, `enrichNarrative(result, signal)` is awaited with a 2.5 s `AbortController`; success sets `mode: "oracle"` and replaces only `narrative`. Any error or timeout returns the deterministic result with `mode: "offline"`.
- Env vars (`.env.example`, all empty): `AI_API_KEY=`, `AI_BASE_URL=`, `AI_MODEL=`. Provider call uses `fetch`; no new runtime dependency.
- Client: `fetch` with 3 s timeout; response parsed as `unknown` and validated by `isTurnResponse`; on any failure uses local `simulateTurn` with `mode: "offline"`.

## 7. Content Plan (`src/data/`)

- **Events (>= 24, 4 per pillar):** e.g. Strategy: "Rival Necromancer Poaches Your Crypt" (moat), "Copycat Wraith Clones Your Product", "Guild Treaty Opens a New Territory", "Switching-Cost Sigil"; Pricing: "Whale Demands a Discount" (elasticity), "Inflation Plague" (margin), "Freemium Ghosts Flood In", "Price Anchor Mirage"; Marketing: "Viral Banshee Loop" (k-factor), "Ad Auction Inflation" (CAC), "Referral Séance", "Channel Saturation Fog"; Finance: "Late-Paying Client Curse" (cash conversion), "Interest Rate Hex" (debt), "Surprise Tax Wraith", "Investor Bridge Offer"; Operations: "Key Hire Quits at Midnight" (bus factor), "Burnout Plague" (morale/productivity), "Supply Chain Sinkhole" (COGS), "Hackathon of the Dead" (productivity); Negotiation/Crisis: "Vendor Contract Standoff" (BATNA), "PR Haunting" (crisis comms), "Lawsuit Spectre", "Acquirer Whispers".
- **Grimoire cards:** one per event (24+), each with rule, optional formula, example.
- **Relics:** at least 8 common/rare (cardSet / pillarCards unlocks) plus 4 legendary (one per boss).
- **Rituals:** pool of at least 12 (2 per pillar); 3 chosen per turn through seeded shuffle, avoiding repeats of the previous turn.
- **Bosses and dilemmas:** 4 bosses with thresholds scaling by quarter, e.g. Month 3 "The Liquidity Reaper" (runway >= 3, morale), Month 6 "The CAC Leviathan" (LTV:CAC >= 2, churn <= 8%), Month 9 "The Churn Banshee" (churn <= 7%, Soul Income >= $10,000), Month 12 "The Valuation Overlord" (runway, LTV:CAC and morale). BossId values (`auditorOfAshes`, `venomVc`, `hydraOfRivals`, `reaperOfRegulators`) are stable so saves keep loading. Each has one dilemma with 3 or 4 options graded best/partial/wrong with explanations.
- **Archetypes:** at least 8, chosen by priority rules (e.g. "The Lich Accountant" high finance, "The Growth Banshee" high marketing, "The Phoenix" survived after runway < 2, "The Cautionary Ghost" final death).
- **Demo preset:** fixed seed, class GhostSaaS state advanced to month 3 start with preset history so the month-3 boss is ready after one resolve; the one-click button starts it and immediately opens the planning phase with "Resolve the Month" triggering the boss.

## 8. Testing Strategy

- Economics and game logic are pure. Add Vitest as a **devDependency** (`vitest`) and an `npm test` script; tests in `src/lib/**/*.test.ts`. This is the one dependency addition, flagged for approval.
- Cover: LTV, LTV:CAC, payback, runway (zero burn), elasticity monotonicity, churn clamp, allocation sum guard, seeded determinism (same seed gives same result), event selection coverage (24+ events, all pillars), combo multiplier table, persistence guard rejecting malformed data, `isTurnRequest` rejection cases.
- Manual checks: play each class to a boss; mute and reload; kill the network and confirm offline mode badge; enable reduced motion.

## 9. Risks and Decisions

- **No audio files:** all recipes are code; tuning is by ear, so keep master gain at 0.5 and compress.
- **Determinism vs AI:** AI only changes text, so judge-visible numbers never depend on API availability.
- **Fonts:** `next/font/google` needs network at build; fall back to system fonts if fetch fails in CI.
- **Balance:** class presets are first-pass; the demo preset and a smoke simulation test (each class survives 12 months with a sensible strategy) guard against unwinnable setups.

## 10. Guided Campaign Mode

- `GameState.guided: boolean` and action `SET_GUIDED`. New games and START_GAME set `guided: true`; `createDemoState` sets `false`. `parseSave` treats a missing `guided` as `true` and rejects non-booleans.
- `src/lib/game/guide.ts` is pure: `stageForMonth` (1-3, 4-6, 7-12), `effectiveStage` (sandbox is always stage 3), `isChannelUnlocked`, `ritualsUnlocked`, lock badge texts and `advisorGuide`, which returns the whisper text and the control to highlight.
- UI: `AdvisorWhisper` and `LockedPanel` in `components/deck/`; `CommandDeck` tracks which controls were touched; `.guide-pulse` in `globals.css` with a static ring under reduced motion. `Vitals` gains `netCashFlow` (additive, formulas untouched).

## 11. Explainer, Knowledge Checks and Skip to Boss

- `src/lib/game/explain.ts`: pure `explainTurn(before, prevMetrics, turn)` returns the cause chain strings from values the engine already produced. `MonthReport` renders them under "Why did that happen?"; `GameRoot` supplies `before` and `prevMetrics` from `history`.
- `src/data/quiz.ts`: typed `QUIZ` (two questions for month 3, two for month 6) with `getQuiz` and `quizForMonth`. `GameState.quiz` holds `QuizRecord` entries (`choice` is null when skipped). Actions `QUIZ_ANSWER` (awards `addXp` to the question pillar once) and `QUIZ_SKIP`. `parseSave` validates quiz records against the data and defaults a missing field to `[]`.
- `KnowledgeCheck.tsx` renders under the report in Guided Mode only. It is a radio group with roving tabindex, heading focus on each question, and no animation. It does not add a game phase, so boss and end flow is untouched.
- `SKIP_TO_BOSS` (planning phase on a boss month only) reuses `simulateTurn` with `defaultDecision`, then applies `TURN_RESOLVED`, `DISMISS_REPORT` and `DISMISS_EVENT`. The button lives in `TopBar`.

## 12. Wow Visuals and Audio

- `AmbientCanvas`, `BurstCanvas` and `ResurrectionFx` in `components/ui/` are canvas 2D, `aria-hidden`, bounded in particle count and cancel their `requestAnimationFrame` loop on unmount. `motion.ts` exports `prefersReducedMotion()` (true on the server) which gates every loop.
- `resurrect` joins the `SfxName` union and the exhaustive switch in `sfx.ts`: a five-note rising chord, a filtered sawtooth swell and a noise shimmer, brighter with `intensity`.
- `EcgLifeline` pace follows runway. CSS effects sit in `globals.css` with matching `prefers-reduced-motion` blocks.

## 13. Coach, Share Card and Start Screen

- `src/lib/game/coach.ts` is pure: it maps vitals to one suggestion string and the control to highlight. `CoachChip` renders it.
- `src/lib/game/cardImage.ts` draws the Founder Card to a canvas and returns a blob for `ShareCardButton`. `ShortcutsOverlay` is a focus-trapped dialog opened with `?`.
- `PostMortem` adds lessons learned from run history. `StartScreen` shows one primary button and collapses the rest.

## 14. Kiro Tooling

- `tools/necromancer-mcp/server.mjs` reads newline-delimited JSON-RPC 2.0 from stdin. `handleMessage` is exported and pure. The formulas are re-implemented with the same clamps and sentinels as `src/lib/economics` (MIN_CHURN 0.005, NO_CAC_RATIO 999, price clamp 0.4x to 2.5x) because the game code is TypeScript and the server must run with plain `node`.
- `server.test.ts` spawns the server over stdio and compares each tool with the game's functions. `vitest.config.ts` includes `tools/**/*.test.ts`.
- `.kiro/settings/mcp.json` registers the server. `.kiro/hooks/a11y-motion-guard.kiro.hook` and `.kiro/steering/ui-wow-and-a11y.md` encode the effect budget and reduced-motion rule.

## 15. Reactive Character Portraits

- `src/lib/game/portrait.ts` holds pure functions: `founderExpression(vitals)`, `lichExpression(lichTurn(event, turn))`, `bossExpression(bossPhase(step, liveMet))` and `founderCardExpression(outcome)`. All thresholds (runway 3 months, sanity 35, LTV:CAC 3, surge 15% of cash or a 3 month streak) are exported constants with tests for every branch and priority edge, including the undying runway and the NO_CAC_RATIO sentinel.
- `components/ui/CharacterPortrait.tsx` plus `portraitParts.tsx` render the art. Every mouth shape is drawn and cross-faded by opacity, brows and eyes move with CSS transforms, so expression changes ease in without path morphing. Ids come from `useId` so portraits can share a page.
- `useReducedMotion.ts` uses `useSyncExternalStore` on the media query, so toggling the OS setting takes effect live. It also drives `AmbientCanvas` and `BurstCanvas`. Idle keyframes in `globals.css` live under `@media (prefers-reduced-motion: no-preference)`.
- Wiring: `CommandDeck` owns the "interacting" timer (1.4 s after the last slider or ritual change) and a price-preview cash-flow shift, and passes the face to `AdvisorWhisper`. `MonthReport` and `EventModal` show the Lich. `BossBattle` and `BossResult` show the boss. `PostMortem` and `FounderCard` show the Founder, and `portraitCanvas.ts` draws the same face on the saved PNG.
- `coach.ts` adds a `loss` rule. `shortcuts.ts` exports `canOpenCodex`, shared by the C key and the TopBar button.
- Director: `hud/DirectorPanel.tsx` is opened from `GameRoot` (ephemeral state, never persisted). Jumps dispatch `JUMP_TO_BOSS` (only the next unfought boss is enabled), moods dispatch `APPLY_SCENARIO`. Scheming bumps a `schemePulse` that `CommandDeck` turns into a 4 s pinned face. `shortcuts.ts` adds `toggleDirector`, gated by `canOpenDirector`/`directorAvailable`.
