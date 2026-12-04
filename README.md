# Startup Necromancer

Resurrect a dying startup in 12 months. Startup Necromancer is a dark-fantasy RPG war room that teaches real unit economics (LTV:CAC, pricing elasticity, gross margin, cash flow, runway) through combos, boss battles and relic loot. The whole game lives on one screen, `src/app/page.tsx`.

## How to play

1. Pick a class: **GhostSaaS** (80% gross margin, 9% churn), **ZombieMart** (2x customer volume, 28% margin) or **BloodTech** (big tickets, heavy debt and R&D burn). Click **Begin the Ritual**.
2. Each of the 12 months, set your price in the **Pricing Alchemy** slider (a live elasticity preview shows demand, Soul Income and gross profit), split your **Mana Pool** across R&D, Marketing, Team Wellness and Debt Banishment, and optionally cast one of three **Dark Rituals**.
3. Click **Resolve the Month**. You get a month report with floating `+$` and `+XP` popups, then the **Market Lich** event and a **Founder Rule** card that explains the real economic rule behind it.
4. Profitable months build a **combo** (x1.5 at 2 months, x2.0 at 4, x3.0 at 6) that multiplies XP.
5. On months 3, 6, 9 and 12 a **Boardroom Boss** attacks. Your numbers must meet its thresholds, then you answer a strategic dilemma in 15 seconds. Win to loot a Legendary Relic and 500 XP (times your combo). Lose and you take a cash and morale penalty, but the run goes on.
6. Open the **Codex of Mastery** any time to see relics, six-pillar Business IQ progress and the real-world formulas.
7. Finish with a **Post-Mortem Autopsy**, a chart of your run and a collectible **Founder Card**.

**Guided Mode** is ON by default: months 1-3 teach pricing and cash survival, months 4-6 unlock Product R&D and Marketing, months 7-12 unlock Team Wellness, Debt Banishment and Dark Rituals, with an Advisor Whisper banner explaining each step. Use the top bar toggle to switch to **Full Sandbox** at any time.

Judges: click **Quick Judge Demo (Boss Fight Ready)** on the start screen. It drops you at month 3, one click from the first boss.

The optional AI path is rate limited per client IP (`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`, see `.env.example`). The counter lives in server memory, so on serverless hosts the limit applies per instance, and the IP is read from `x-forwarded-for`, so deploy behind a proxy that sets it.

Presenting this to judges? See the [3 minute demo script](docs/DEMO_SCRIPT.md), with click paths, a submission blurb and a backup plan.

In-world terms map to real ones: Soul Income is revenue, Life Drain is net burn, Days Until Final Death is runway, Lifeline Mana is cash. Tooltips and subtitles show the real term.

## Offline vs Oracle mode

The game needs no API key and no environment variables. `npm install && npm run dev` is enough, and a badge shows **Offline Grimoire**.

If you want the optional Oracle, which rewrites only the Market Lich narrative text (never the numbers), copy `.env.example` to `.env.local` and fill in:

| Variable | Meaning |
| --- | --- |
| `AI_API_KEY` | API key for an OpenAI-compatible chat completions endpoint |
| `AI_BASE_URL` | Base URL, defaults to `https://api.openai.com/v1` |
| `AI_MODEL` | Model name, defaults to `gpt-4o-mini` |

Keys are read only on the server in `POST /api/simulate-turn`. If a key is missing, or the call fails or takes longer than 2.5 s, the game uses the deterministic local content and keeps working. The same pure engine runs in the browser if the route is unreachable, so results are identical either way. When the Oracle answers, the badge reads **Oracle Connected**.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (`no-explicit-any` is an error) |
| `npx tsc --noEmit` | Type-check in strict mode |
| `npm test` | Run the Vitest suite (economics, game logic, data, API route, render smoke tests) |

## Tech stack

- [Next.js 15](https://nextjs.org) App Router with `src/`, React 19, Tailwind CSS v4
- TypeScript in strict mode with zero `any`
- [lucide-react](https://lucide.dev) for all icons
- Procedural sound with the Web Audio API (no audio files, no audio libraries)
- Vitest for unit tests (the only dev dependency added beyond the scaffold)

## How We Used Kiro

Kiro shaped this project from the first prompt to the last commit. Three features did the work.

### Specs: requirements, design, tasks

Before writing code we wrote a spec in [`.kiro/specs/startup-necromancer/`](.kiro/specs/startup-necromancer/):

- `requirements.md` holds 11 requirements in EARS form ("WHEN the player resolves month 3, THE SYSTEM SHALL start a Boardroom Boss Battle"), each with testable acceptance criteria.
- `design.md` fixes the architecture, every TypeScript interface, the economics formulas and the Web Audio recipes.
- `tasks.md` is a 14-step sequential checklist. We approved the spec, then had Kiro execute the tasks in order, checking each one off after lint, type-check, tests and build passed.

The spec is why the pieces fit. The economics engine, the reducer and the UI were written against shared types, so the game came together without rework. Test targets (zero churn, zero burn, zero CAC, seeded determinism) came straight from the acceptance criteria.

### Steering: rules that apply to every change

[`.kiro/steering/necromancer-rules.md`](.kiro/steering/necromancer-rules.md) is always included in context. It enforces:

- the dark-fantasy theme, in-world naming and `lucide-react` as the only icon set;
- zero `any`, `unknown` plus type guards at every boundary, and exhaustive `switch` on discriminated unions;
- procedural Web Audio only, behind a typed `playSfx(name)` API with a mute toggle;
- a playable offline fallback with zero API keys, and server-only secrets.

Because steering is always on, every file Kiro wrote followed the same conventions without being reminded.

### Agent Hooks: Econ Guard

[`.kiro/hooks/econ-guard.kiro.hook`](.kiro/hooks/econ-guard.kiro.hook) fires on `fileSaved` for `src/**/*.ts*`. Each time a TypeScript file is saved, the agent checks that:

1. the file contains zero `any`, `@ts-ignore` or `@ts-expect-error`;
2. the economics formulas are intact (LTV = ARPU x gross margin / churn, LTV:CAC with a safe zero-CAC sentinel, runway = cash / net burn with an "undying" case, constant-elasticity demand), and nothing in the engine uses `Math.random` or `Date.now`;
3. `npx tsc --noEmit` and `npm test` still pass.

The game's whole educational value depends on correct math, so the hook keeps it correct as the code changes.

## Project layout

```
src/app/                 page.tsx (renders GameRoot), api/simulate-turn/route.ts
src/components/          hud, deck, stage, boss, codex, end, start, ui
src/lib/economics/       pure formulas (LTV, LTV:CAC, payback, elasticity, runway)
src/lib/game/            types, reducer, simulateTurn, bosses, persistence, validation
src/lib/audio/           Web Audio engine and sound recipes
src/lib/ai/enrich.ts     optional server-side narrative enrichment
src/data/                classes, events, grimoire, relics, rituals, bosses, dilemmas
.kiro/                   specs, steering, hooks
```

## License

See [LICENSE](LICENSE).
