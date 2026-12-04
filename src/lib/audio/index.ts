import type { SfxName } from "@/lib/game/types";
import { getOut } from "./engine";
import { runSfx, type SfxOpts } from "./sfx";

export type { SfxName } from "@/lib/game/types";

const MUTE_KEY = "necromancer.muted";

export function isMuted(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setMuted(value: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

/** Creates the AudioContext on the first user gesture. */
export function unlockAudio(): void {
  try {
    getOut();
  } catch {
    /* audio unavailable */
  }
}

/** Plays a procedural sound. Silent no-op when muted, on the server, or on any failure. */
export function playSfx(name: SfxName, opts: SfxOpts = {}): void {
  try {
    if (isMuted()) return;
    const out = getOut();
    if (!out) return;
    runSfx(name, out, opts);
  } catch {
    /* never break gameplay */
  }
}
