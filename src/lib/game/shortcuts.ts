export type ShortcutAction = "toggleHelp" | "toggleCodex" | "toggleDirector" | null;

export interface ShortcutContext {
  readonly typing: boolean;
  readonly helpOpen: boolean;
  readonly codexOpen: boolean;
  /** The start screen renders no Codex drawer, so C does nothing there. */
  readonly onStart: boolean;
  /** The Director panel is hidden in Guided Mode and on the start screen. */
  readonly directorAvailable: boolean;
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

/** The Director panel shows in Full Sandbox and demo runs, never in the Guided campaign. */
export function directorAvailable(s: { readonly isDemo: boolean; readonly guided: boolean }): boolean {
  return s.isDemo || !s.guided;
}

/** D opens the Director unless help or the Codex is showing. */
export function canOpenDirector(ctx: Pick<ShortcutContext, "helpOpen" | "codexOpen" | "onStart" | "directorAvailable">): boolean {
  return ctx.directorAvailable && !ctx.helpOpen && !ctx.codexOpen && !ctx.onStart;
}

/** Maps a keydown to a global shortcut action. Pure. Help and Codex never open together. */
export function shortcutAction(e: ShortcutKey, ctx: ShortcutContext): ShortcutAction {
  if (e.ctrlKey || e.metaKey || e.altKey || ctx.typing) return null;
  if (e.key === "?") return ctx.codexOpen ? null : "toggleHelp";
  if ((e.key === "c" || e.key === "C") && canOpenCodex(ctx)) return "toggleCodex";
  if ((e.key === "d" || e.key === "D") && canOpenDirector(ctx)) return "toggleDirector";
  return null;
}
