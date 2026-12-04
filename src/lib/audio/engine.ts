/** Low-level Web Audio helpers. Nothing here touches `window` at import time. */

type AudioWindow = typeof window & {
  readonly webkitAudioContext?: typeof AudioContext;
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

export interface Out {
  readonly ctx: AudioContext;
  readonly dest: AudioNode;
}

/** Lazily creates the single AudioContext. Returns null on the server or if unsupported. */
export function getOut(): Out | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const w: AudioWindow = window;
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return null;
    const created = new Ctor();
    const gain = created.createGain();
    gain.gain.value = 0.5;
    const comp = created.createDynamicsCompressor();
    gain.connect(comp);
    comp.connect(created.destination);
    ctx = created;
    master = gain;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return master ? { ctx, dest: master } : null;
}

export interface ToneOpts {
  readonly type: OscillatorType;
  readonly freq: number;
  readonly freqEnd?: number;
  readonly start: number;
  readonly dur: number;
  readonly gain: number;
  readonly attack?: number;
  readonly filter?: { readonly type: BiquadFilterType; readonly freq: number; readonly freqEnd?: number; readonly q?: number };
}

function cleanup(nodes: readonly AudioNode[]): void {
  for (const n of nodes) {
    try {
      n.disconnect();
    } catch {
      /* already disconnected */
    }
  }
}

/** One oscillator voice with an attack/release gain envelope and node cleanup. */
export function tone(out: Out, o: ToneOpts): void {
  const { ctx: c, dest } = out;
  const t = c.currentTime + o.start;
  const attack = o.attack ?? 0.008;
  const osc = c.createOscillator();
  const g = c.createGain();
  const nodes: AudioNode[] = [osc, g];
  osc.type = o.type;
  osc.frequency.setValueAtTime(o.freq, t);
  if (o.freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.freqEnd), t + o.dur);
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(o.gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  let tail: AudioNode = osc;
  if (o.filter) {
    const f = c.createBiquadFilter();
    f.type = o.filter.type;
    f.frequency.setValueAtTime(o.filter.freq, t);
    if (o.filter.freqEnd !== undefined) {
      f.frequency.exponentialRampToValueAtTime(Math.max(1, o.filter.freqEnd), t + o.dur);
    }
    f.Q.value = o.filter.q ?? 1;
    osc.connect(f);
    tail = f;
    nodes.push(f);
  }
  tail.connect(g);
  g.connect(dest);
  osc.onended = () => cleanup(nodes);
  osc.start(t);
  osc.stop(t + o.dur + 0.05);
}

export interface NoiseOpts {
  readonly start: number;
  readonly dur: number;
  readonly gain: number;
  readonly filterType: BiquadFilterType;
  readonly freq: number;
  readonly q?: number;
}

function getNoise(c: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === c.sampleRate) return noiseBuffer;
  const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buf;
  return buf;
}

/** Filtered noise burst with envelope. Audio-only randomness, independent of the game engine. */
export function noise(out: Out, o: NoiseOpts): void {
  const { ctx: c, dest } = out;
  const t = c.currentTime + o.start;
  const src = c.createBufferSource();
  src.buffer = getNoise(c);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = o.filterType;
  f.frequency.value = o.freq;
  f.Q.value = o.q ?? 1;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(o.gain, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.onended = () => cleanup([src, f, g]);
  src.start(t);
  src.stop(t + o.dur + 0.05);
}
