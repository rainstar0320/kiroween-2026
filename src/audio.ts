// Blood Moon SFX engine. Pure Web Audio synthesis: no files, no constant drone.
// SFX are on by default but only sound after the first user gesture (browser rule).
// The optional wind pad is soft filtered noise, off by default.
import type { Regime } from './engine/strategy';

export type Sfx = 'soft' | 'tick' | 'harp' | 'chains' | 'bell' | 'glass' | 'coin' | 'gong' | 'seal';

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let sfxOn = true;
let windNodes: { src: AudioBufferSourceNode; gain: GainNode; lfo: OscillatorNode } | null = null;
const lastPlay: Partial<Record<Sfx, number>> = {};

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    out = ctx.createGain();
    out.gain.value = 0.55;
    out.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call from a user gesture to unlock audio. */
export function unlockAudio(): void {
  ac();
}

export function setSfxEnabled(on: boolean): void {
  sfxOn = on;
}

// ---------- building blocks ----------

function tone(freq: number, start: number, dur: number, peak: number, type: OscillatorType = 'sine', attack = 0.004, detune = 0) {
  const c = ctx!;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(out!);
  o.start(start);
  o.stop(start + dur + 0.05);
  return o;
}

let noiseBuf: AudioBuffer | null = null;
function noise(): AudioBuffer {
  if (!noiseBuf) {
    const c = ctx!;
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function burst(start: number, dur: number, peak: number, filterType: BiquadFilterType, freq: number, q = 1) {
  const c = ctx!;
  const s = c.createBufferSource();
  s.buffer = noise();
  const f = c.createBiquadFilter();
  f.type = filterType;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  s.connect(f).connect(g).connect(out!);
  s.start(start, Math.random() * 1.5, dur + 0.05);
}

// ---------- the sounds ----------

const SOUNDS: Record<Sfx, (t: number) => void> = {
  // Soft slider detent: one quiet glassy partial.
  soft(t) {
    tone(1975, t, 0.05, 0.025);
  },
  // Crystal tap: two bright partials + a tiny parchment rustle.
  tick(t) {
    tone(2637, t, 0.09, 0.08);
    tone(3951, t, 0.06, 0.04);
    burst(t, 0.03, 0.05, 'highpass', 5000);
  },
  // Plucked harp: A minor add9 arpeggio with fast attack, warm decay.
  harp(t) {
    [220, 261.63, 329.63, 440, 493.88, 659.25].forEach((f, i) => {
      const s = t + i * 0.045;
      tone(f, s, 1.6, 0.11, 'triangle', 0.003);
      tone(f * 2, s, 0.5, 0.03, 'sine', 0.002);
    });
  },
  // Iron chain rattle, then a heavy padlock clank.
  chains(t) {
    for (let i = 0; i < 14; i++) {
      const s = t + i * 0.035 + Math.random() * 0.02;
      burst(s, 0.05, 0.22, 'bandpass', 2500 + Math.random() * 3500, 6);
      tone(1800 + Math.random() * 1600, s, 0.07, 0.03, 'square');
    }
    const k = t + 0.6;
    [520, 1130, 1790, 2430, 3170].forEach((f, i) => tone(f, k, 0.7 - i * 0.08, 0.16 / (i + 1), 'sine', 0.002));
    tone(140, k, 0.25, 0.4, 'sine', 0.002).frequency.exponentialRampToValueAtTime(55, k + 0.22);
    burst(k, 0.12, 0.35, 'lowpass', 900);
  },
  // Cathedral bell: church-bell partials, long low decay, no sustained hum.
  bell(t) {
    const f0 = 196;
    const parts: [number, number, number][] = [
      [0.5, 0.18, 4.5],
      [1, 0.22, 3.8],
      [1.19, 0.12, 3.0],
      [1.5, 0.08, 2.6],
      [2, 0.1, 2.2],
      [2.52, 0.05, 1.6],
      [3.01, 0.035, 1.2],
    ];
    for (const [r, a, d] of parts) tone(f0 * r, t, d, a, 'sine', 0.006, Math.random() * 6 - 3);
    burst(t, 0.06, 0.08, 'bandpass', 1800, 2);
  },
  // Glass harp shimmer: high partials with gentle swell and vibrato.
  glass(t) {
    [1318.5, 1760, 2093, 2637].forEach((f, i) => {
      const s = t + i * 0.08;
      const o = tone(f, s, 2.0, 0.05, 'sine', 0.08);
      const lfo = ctx!.createOscillator();
      const lg = ctx!.createGain();
      lfo.frequency.value = 5.5;
      lg.gain.value = 6;
      lfo.connect(lg).connect(o.frequency);
      lfo.start(s);
      lfo.stop(s + 2.1);
    });
  },
  // Gold coin clink: two quick inharmonic strikes.
  coin(t) {
    for (const s of [t, t + 0.075]) {
      [4186, 5274, 6645, 8372].forEach((f, i) => tone(f, s, 0.32 - i * 0.05, 0.07 / (i + 1), 'sine', 0.001));
    }
    burst(t, 0.02, 0.06, 'highpass', 7000);
  },
  // Obsidian gong: slow swell, inharmonic low partials, slight pitch sag.
  gong(t) {
    [82, 123, 167, 231, 305, 412].forEach((f, i) => {
      const o = tone(f, t, 3.6 - i * 0.35, 0.2 / (1 + i * 0.6), 'sine', 0.06);
      o.frequency.exponentialRampToValueAtTime(f * 0.97, t + 3);
    });
    burst(t, 0.4, 0.06, 'lowpass', 400);
  },
  // Wax stamp thud + arcane D minor chord.
  seal(t) {
    tone(150, t, 0.22, 0.5, 'sine', 0.002).frequency.exponentialRampToValueAtTime(45, t + 0.2);
    burst(t, 0.09, 0.3, 'lowpass', 700);
    [293.66, 349.23, 440, 587.33, 880].forEach((f, i) => tone(f, t + 0.14 + i * 0.03, 1.8, 0.07, 'sine', 0.02));
  },
};

export function play(s: Sfx): void {
  if (!sfxOn) return;
  const c = ac();
  if (!c || !out) return;
  if (c.state !== 'running') {
    void c.resume().then(() => {
      if (c.state === 'running') SOUNDS[s](c.currentTime + 0.01);
    });
    return;
  }
  const now = c.currentTime;
  const gap = s === 'tick' ? 0.03 : s === 'soft' ? 0.09 : 0.35;
  if ((lastPlay[s] ?? -1) > now - gap) return;
  lastPlay[s] = now;
  SOUNDS[s](now + 0.01);
}

export const REGIME_SFX: Record<Regime, Sfx> = {
  BLOOD_MOON: 'bell',
  TWILIGHT: 'glass',
  WANING: 'glass',
  SILENT: 'glass',
  FOMO_CURSE: 'chains',
};

/** Soft airy wind: band-passed noise with a slow filter sweep. */
export function setWind(on: boolean): void {
  const c = ac();
  if (!c || !out) return;
  if (on && !windNodes) {
    const src = c.createBufferSource();
    src.buffer = noise();
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 520;
    f.Q.value = 0.8;
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = 0.07;
    lg.gain.value = 300;
    lfo.connect(lg).connect(f.frequency);
    const gain = c.createGain();
    gain.gain.value = 0.0001;
    gain.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 2.5);
    src.connect(f).connect(gain).connect(out);
    src.start();
    lfo.start();
    windNodes = { src, gain, lfo };
  } else if (!on && windNodes) {
    const w = windNodes;
    windNodes = null;
    w.gain.gain.cancelScheduledValues(c.currentTime);
    w.gain.gain.setValueAtTime(Math.max(w.gain.gain.value, 0.0001), c.currentTime);
    w.gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.2);
    w.src.stop(c.currentTime + 1.3);
    w.lfo.stop(c.currentTime + 1.3);
  }
}
