---
inclusion: fileMatch
fileMatchPattern: "src/components/**"
---

# UI Wow Effects and Accessibility

Applies when editing anything under `src/components/`. It extends `necromancer-rules.md`; it does not replace it.

## Effect budget

- One full-screen canvas effect at a time. Ambient embers (`AmbientCanvas`) run on calm screens; one-shot bursts (`BurstCanvas`, `ResurrectionFx`) are short and clean up on unmount.
- Particle counts are bounded constants. Loops use `requestAnimationFrame`, pause when the tab is hidden, and cancel on unmount.
- Effects celebrate moments (boss victory, resurrection, ritual cast). They never sit on top of text the player must read.
- No new runtime dependencies. Visuals use CSS, canvas 2D and `lucide-react`.

## Reduced-motion rule

- Every new CSS animation lives next to an `@media (prefers-reduced-motion: reduce)` block that removes it or leaves a static equivalent (for example the `.guide-pulse` static ring).
- JS loops and canvas effects check `prefersReducedMotion()` from `src/components/ui/motion.ts` and do not start when it is true. It also returns true on the server.
- Information is never carried by motion alone. Color, text or an icon says the same thing.

## Audio

- New sounds are procedural recipes in `src/lib/audio/sfx.ts`, added to the `SfxName` union and the exhaustive switch, with an attack and release envelope. No files.
- All sound goes through `playSfx`, so the mute toggle and the silent no-op fallback keep working.

## Accessibility

- WCAG AA contrast on the dark palette, themed visible focus rings, everything reachable by keyboard.
- Dialogs and overlays trap focus, close on Escape and return focus to the trigger.
- Canvas is `aria-hidden`; any state it shows must also exist as text.
