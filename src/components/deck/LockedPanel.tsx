import { Lock } from "lucide-react";

export interface LockedPanelProps {
  readonly title: string;
  readonly badge: string;
}

/** Collapsed placeholder for a control that Guided Mode has not unlocked yet. */
export function LockedPanel({ title, badge }: LockedPanelProps) {
  return (
    <div className="flex items-center gap-2 rounded border border-dashed border-stone-600 bg-black/40 p-2 text-stone-300">
      <Lock size={16} className="shrink-0 text-amber-400" aria-hidden />
      <div>
        <p className="font-display text-base text-stone-300">{title}</p>
        <p className="text-xs font-semibold text-amber-300">{badge}</p>
      </div>
    </div>
  );
}
