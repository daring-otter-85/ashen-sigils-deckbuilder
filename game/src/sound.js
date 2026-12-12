// Tiny WebAudio synth for Ashen Sigils: no audio assets, every sound is
// an oscillator envelope. A soft ember-crackle ambience underlies play,
// and each action (card, hit, block, coin, death) has its own voice.

let ctx = null;
let master = null;
let muted = false;
let ambienceStarted = false;

/** Create the audio graph on first user gesture (browser policy). */
export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  // A gentle limiter keeps stacked hits and ambience from clipping.
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.ratio.value = 8;
  master.connect(limiter).connect(ctx.destination);
  startAmbience();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

/** One enveloped oscillator note. */
function tone({ freq = 440, end = null, type = 'sine', dur = 0.18, gain = 0.2, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Filtered noise burst, for hits and fire. */
function noise({ dur = 0.15, gain = 0.2, freq = 1200, delay = 0, q = 0.8 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ctx.createGain();
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(env).connect(master);
  src.start(t0);
}

/** Low fire rumble: looped brown-ish noise through a slow LFO. */
function startAmbience() {
  if (!ctx || ambienceStarted) return;
  ambienceStarted = true;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

// Named voices the game calls -------------------------------------------------

export const sfx = {
  cardPlay() {
    noise({ dur: 0.09, gain: 0.12, freq: 2400 });
    tone({ freq: 620, end: 880, type: 'triangle', dur: 0.1, gain: 0.08 });
  },
  attack() {
    noise({ dur: 0.14, gain: 0.22, freq: 900 });
    tone({ freq: 220, end: 70, type: 'sawtooth', dur: 0.16, gain: 0.14 });
  },
  heavyHit() {
    noise({ dur: 0.28, gain: 0.3, freq: 500 });
    tone({ freq: 140, end: 45, type: 'square', dur: 0.3, gain: 0.18 });
  },
  block() {
    tone({ freq: 340, end: 260, type: 'triangle', dur: 0.12, gain: 0.14 });
    noise({ dur: 0.06, gain: 0.08, freq: 3200 });
  },
  hurt() {
    tone({ freq: 300, end: 130, type: 'sawtooth', dur: 0.2, gain: 0.16 });
  },
  burn() {
    noise({ dur: 0.3, gain: 0.16, freq: 1600, q: 0.5 });
  },
  coin() {
    tone({ freq: 1320, type: 'sine', dur: 0.09, gain: 0.1 });
    tone({ freq: 1760, type: 'sine', dur: 0.14, gain: 0.1, delay: 0.07 });
  },
  draft() {
    tone({ freq: 523, type: 'triangle', dur: 0.14, gain: 0.12 });
    tone({ freq: 784, type: 'triangle', dur: 0.2, gain: 0.12, delay: 0.09 });
  },
  relic() {
    [392, 523, 659, 784].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.22, gain: 0.11, delay: i * 0.09 }));
  },
  enemyDeath() {
    tone({ freq: 480, end: 60, type: 'sawtooth', dur: 0.45, gain: 0.16 });
    noise({ dur: 0.4, gain: 0.18, freq: 700 });
  },
  turnStart() {
    tone({ freq: 440, end: 554, type: 'sine', dur: 0.12, gain: 0.07 });
  },
  denied() {
    tone({ freq: 160, type: 'square', dur: 0.1, gain: 0.08 });
  },
  victory() {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.34, gain: 0.13, delay: i * 0.13 }));
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.4, gain: 0.13, delay: i * 0.17 }));
  },
};
