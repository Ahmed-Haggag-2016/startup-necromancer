import { describe, expect, it } from "vitest";
import { canOpenCodex, canOpenDirector, directorAvailable, shortcutAction, type ShortcutContext } from "./shortcuts";

const key = (k: string, mods: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean } = {}) => ({
  key: k,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...mods,
});
const base: ShortcutContext = { typing: false, helpOpen: false, codexOpen: false, onStart: false, directorAvailable: true };

describe("shortcutAction", () => {
  it("toggles help and the Codex on the main screen", () => {
    expect(shortcutAction(key("?"), base)).toBe("toggleHelp");
    expect(shortcutAction(key("c"), base)).toBe("toggleCodex");
    expect(shortcutAction(key("C"), base)).toBe("toggleCodex");
  });
  it("ignores C on the start screen, which has no Codex drawer", () => {
    expect(shortcutAction(key("c"), { ...base, onStart: true })).toBeNull();
    expect(shortcutAction(key("?"), { ...base, onStart: true })).toBe("toggleHelp");
  });
  it("never opens help and the Codex together", () => {
    expect(shortcutAction(key("?"), { ...base, codexOpen: true })).toBeNull();
    expect(shortcutAction(key("c"), { ...base, helpOpen: true })).toBeNull();
  });
  it("ignores typing and modified keys", () => {
    expect(shortcutAction(key("c"), { ...base, typing: true })).toBeNull();
    expect(shortcutAction(key("c", { ctrlKey: true }), base)).toBeNull();
    expect(shortcutAction(key("?", { metaKey: true }), base)).toBeNull();
    expect(shortcutAction(key("x"), base)).toBeNull();
  });
});

describe("canOpenCodex", () => {
  it("is the one gate for both the C key and the TopBar button", () => {
    expect(canOpenCodex({ helpOpen: false, onStart: false })).toBe(true);
    expect(canOpenCodex({ helpOpen: true, onStart: false })).toBe(false);
    expect(canOpenCodex({ helpOpen: false, onStart: true })).toBe(false);
    for (const helpOpen of [false, true]) {
      for (const onStart of [false, true]) {
        const ctx = { ...base, helpOpen, onStart };
        expect(shortcutAction(key("c"), ctx) === "toggleCodex").toBe(canOpenCodex(ctx));
      }
    }
  });
});

describe("Director shortcut", () => {
  it("toggles with D when available", () => {
    expect(shortcutAction(key("d"), base)).toBe("toggleDirector");
    expect(shortcutAction(key("D"), base)).toBe("toggleDirector");
  });
  it("is gated like the Codex and hidden in Guided Mode", () => {
    expect(shortcutAction(key("d"), { ...base, directorAvailable: false })).toBeNull();
    expect(shortcutAction(key("d"), { ...base, helpOpen: true })).toBeNull();
    expect(shortcutAction(key("d"), { ...base, codexOpen: true })).toBeNull();
    expect(shortcutAction(key("d"), { ...base, onStart: true })).toBeNull();
    expect(shortcutAction(key("d"), { ...base, typing: true })).toBeNull();
    expect(shortcutAction(key("d", { ctrlKey: true }), base)).toBeNull();
    expect(canOpenDirector(base)).toBe(true);
  });
  it("is available in demo or Full Sandbox only", () => {
    expect(directorAvailable({ isDemo: true, guided: true })).toBe(true);
    expect(directorAvailable({ isDemo: false, guided: false })).toBe(true);
    expect(directorAvailable({ isDemo: false, guided: true })).toBe(false);
  });
});
