"use client";

import { Play, Skull, Swords } from "lucide-react";
import { useState } from "react";
import { CLASSES } from "@/data/classes";
import { BTN_GHOST, BTN_GREEN } from "@/components/ui/styles";
import { ModeBadge } from "@/components/hud/ModeBadge";
import { SoundToggle } from "@/components/hud/SoundToggle";
import { playSfx } from "@/lib/audio";
import type { ClassId, ContentMode } from "@/lib/game/types";
import { ClassCard } from "./ClassCard";

export interface StartScreenProps {
  readonly mode: ContentMode;
  readonly hasSave: boolean;
  readonly onBegin: (classId: ClassId) => void;
  readonly onDemo: () => void;
  readonly onContinue: () => void;
}

export function StartScreen({ mode, hasSave, onBegin, onDemo, onContinue }: StartScreenProps) {
  const [selected, setSelected] = useState<ClassId>("ghostSaas");
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <ModeBadge mode={mode} />
        <SoundToggle />
      </div>
      <header className="text-center">
        <svg viewBox="0 0 120 120" width="112" height="112" className="mx-auto mb-2 drop-shadow-[0_0_14px_rgba(16,185,129,0.8)]" aria-hidden>
          <path d="M30 104 V52 a30 30 0 0 1 60 0 V104 Z" fill="rgba(16,185,129,0.08)" stroke="#10b981" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 104 H100" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
          <polyline points="38,92 52,80 62,86 80,56" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="71,54 81,54 81,64" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="36" r="5" fill="#34d399" className="anim-pulse" />
        </svg>
        <h1 className="anim-title-reveal font-display text-6xl text-emerald-300 drop-shadow-[0_0_18px_rgba(16,185,129,0.6)] sm:text-7xl">Startup Necromancer</h1>
        <p className="mt-2 text-lg text-amber-100">Resurrect a dying startup in 12 months. Master the real economics of survival.</p>
      </header>

      <ol aria-label="How it works" className="mx-auto grid w-full max-w-3xl gap-2 text-center text-sm text-amber-100 sm:grid-cols-3">
        {["Pick a cursed class", "Set price, mana and a ritual each month", "Slay four bosses and learn real unit economics"].map((t, i) => (
          <li key={t} className="rounded border border-amber-700/50 bg-black/40 px-3 py-2">
            <span className="font-display mr-1 text-emerald-300">{i + 1}.</span>{t}
          </li>
        ))}
      </ol>

      <div role="radiogroup" aria-label="Choose your company class" className="grid gap-4 md:grid-cols-3">
        {CLASSES.map((c) => (
          <ClassCard key={c.id} cls={c} selected={selected === c.id} onSelect={() => { playSfx("uiClick"); setSelected(c.id); }} />
        ))}
      </div>

      <div className="flex flex-col items-center gap-3">
        <button type="button" onClick={() => { playSfx("summon"); onBegin(selected); }} className={`${BTN_GREEN} w-full max-w-md py-3 text-xl`}>
          <Swords size={20} aria-hidden /> Begin the Ritual
        </button>
        {hasSave ? (
          <button type="button" onClick={onContinue} className={`${BTN_GHOST} w-full max-w-md`}>
            <Play size={16} aria-hidden /> Continue the Ritual
          </button>
        ) : null}
        <button type="button" onClick={() => { playSfx("bossAlarm"); onDemo(); }} className={`${BTN_GHOST} w-full max-w-md`}>
          <Skull size={18} aria-hidden /> Quick Judge Demo (Boss Fight Ready)
        </button>
        <p className="text-xs text-stone-400">No account, no API key. Works fully offline. Press ? for keyboard shortcuts.</p>
      </div>
    </div>
  );
}
