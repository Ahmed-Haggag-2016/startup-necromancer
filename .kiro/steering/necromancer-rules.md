---
inclusion: always
---

# Startup Necromancer: Project Rules

These rules apply to every change in this repository. They are mandatory, not suggestions.

## 1. Theme: Dark-Fantasy RPG War Room

The whole UI is a candlelit war room where a necromancer resurrects dying startups. Every screen must stay in that world.

- **Palette:** near-black backgrounds (`zinc-950`, `stone-950`, `black`), bone/parchment text (`stone-200`, `amber-100`), and accents in necrotic green (`emerald-400/500`), blood crimson (`red-700/800`), and tarnished gold (`amber-500/600`). No bright white backgrounds, no pastel or "corporate SaaS" blue themes.
- **Typography:** a serif or blackletter display font for headings (load through `next/font`), a readable sans or mono font for numbers and body text. Financial figures always use tabular numerals (`tabular-nums`).
- **Surfaces:** panels look like stone tablets, parchment scrolls, or iron-bound tomes. Use borders, inner shadows, and subtle glows (`shadow-[0_0_20px_rgba(16,185,129,0.25)]`) rather than flat cards.
- **Icons:** use `lucide-react` only (e.g. `Skull`, `Ghost`, `Swords`, `Shield`, `Flame`, `Crown`, `ScrollText`, `Coins`, `HeartPulse`). Do not add other icon libraries.
- **Copy and naming:** in-world language for all player-facing text.
  - Startup = "Cursed Venture"; Revenue = "Soul Income"; Burn rate = "Life Drain"; Runway = "Days Until Final Death"; Quarterly board meeting = "Boardroom Boss Battle"; Business knowledge stat = "Business IQ".
  - The real business term must still be shown (tooltip, subtitle, or glossary) so players learn actual unit economics: LTV, CAC, LTV:CAC ratio, churn, gross margin, pricing elasticity, cash flow, runway.
- **RPG mechanics:** player decisions map to RPG actions (spells, items, attacks). Boss HP, player XP, and Business IQ levels are visible as bars or gauges. Every boss battle ends with a clear victory/defeat screen and a short explanation of the economic lesson.
- **Economics must be correct:** the fantasy is cosmetic. Formulas (LTV = ARPU × gross margin ÷ churn, LTV:CAC, runway = cash ÷ net burn, elasticity effects on demand) live in pure, unit-testable functions under `src/lib/economics/` and must be mathematically accurate.
- **Accessibility still applies:** WCAG AA contrast for text, visible focus rings (themed, e.g. emerald glow), all interactive elements reachable by keyboard, `prefers-reduced-motion` respected for animations.

## 2. TypeScript: Zero `any`

- `any` is forbidden everywhere: no explicit `any`, no `as any`, no `any[]`, no `Record<string, any>`, no `// @ts-ignore` or `// @ts-expect-error` used to hide type errors, and no `eslint-disable` for `@typescript-eslint/no-explicit-any`.
- `tsconfig.json` stays on `"strict": true`. Do not loosen compiler options.
- Use `unknown` plus type guards or narrowing for untrusted data (JSON, `localStorage`, API responses, `postMessage`). Validate at the boundary before using it.
- Model game state with discriminated unions (e.g. `type GamePhase = { kind: "intro" } | { kind: "battle"; bossId: BossId } | ...`) and exhaustive `switch` statements with a `never` check.
- Exported functions and React component props have explicit types. Prefer `type` aliases and `readonly` data for game definitions.
- ESLint enforces this: `@typescript-eslint/no-explicit-any` is set to `"error"` in `eslint.config.mjs`. `npm run lint` and `npx tsc --noEmit` must both pass with zero errors before any commit.

## 3. Sound: Procedural Web Audio API Only

- All sound effects are generated at runtime with the Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`, `BiquadFilterNode`, noise from `AudioBuffer`). **No audio files** (`.mp3`, `.wav`, `.ogg`) and no third-party audio libraries (Howler, Tone.js, etc.).
- Keep all synthesis in `src/lib/audio/` behind a typed API, for example `playSfx(name: SfxName): void` where `SfxName` is a string-literal union (`"summon" | "hit" | "critical" | "bossRoar" | "levelUp" | "coin" | "defeat" | "uiClick"`).
- Create the `AudioContext` lazily on the first user gesture (browser autoplay policy) and reuse a single instance. Guard for SSR: never touch `window` or `AudioContext` at module top level; audio code runs only in Client Components (`"use client"`) or inside effects/handlers.
- Every sound uses a gain envelope (attack/release ramps) to avoid clicks, and nodes are stopped and disconnected after playback to avoid leaks.
- Provide a visible mute toggle (lucide `Volume2` / `VolumeX`) and persist the setting in `localStorage`. Master volume stays moderate by default.
- Audio failure must never break gameplay: if Web Audio is unavailable, `playSfx` becomes a silent no-op.

## 4. 1-Click Playable Fallback Mode (No API Keys)

- The game must be fully playable with **zero environment variables and zero external API keys**. `npm install && npm run dev` followed by one click on a "Begin the Ritual" / "Play Offline" button must start a complete game.
- Any AI or external-API feature (e.g. LLM-generated boss dialogue or startup scenarios) is optional enhancement only. When its key is missing, or the request fails or times out, the game silently switches to deterministic local content from `src/data/` (pre-written startups, bosses, events, and dialogue).
- Fallback content must be complete: at least one full campaign from first startup through every Boardroom Boss to a final result, with no "coming soon" or empty states.
- API keys are read only on the server (Route Handlers or Server Actions) from `process.env`. Never expose secrets to the client, never prefix secrets with `NEXT_PUBLIC_`, never commit `.env*` files. Document optional variables in a committed `.env.example` with empty values.
- Show the current mode in the UI (e.g. "Offline Grimoire" vs. "Oracle Connected") so players know which content source is active.
- Game state is client-side and persisted in `localStorage` (validated on load as `unknown`), so no database is required to play.

## 5. Stack and Conventions

- Next.js 15 App Router with `src/` directory, React 19, TypeScript, Tailwind CSS v4, ESLint. Use the `@/*` import alias.
- Server Components by default; add `"use client"` only to components that need state, effects, browser APIs, or audio.
- Suggested layout: `src/app/` (routes), `src/components/` (UI), `src/lib/economics/` (pure formulas), `src/lib/audio/` (Web Audio synthesis), `src/lib/game/` (state machine, types), `src/data/` (offline fallback content).
- Do not add new runtime dependencies without a clear need. `lucide-react` is the only approved icon/UI dependency so far.
- Before finishing any task: `npm run lint`, `npx tsc --noEmit`, and `npm run build` must succeed.
- The `.kiro/` directory is committed to the repository and must never be added to `.gitignore`.
