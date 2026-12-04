import { Ghost } from "lucide-react";

export interface AdvisorWhisperProps {
  readonly text: string;
}

/** Friendly one-sentence guidance for the player's exact current step. */
export function AdvisorWhisper({ text }: AdvisorWhisperProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3 rounded-lg border border-emerald-500/70 bg-gradient-to-r from-emerald-950 to-stone-900 p-3 shadow-[0_0_18px_rgba(16,185,129,0.3)]"
    >
      <Ghost size={28} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden />
      <div>
        <h3 className="font-display text-lg text-amber-200">Advisor Whisper</h3>
        <p className="text-sm text-amber-50">{text}</p>
      </div>
    </div>
  );
}
