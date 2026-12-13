// Tiny generative lofi engine (WebAudio). No audio files: warm pads, soft plucks
// and a lazy beat are synthesised live, so the "records" cost nothing to ship.

export interface LofiSpec {
  bpm: number;
  chords: number[][]; // MIDI notes, one array per bar
  pad?: OscillatorType; // chord timbre
  lead?: OscillatorType; // melody timbre
  melody?: number[]; // one bar of eighth notes: chord-tone index, -1 rests
  drums?: "boom" | "half" | "brush" | "bounce" | "none";
  bass?: boolean;
  rain?: boolean;
  swing?: number; // how late the off-beats land, 0..0.3
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bus: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let crackle: AudioBufferSourceNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let nextTime = 0;
let step = 0;
let spec: LofiSpec | null = null;
let volume = 0.7;

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);

function ensure() {
  // iOS/Safari can silently close a context after the tab backgrounds for a
  // while; reusing a dead context would mean every call below is a silent
  // no-op, so a closed one needs to be thrown away and rebuilt.
  if (ctx && ctx.state === "closed") {
    ctx = null;
    master = null;
    noiseBuf = null;
  }
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = volume;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3400;
    master.connect(lp);
    lp.connect(ctx.destination);
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

function tone(freq: number, t: number, dur: number, type: OscillatorType, gain: number) {
  if (!ctx || !bus) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  if (type === "sawtooth" || type === "square") gain *= 0.3; // much brighter than sine
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(bus);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function kick(t: number) {
  if (!ctx || !bus) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(130, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g);
  g.connect(bus);
  o.start(t);
  o.stop(t + 0.25);
}

function noiseHit(t: number, dur: number, gain: number, hp: number) {
  if (!ctx || !bus || !noiseBuf) return;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = hp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(bus);
  s.start(t, Math.random());
  s.stop(t + dur + 0.02);
}

const DRUMS = {
  boom: { kick: [0, 5], snare: [4], hat: [1, 3, 5, 7] },
  half: { kick: [0], snare: [4], hat: [2, 6] },
  brush: { kick: [], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7] },
  bounce: { kick: [0, 3, 6], snare: [4], hat: [1, 2, 3, 5, 7] },
  none: { kick: [], snare: [], hat: [] },
} as Record<string, { kick: number[]; snare: number[]; hat: number[] }>;

function playStep(n: number, t: number) {
  if (!spec) return;
  const barSec = (60 / spec.bpm) * 4;
  const inBar = n % 8;
  const bar = Math.floor(n / 8);
  const chord = spec.chords[bar % spec.chords.length];
  const melody = spec.melody ?? [0, -1, 2, 3, -1, 1, -1, 2];
  const drums = DRUMS[spec.drums ?? "boom"];

  if (inBar === 0) chord.forEach((m, i) => tone(mtof(m), t, barSec * 1.05, spec!.pad ?? "triangle", 0.085 - i * 0.008));
  // every other phrase the melody answers an octave higher
  const note = melody[inBar];
  if (note >= 0) tone(mtof(chord[note % chord.length] + (bar % 8 < 4 ? 12 : 24)), t, 0.5, spec.lead ?? "sine", bar % 8 < 4 ? 0.12 : 0.08);
  if (spec.bass && (inBar === 0 || inBar === 3 || inBar === 6)) tone(mtof(chord[0] - 12), t, 0.55, "sine", 0.24);
  if (drums.kick.includes(inBar)) kick(t);
  if (drums.snare.includes(inBar)) noiseHit(t, spec.drums === "brush" ? 0.22 : 0.12, spec.drums === "brush" ? 0.07 : 0.16, 1500);
  if (drums.hat.includes(inBar)) noiseHit(t, 0.04, spec.drums === "brush" ? 0.022 : 0.05, 7000);
}

function schedule() {
  if (!ctx || !spec) return;
  const eighth = 60 / spec.bpm / 2;
  while (nextTime < ctx.currentTime + 0.35) {
    // lazy swing on the off-beats
    playStep(step, nextTime + (step % 2 ? eighth * (spec.swing ?? 0.18) : 0));
    nextTime += eighth;
    step += 1;
  }
}

export const lofi = {
  async start(s: LofiSpec) {
    const context = ensure();
    const resumed = context.state === "running" ? undefined : context.resume();
    if (!master) return;
    this.stop();
    spec = s;
    bus = context.createGain();
    bus.gain.value = 1;
    bus.connect(master);
    // vinyl crackle
    if (noiseBuf) {
      const c = context.createBufferSource();
      crackle = c;
      c.buffer = noiseBuf;
      c.loop = true;
      const f = context.createBiquadFilter();
      // rain is the same noise, darker and much louder than vinyl crackle
      f.type = spec.rain ? "lowpass" : "bandpass";
      f.frequency.value = spec.rain ? 1400 : 3000;
      const g = context.createGain();
      g.gain.value = spec.rain ? 0.05 : 0.012;
      c.connect(f);
      f.connect(g);
      g.connect(bus);
      c.start();
    }
    nextTime = context.currentTime + 0.1;
    step = 0;
    timer = setInterval(schedule, 100);
    schedule();
    await resumed;
    // Some browsers resolve resume() without ever leaving "suspended" when
    // playback wasn't triggered by a direct user gesture — surface that as
    // a real failure instead of silently playing nothing.
    if (context.state !== "running") throw new Error("audio-context-suspended");
  },
  stop() {
    if (timer) clearInterval(timer);
    timer = null;
    if (ctx && bus) {
      const old = bus;
      old.gain.cancelScheduledValues(ctx.currentTime);
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      const source = crackle;
      source?.stop(ctx.currentTime + 0.25);
      setTimeout(() => old.disconnect(), 400);
    }
    bus = null;
    crackle = null;
  },
  setVolume(v: number) {
    volume = v;
    if (master) master.gain.value = v;
  },
};
