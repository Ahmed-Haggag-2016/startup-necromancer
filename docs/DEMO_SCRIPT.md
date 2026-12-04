# Startup Necromancer: Demo Script (about 3 minutes)

Click paths and counts below were checked by hand-driving a production build during development. They are not covered by automated browser tests in this repo, so rehearse once before presenting. Nothing here depends on an API key or network access.

## Timed script

| Time | On screen | Click path | Narration |
| --- | --- | --- | --- |
| 0:00 to 0:15 | Start screen: skull logo, three company classes (GhostSaaS, ZombieMart, BloodTech), **Offline Grimoire** badge | None. Hover a stat label such as Churn to show the real-term tooltip. | "Most startups die from bad unit economics, not bad ideas. Startup Necromancer is a dark-fantasy RPG that teaches those economics by making you resurrect a dying company in 12 months. Revenue is Soul Income, burn is Life Drain, and the real term is always one tooltip away." |
| 0:15 to 0:55 | Guided Mode (ON by default). Command Deck with the Advisor Whisper banner, Pricing Alchemy slider, then the **Month report** | **Begin the Ritual**, nudge the price slider, **End Month** (3 clicks plus the slider for month 1) | "Guided Mode unlocks one control at a time. In months 1 to 3 you only touch price and cash, and the Advisor Whisper tells you what to try. Moving the slider shows a live elasticity preview: raise price and demand falls." |
| 0:55 to 1:15 | **Why did that happen?** panel inside the month report | Stay on the report | "Every month report explains itself in plain English: new and lost customers, Soul Income and gross profit per customer, spending and interest, and the net cash flow. No black box." |
| 1:15 to 1:30 | **Knowledge Check** under the month 3 report (guided mode only) | Continue the guided run to month 3 (8 clicks in total, see Click counts below; rehearse or narrate over it), then arrow keys to pick an answer, **Enter** to submit, or **Skip** | "At months 3 and 6 a short quiz asks things like: CAC is 50 dollars and LTV is 40, is that good? Correct answers add Business IQ. It is fully keyboard operable and skippable." |
| 1:30 to 2:05 | Reload the page to return to the start screen, then the **Boardroom Boss Battle**: The Auditor of Ashes, boss HP bar, 15 second PRESSURE timer, lettered dilemma options | Reload the page, **Quick Judge Demo (Boss Fight Ready)**, **Skip to Boss**, **Face the Dilemma**, pick an option (4 clicks after the reload). This is a separate demo run from the guided one above | "Judges can skip the setup. Two clicks reach the boss. Your real numbers strike first, because every met threshold wounds the boss. Then a strategic dilemma with a 15 second clock. The pressure bar climbs, so you have to decide." |
| 2:05 to 2:20 | **VICTORY** screen: Legendary Relic loot, XP, economic lesson | **Continue** | "Win and you hear the victory fanfare, loot a Legendary Relic and 500 XP times your combo. Lose and you take a cash and morale penalty, but the run goes on. Either way the screen explains the economic lesson." |
| 2:20 to 2:35 | **Codex of Mastery** drawer: six Business IQ pillars, relics, real-world formulas | **Codex** in the top bar, **Escape** to close | "The Codex tracks six Business IQ pillars, the relics you own, and the real formulas: LTV, LTV:CAC, CAC payback, runway." |
| 2:35 to 2:50 | **Post-Mortem Autopsy** and the **Founder Card** (rarity, title, final cash, bosses slain, LTV:CAC, Business IQ rank) | Play through to month 12 (about 43 clicks, so skip this live and show a prepared run or a screenshot). **Read the Post-Mortem** opens it. | "A full run ends with a post-mortem chart and a collectible Founder Card. A strong run earns a Legendary card: all four bosses slain, a high LTV:CAC and a top Business IQ rank." |
| 2:50 to 3:10 | Editor with `.kiro/specs/startup-necromancer/`, `.kiro/steering/necromancer-rules.md`, `.kiro/hooks/econ-guard.kiro.hook` | Open each file briefly | "We built this with Kiro. The spec folder holds requirements, design and tasks, and every feature we added, including guided mode, the explainer and quiz, was written into it first. The steering file enforces the dark theme, lucide-only icons, zero any, and accessibility on every change. The Econ Guard hook checks on TypeScript saves that no any slipped in and that the economics formulas still match the spec." |
| 3:10 to 3:20 | Start screen | None | "Startup Necromancer. Resurrect a dying startup. Master the real economics of survival." |

If time is tight, drop the Codex segment and the Founder Card walkthrough to a 10 second screenshot each.

## Click counts (hand-checked)

| Flow | Result |
| --- | --- |
| Start screen load | Buttons: Begin the Ritual, Quick Judge Demo (Boss Fight Ready) |
| Quick Judge Demo to boss intro | 2 clicks (Quick Judge Demo, Skip to Boss) |
| Quick Judge Demo to boss victory | 4 clicks, VICTORY with Legendary Relic loot |
| Guided run to month 3 Knowledge Check | 8 clicks (Begin the Ritual, then End Month, Consult the Market Lich, Begin the next month for months 1 and 2, then End Month for month 3) |
| Knowledge Check by keyboard | Arrow key then Enter showed "Correct. +40 Business IQ." |
| Demo start to Founder Card | About 43 clicks in one hand-driven run, Legendary card, 4 of 4 bosses slain |

## Submission blurb (Kiroween 2026)

**Startup Necromancer** is a dark-fantasy RPG where you resurrect a dying startup in 12 months and learn real unit economics along the way. Set your price, split your mana across R&D, marketing, team morale and debt, and survive Market Lich events and four Boardroom Boss battles with a 15 second dilemma timer. Every number comes from pure, unit-tested formulas for LTV, CAC, LTV:CAC, churn, gross margin, price elasticity and runway. A "Why did that happen?" breakdown explains each month in plain English, and short knowledge checks turn answers into Business IQ. It runs fully offline with no API key, and an optional AI Oracle only rewrites flavor text, never the numbers.

Built with Kiro: a spec (requirements, design, tasks) in `.kiro/specs/startup-necromancer/`, always-on steering rules in `.kiro/steering/necromancer-rules.md`, and an **Econ Guard** hook that checks no-any and economics formulas on TypeScript saves.

**One-line pitch:** Dungeons and Dragons meets your finance class: raise the dead company, slay the boardroom, learn the math.

## Backup plan

- **Audio fails or the room is loud:** use the speaker button in the top bar (and on the start screen) to mute, labelled "Mute sound" or "Unmute sound". Sound is procedural Web Audio with no audio files, so the game is fully playable and readable muted. Browsers may block audio until the first click, which the first demo click satisfies.
- **No network or no API key:** the game does not need either. The badge reads **Offline Grimoire**, and the same pure engine runs in the browser. If the optional Oracle call is missing, fails, or exceeds 2.5 seconds, the game uses the deterministic local content. The API route also rate limits per IP and returns the same local result when limited.
- **Live demo goes wrong:** use **Quick Judge Demo (Boss Fight Ready)**, which jumps to month 3 in one click, and **Skip to Boss** is a second click. Progress is saved locally, and **Continue the Ritual** on the start screen resumes it.
- **Projector or recording problems:** keep a screen recording of the full 3 minute flow and the Founder Card screenshot ready.
- **Pre-flight:** `npm install && npm run build && npm start`, open the page once, and confirm the **Offline Grimoire** badge.
