import { assertNever, type SfxName } from "@/lib/game/types";
import { noise, tone, type Out } from "./engine";

export interface SfxOpts {
  readonly intensity?: number;
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];

function coin(out: Out, at: number, base = 1318): void {
  tone(out, { type: "square", freq: base, start: at, dur: 0.07, gain: 0.12, filter: { type: "highpass", freq: 600 } });
  tone(out, { type: "square", freq: base * 1.5, start: at + 0.06, dur: 0.1, gain: 0.12, filter: { type: "highpass", freq: 600 } });
}

function hit(out: Out): void {
  noise(out, { start: 0, dur: 0.08, gain: 0.35, filterType: "bandpass", freq: 1200, q: 1.2 });
  tone(out, { type: "sine", freq: 120, freqEnd: 60, start: 0, dur: 0.12, gain: 0.5 });
}

export const SFX_RECIPES: Readonly<Record<SfxName, (out: Out, opts: SfxOpts) => void>> = {
  heartbeat: (out) => {
    for (const at of [0, 0.14]) {
      tone(out, { type: "sine", freq: 55, freqEnd: 40, start: at, dur: 0.09, gain: 0.6, filter: { type: "lowpass", freq: 180 } });
    }
  },
  coin: (out) => coin(out, 0),
  coinCombo: (out, opts) => {
    const n = Math.min(6, 3 + Math.floor(opts.intensity ?? 0));
    const shift = Math.min(3, Math.floor((opts.intensity ?? 0) / 2));
    for (let i = 0; i < n; i++) {
      coin(out, i * 0.07, PENTATONIC[i + shift]);
    }
  },
  bossAlarm: (out) => {
    for (let i = 0; i < 3; i++) {
      tone(out, { type: "sawtooth", freq: 220, freqEnd: 330, start: i * 0.35, dur: 0.33, gain: 0.25, filter: { type: "bandpass", freq: 800, q: 2 } });
    }
    tone(out, { type: "sine", freq: 55, start: 0, dur: 1.05, gain: 0.5 });
  },
  levelUp: (out) => {
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    notes.forEach((f, i) => tone(out, { type: "triangle", freq: f, start: i * 0.06, dur: 0.25, gain: 0.25 }));
    tone(out, { type: "square", freq: 392, start: 0.36, dur: 0.6, gain: 0.08 });
    tone(out, { type: "square", freq: 523.25, start: 0.36, dur: 0.6, gain: 0.08 });
    noise(out, { start: 0.36, dur: 0.4, gain: 0.08, filterType: "highpass", freq: 5000 });
  },
  hit: (out) => hit(out),
  critical: (out) => {
    hit(out);
    tone(out, { type: "sawtooth", freq: 880, freqEnd: 300, start: 0, dur: 0.15, gain: 0.25 });
    noise(out, { start: 0.05, dur: 0.22, gain: 0.25, filterType: "highpass", freq: 3000 });
  },
  defeat: (out) => {
    tone(out, { type: "sawtooth", freq: 330, freqEnd: 82, start: 0, dur: 0.9, gain: 0.3, filter: { type: "lowpass", freq: 1200, freqEnd: 150 } });
  },
  uiClick: (out) => tone(out, { type: "triangle", freq: 520, start: 0, dur: 0.03, gain: 0.2, attack: 0.01 }),
  summon: (out) => {
    tone(out, { type: "sine", freq: 110, freqEnd: 440, start: 0, dur: 0.5, gain: 0.25 });
    tone(out, { type: "sawtooth", freq: 110, freqEnd: 440, start: 0, dur: 0.5, gain: 0.1 });
    noise(out, { start: 0, dur: 0.5, gain: 0.1, filterType: "bandpass", freq: 600, q: 0.7 });
  },
  resurrect: (out, opts) => {
    // Rising minor-to-major chord with a low swell. Brighter with higher intensity.
    const bright = Math.min(1, Math.max(0, (opts.intensity ?? 0.5)));
    const chord = [110, 164.81, 196, 246.94, 329.63];
    chord.forEach((f, i) => tone(out, { type: "sine", freq: f, freqEnd: f * 1.5, start: i * 0.09, dur: 0.9, gain: 0.14 + bright * 0.05, attack: 0.05 }));
    tone(out, { type: "sawtooth", freq: 55, freqEnd: 220, start: 0, dur: 0.7, gain: 0.12, filter: { type: "lowpass", freq: 500, freqEnd: 2400 } });
    noise(out, { start: 0.4, dur: 0.5, gain: 0.06 + bright * 0.06, filterType: "highpass", freq: 4000 });
  },
};

export function runSfx(name: SfxName, out: Out, opts: SfxOpts): void {
  switch (name) {
    case "heartbeat":
    case "coin":
    case "coinCombo":
    case "bossAlarm":
    case "levelUp":
    case "hit":
    case "critical":
    case "defeat":
    case "uiClick":
    case "summon":
    case "resurrect":
      SFX_RECIPES[name](out, opts);
      return;
    default:
      assertNever(name);
  }
}
