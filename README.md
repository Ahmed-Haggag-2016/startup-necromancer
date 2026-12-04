# Startup Necromancer

Resurrect a dying startup in 12 months. Startup Necromancer is a dark-fantasy RPG war room that teaches real unit economics (LTV:CAC, pricing elasticity, gross margin, cash flow, runway) through combos, boss battles and relic loot. The whole game lives on one screen, `src/app/page.tsx`.

## How to play

1. Pick a class: **GhostSaaS** (80% gross margin, 9% churn), **ZombieMart** (2x customer volume, 28% margin) or **BloodTech** (big tickets, heavy debt and R&D burn). Click **Begin the Ritual**.
2. Each of the 12 months, set your price in the **Pricing Alchemy** slider (a live elasticity preview shows demand, Soul Income and gross profit), split your **Mana Pool** across R&D, Marketing, Team Wellness and Debt Banishment, and optionally cast one of three **Dark Rituals**.
3. Click **Resolve the Month**. You get a month report with floating `+$` and `+XP` popups, then the **Market Lich** event and a **Founder Rule** card that explains the real economic rule behind it.
4. Profitable months build a **combo** (x1.5 at 2 months, x2.0 at 4, x3.0 at 6) that multiplies XP.
5. On months 3, 6, 9 and 12 a **Boardroom Boss** (the Liquidity Reaper, CAC Leviathan, Churn Banshee and Valuation Overlord) attacks. Your numbers must meet its thresholds, then you answer a strategic dilemma in 15 seconds. Win to loot a Legendary Relic and 500 XP (times your combo). Lose and you take a cash and morale penalty, but the run goes on.
6. **Faces react to you.** The Founder Necromancer in the Advisor Whisper panics when runway drops under 3 months or Team Sanity under 35%, schemes while you drag a slider, and grins on profit. The Market Lich glares from every Month Report and event, and each boss roars, cracks when your numbers meet its thresholds, and shatters when beaten. All portraits are procedural SVG, with no image files, and honor reduced motion.
7. Open the **Codex of Mastery** any time to see relics, six-pillar Business IQ progress and the real-world formulas.
8. Stuck? The **next-move coach** chip suggests one plain-English action, and the **Why did that happen?** panel explains every change. Press `?` for keyboard shortcuts.
9. Finish with a **Post-Mortem Autopsy**, lessons learned, a chart of your run and a collectible **Founder Card** you can save as an image to share.

**Guided Mode** is ON by default: months 1-3 teach pricing and cash survival, months 4-6 unlock Product R&D and Marketing, months 7-12 unlock Team Wellness, Debt Banishment and Dark Rituals, with an Advisor Whisper banner explaining each step. Use the top bar toggle to switch to **Full Sandbox** at any time.

Judges: click **Quick Judge Demo (Boss Fight Ready)** on the start screen. It drops you at month 3, one click from the first boss.

The optional AI path is rate limited per client IP (`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`, see `.env.example`). The counter lives in server memory, so on serverless hosts the limit applies per instance, and the IP is read from `x-forwarded-for`, so deploy behind a proxy that sets it.

In-world terms map to real ones: Soul Income is revenue, Life Drain is net burn, Days Until Final Death is runway, Lifeline Mana is cash. Tooltips and subtitles show the real term.

## Director Panel

In **Full Sandbox** and **Quick Judge Demo** runs, press `D` (or click **Director** in the top bar) to open the Director panel. It is hidden in the Guided campaign, and `Esc` closes it.

- **Summon a Boss:** jump straight to the Liquidity Reaper (month 3), CAC Leviathan (6), Churn Banshee (9) or Valuation Overlord (12). **Next Boss (+3 months)** resolves the skipped months with a balanced plan.
- **Founder Moods:** Thriving Horde, Steady Crypt, Scheming Hour, Cash Crunch and Bankrupt Grave. Each rewrites the venture's real cash and customers, so the Advisor Whisper face and the top bar always agree. Bankrupt ends the run and opens the Post-Mortem.

The Founder, Market Lich and boss portraits are drawn larger on the month report, event, boss and Post-Mortem screens so every expression is easy to read.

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

Kiro shaped this project from the first prompt to the last commit. Specs, steering, hooks, an MCP server and vibe coding each had a job.

### Specs: requirements, design, tasks

Before writing code we wrote a spec in [`.kiro/specs/startup-necromancer/`](.kiro/specs/startup-necromancer/):

- `requirements.md` holds the requirements in EARS form ("WHEN the player resolves month 3, THE SYSTEM SHALL start a Boardroom Boss Battle"), each with testable acceptance criteria.
- `design.md` fixes the architecture, every TypeScript interface, the economics formulas and the Web Audio recipes.
- `tasks.md` is a sequential checklist. Kiro executed the tasks in order and checked each one off after lint, type-check, tests and build passed.

Later features (Guided Mode, explainer and knowledge checks, wow effects, next-move coach, share card, MCP tooling) were added as new requirements, design sections and tasks first, then built.

### Steering: rules that apply to every change

- [`necromancer-rules.md`](.kiro/steering/necromancer-rules.md) is always included. It enforces the dark-fantasy theme, zero `any`, procedural Web Audio only, a playable offline fallback and server-only secrets.
- [`ui-wow-and-a11y.md`](.kiro/steering/ui-wow-and-a11y.md) is included when editing `src/components/**`. It sets the effect budget (one full-screen canvas effect at a time, bounded particles) and the reduced-motion rule for all new animation.

### Agent Hooks

- [`econ-guard.kiro.hook`](.kiro/hooks/econ-guard.kiro.hook) fires on `fileSaved` for `src/**/*.ts*`. It checks for zero `any`, confirms the economics formulas are intact (LTV, LTV:CAC with a zero-CAC sentinel, runway with an "undying" case, constant-elasticity demand, no `Math.random` or `Date.now` in the engine) and re-runs type-check and tests.
- [`a11y-motion-guard.kiro.hook`](.kiro/hooks/a11y-motion-guard.kiro.hook) fires on saves of components, `globals.css` and audio files. It checks that new animation honors `prefers-reduced-motion`, the effect budget holds, new sounds are procedural and typed, and lint and type-check pass.

### MCP: economics tools for the agent

[`tools/necromancer-mcp/server.mjs`](tools/necromancer-mcp/server.mjs) is a dependency-free stdio MCP server (JSON-RPC 2.0) with four tools: `ltv`, `cac_ratio`, `runway` and `price_elasticity`. It is registered in [`.kiro/settings/mcp.json`](.kiro/settings/mcp.json), so Kiro can check unit-economics math while balancing the game. `tools/necromancer-mcp/server.test.ts` runs in `npm test`, drives the server over stdio and compares every answer with `src/lib/economics`.

### Vibe coding

The wow layer (ember canvas, soul-burst rituals, resurrection effects, heartbeat HUD, share card) was built by describing the feeling we wanted and iterating in conversation. Steering and the hooks kept those experiments inside the theme, the effect budget and the accessibility rules.

### Hackathon categories

- **Resurrection:** the whole premise. You bring a dying startup back from the dead, and a boss victory or a full recovery triggers a resurrection ritual with its own sound and visuals.
- **Costume Contest:** the dark-fantasy war room (candlelit palette, serif display type, embers, relics, a collectible Founder Card) hides real business terms behind in-world names, with the real term always shown.
- **Best Startup Project:** it teaches LTV, CAC, churn, elasticity and runway with tested formulas, a "Why did that happen?" explainer, knowledge checks, a next-move coach and a Post-Mortem with lessons learned.

## Project layout

```
src/app/                 page.tsx (renders GameRoot), api/simulate-turn/route.ts
src/components/          hud, deck, stage, boss, codex, end, start, ui (CharacterPortrait: procedural SVG faces)
src/lib/economics/       pure formulas (LTV, LTV:CAC, payback, elasticity, runway)
src/lib/game/            types, reducer, simulateTurn, bosses, persistence, validation
src/lib/audio/           Web Audio engine and sound recipes
src/lib/ai/enrich.ts     optional server-side narrative enrichment
src/data/                classes, events, grimoire, relics, rituals, bosses, dilemmas
.kiro/                   specs, steering, hooks, settings (MCP)
tools/necromancer-mcp/   stdio MCP server for the economics formulas
```

## License

See [LICENSE](LICENSE).
