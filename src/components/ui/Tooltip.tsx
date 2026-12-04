import type { ReactNode } from "react";

export interface TooltipProps {
  readonly term: string;
  readonly children: ReactNode;
}

/** Shows the real business term on hover or keyboard focus. */
export function Tooltip({ term, children }: TooltipProps) {
  return (
    <span className="group relative inline-block cursor-help" tabIndex={0}>
      <span className="border-b border-dotted border-amber-500/70">{children}</span>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-0 top-full z-30 mt-1 hidden w-max max-w-[16rem] rounded border border-amber-600/60 bg-black px-2 py-1 text-xs text-amber-100 group-hover:block group-focus:block"
      >
        Real term: {term}
      </span>
    </span>
  );
}
