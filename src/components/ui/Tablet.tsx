import type { ReactNode } from "react";

export interface TabletProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: "section" | "div" | "article" | "aside";
  readonly "aria-label"?: string;
}

/** Stone tablet panel used for every surface in the war room. */
export function Tablet({
  children,
  className = "",
  as = "section",
  "aria-label": ariaLabel,
}: TabletProps) {
  const Tag = as;
  return (
    <Tag
      aria-label={ariaLabel}
      className={`rounded-lg border border-stone-700/80 bg-gradient-to-b from-stone-900 to-stone-950 p-4 shadow-[inset_0_0_24px_rgba(0,0,0,0.6),0_0_20px_rgba(16,185,129,0.08)] ${className}`}
    >
      {children}
    </Tag>
  );
}
