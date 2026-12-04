import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import type { Expression } from "@/lib/game/portrait";

export interface AdvisorWhisperProps {
  readonly text: string;
  /** Live Founder Necromancer face, driven by vitals and slider drags. */
  readonly expression?: Expression;
}

const MOOD: Readonly<Record<Expression, string>> = {
  calm: "Calm",
  scheming: "Scheming",
  triumphant: "Triumphant",
  panicked: "Panicked",
  menacing: "Menacing",
  defeated: "Defeated",
};

/** Friendly one-sentence guidance for the player's exact current step, voiced by the Founder Necromancer. */
export function AdvisorWhisper({ text, expression = "calm" }: AdvisorWhisperProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-3 rounded-lg border border-emerald-500/70 bg-gradient-to-r from-emerald-950 to-stone-900 p-3 sm:flex-row sm:items-start shadow-[0_0_18px_rgba(16,185,129,0.3)]"
    >
      <div className="shrink-0 text-center">
        <CharacterPortrait character="founder" expression={expression} size={132} className="h-auto max-w-[40vw]" />
        <div data-testid="founder-mood" className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">{MOOD[expression]}</div>
      </div>
      <div>
        <h3 className="font-display text-lg text-amber-200">Advisor Whisper</h3>
        <p className="text-sm text-amber-50">{text}</p>
      </div>
    </div>
  );
}
