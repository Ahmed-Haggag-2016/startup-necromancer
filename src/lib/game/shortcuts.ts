export type ShortcutAction = "toggleHelp" | "toggleCodex" | null;

export interface ShortcutContext {
  readonly typing: boolean;
  readonly helpOpen: boolean;
  readonly codexOpen: boolean;
  /** The start screen renders no Codex drawer, so C does nothing there. */
  readonly onStart: boolean;
}

export interface ShortcutKey {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
}

/** The Codex can open unless help is showing, or on the start screen where no drawer exists. The TopBar button and the C key share this gate. */
export function canOpenCodex(ctx: Pick<ShortcutContext, "helpOpen" | "onStart">): boolean {
  return !ctx.helpOpen && !ctx.onStart;
}

/** Maps a keydown to a global shortcut action. Pure. Help and Codex never open together. */
export function shortcutAction(e: ShortcutKey, ctx: ShortcutContext): ShortcutAction {
  if (e.ctrlKey || e.metaKey || e.altKey || ctx.typing) return null;
  if (e.key === "?") return ctx.codexOpen ? null : "toggleHelp";
  if ((e.key === "c" || e.key === "C") && canOpenCodex(ctx)) return "toggleCodex";
  return null;
}
