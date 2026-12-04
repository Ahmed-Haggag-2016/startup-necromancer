"use client";

import { Keyboard, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { BTN_GHOST } from "./styles";

export const SHORTCUTS: ReadonlyArray<readonly [string, string]> = [
  ["?", "Open or close this list"],
  ["C", "Open or close the Codex of Mastery"],
  ["D", "Open or close the Director panel (Full Sandbox and demo)"],
  ["Tab / Shift+Tab", "Move between controls"],
  ["Enter / Space", "Activate the focused button or choice"],
  ["Arrow keys", "Move sliders and knowledge-check choices"],
  ["Esc", "Close any open panel"],
];

const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

export interface ShortcutsOverlayProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function ShortcutsOverlay({ open, onClose }: ShortcutsOverlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-lg border-2 border-amber-700 bg-zinc-950 p-5 shadow-[0_0_30px_rgba(245,158,11,0.25)]"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display flex items-center gap-2 text-2xl text-amber-200"><Keyboard size={20} aria-hidden /> Keyboard Runes</h2>
          <button ref={closeRef} type="button" onClick={onClose} className={`${BTN_GHOST} !p-2`} aria-label="Close shortcuts">
            <X size={18} aria-hidden />
          </button>
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          {SHORTCUTS.map(([k, d]) => (
            <div key={k} className="flex items-center justify-between gap-3">
              <dt><kbd className="rounded border border-stone-500 bg-stone-900 px-2 py-0.5 font-mono text-amber-100">{k}</kbd></dt>
              <dd className="text-right text-stone-300">{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
