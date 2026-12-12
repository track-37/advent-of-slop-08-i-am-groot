// WebAudio-only sound. No assets, no voices — just clicks, creaks, gasps and
// one chiptune, per the plan's "text + SFX only" decision. Everything is
// synthesised on first use, which also doubles as the gesture unlock.

let actx: AudioContext | null = null;
let muted = false;
let noiseBuf: AudioBuffer | null = null;

export function setMuted(m: boolean): void {
  muted = m;
}

function ac(): AudioContext | null {
  if (muted) return null;
  if (actx === null) {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (Ctor === undefined) return null;
    actx = new Ctor();
  }
  if (actx.state === 'suspended') void actx.resume();
  return actx;
}

function noise(a: AudioContext): AudioBuffer {
  if (noiseBuf === null) {
    noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.5), a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function env(a: AudioContext, t0: number, attack: number, peak: number, dur: number): GainNode {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(a.destination);
  return g;
}

/** Wooden tick for each slot that fills. */
export function clack(): void {
  const a = ac();
  if (a === null) return;
  const t = a.currentTime;
  const src = a.createBufferSource();
  src.buffer = noise(a);
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1700;
  bp.Q.value = 6;
  src.connect(bp).connect(env(a, t, 0.002, 0.22, 0.07));
  src.start(t);
  src.stop(t + 0.08);
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(240, t);
  o.frequency.exponentialRampToValueAtTime(120, t + 0.06);
  o.connect(env(a, t, 0.002, 0.16, 0.07));
  o.start(t);
  o.stop(t + 0.08);
}

/** The matrix refuses: two dead low blips. */
export function buzz(): void {
  const a = ac();
  if (a === null) return;
  const t = a.currentTime;
  for (const [dt, f] of [
    [0, 110],
    [0.12, 92],
  ] as Array<[number, number]>) {
    const o = a.createOscillator();
    o.type = 'square';
    o.frequency.value = f;
    const lp = a.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    o.connect(lp).connect(env(a, t + dt, 0.005, 0.11, 0.1));
    o.start(t + dt);
    o.stop(t + dt + 0.11);
  }
}

/** Groot's voice-ish: a woody descending creak with crackle. */
export function creak(): void {
  const a = ac();
  if (a === null) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(95, t);
  o.frequency.exponentialRampToValueAtTime(52, t + 0.5);
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 700;
  o.connect(lp).connect(env(a, t, 0.03, 0.2, 0.6));
  o.start(t);
  o.stop(t + 0.65);
  const src = a.createBufferSource();
  src.buffer = noise(a);
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 320;
  bp.Q.value = 3;
  src.connect(bp).connect(env(a, t + 0.05, 0.02, 0.1, 0.5));
  src.start(t);
  src.stop(t + 0.6);
}

/** A crew member's gasp: noise sweeping up through a bandpass. */
export function gasp(): void {
  const a = ac();
  if (a === null) return;
  const t = a.currentTime;
  const src = a.createBufferSource();
  src.buffer = noise(a);
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 2;
  bp.frequency.setValueAtTime(420, t);
  bp.frequency.exponentialRampToValueAtTime(1300, t + 0.16);
  src.connect(bp).connect(env(a, t, 0.015, 0.18, 0.22));
  src.start(t);
  src.stop(t + 0.25);
}

/** The ship itself disapproving: low sine + filtered noise. */
export function rumble(): void {
  const a = ac();
  if (a === null) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.value = 46;
  o.connect(env(a, t, 0.05, 0.28, 0.9));
  o.start(t);
  o.stop(t + 1);
  const src = a.createBufferSource();
  src.buffer = noise(a);
  src.loop = true;
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 180;
  src.connect(lp).connect(env(a, t, 0.05, 0.1, 0.9));
  src.start(t);
  src.stop(t + 1);
}

/** Toy squeal, for the troll doll. */
export function squeak(): void {
  const a = ac();
  if (a === null) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(1100, t);
  o.frequency.exponentialRampToValueAtTime(2300, t + 0.08);
  o.frequency.exponentialRampToValueAtTime(1500, t + 0.16);
  o.connect(env(a, t, 0.01, 0.14, 0.18));
  o.start(t);
  o.stop(t + 0.2);
}

/** Four bars of chiptune from the cassette deck. Returns its length in seconds. */
export function jingle(): number {
  const a = ac();
  if (a === null) return 0;
  const t0 = a.currentTime + 0.02;
  const notes = [329.6, 392.0, 440.0, 523.3, 440.0, 392.0, 329.6, 261.6];
  notes.forEach((f, i) => {
    const t = t0 + i * 0.14;
    const o = a.createOscillator();
    o.type = 'square';
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 0.13);
  });
  return notes.length * 0.14 + 0.4;
}