export interface Delta {
  readonly id: string;
  readonly text: string;
  readonly tone: "gain" | "loss" | "xp" | "combo";
}

const TONES: Readonly<Record<Delta["tone"], string>> = {
  gain: "text-emerald-300",
  loss: "text-red-400",
  xp: "text-amber-300",
  combo: "text-amber-100",
};

/** Floating +$ / +XP popups. Each plays a one-shot rise-and-fade animation on mount. */
export function FloatingDeltas({ deltas }: { readonly deltas: readonly Delta[] }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-6" aria-hidden>
      {deltas.map((d, i) => (
        <span
          key={d.id}
          style={{ animationDelay: `${i * 160}ms` }}
          className={`anim-float-up text-2xl font-bold tabular-nums drop-shadow-[0_0_8px_rgba(0,0,0,0.9)] ${TONES[d.tone]}`}
        >
          {d.text}
        </span>
      ))}
    </div>
  );
}
