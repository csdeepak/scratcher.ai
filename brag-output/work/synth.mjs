// Synthesises the soundtrack: a calm pad and pluck loop under the whole video, soft UI clicks on
// every on-screen click, and a gentle whoosh at each chapter. Writes work/music.wav (44.1 kHz stereo).
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const DIR = import.meta.dirname;
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(DIR, 'timeline.js'), 'utf8'), ctx);
const T = ctx.TIMELINE;

const SR = 44100;
const N = Math.ceil(T.TOTAL * SR);
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const add = (i, l, r = l) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };

const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
// C – G – Am – F, two bars each, voiced low and warm.
const CHORDS = [[48, 55, 60, 64, 67], [43, 55, 59, 62, 67], [45, 57, 60, 64, 69], [41, 53, 57, 60, 65]];
const chordAt = (t) => CHORDS[Math.floor(t / (BAR * 2)) % 4];

// Master envelope: rise in, settle under captions, swell on the end card, fade out.
const master = (t) => Math.min(1, t / 2.5) * Math.min(1, (T.TOTAL - t) / 3.5) * (t > T.END ? 1.15 : 1);

// 1. Pad: detuned saws through a soft one-pole low-pass, crossfaded between chords.
{
  let lpL = 0, lpR = 0;
  const phases = new Float64Array(30);
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const pos = (t / (BAR * 2)) % 1;
    const cur = chordAt(t), next = chordAt(t + BAR * 2);
    const x = pos > 0.9 ? (pos - 0.9) / 0.1 : 0;
    let sL = 0, sR = 0;
    for (const [ci, chord, w] of [[0, cur, 1 - x], [1, next, x]]) {
      if (w <= 0) continue;
      chord.forEach((m, k) => {
        for (const d of [-0.07, 0.07]) {
          const idx = ci * 15 + k * 3 + (d > 0 ? 1 : 0);
          phases[idx] = (phases[idx] + hz(m + d) / SR) % 1;
          const v = (phases[idx] * 2 - 1) * w * 0.05;
          if (d > 0) sR += v; else sL += v;
        }
      });
    }
    const cut = 0.035 + 0.015 * Math.sin(t * 0.4);
    lpL += cut * (sL - lpL);
    lpR += cut * (sR - lpR);
    add(i, lpL * master(t), lpR * master(t));
  }
}

// 2. Pluck arpeggio on eighth notes, from bar 2 on.
{
  const pattern = [0, 2, 3, 4, 3, 2, 1, 2];
  for (let n = 0; ; n++) {
    const t0 = BAR + n * (BEAT / 2);
    if (t0 > T.TOTAL - 2) break;
    if (t0 > T.END && t0 < T.END + 0.6) continue;
    const chord = chordAt(t0);
    const m = chord[pattern[n % 8]] + 12;
    const f = hz(m), pan = 0.5 + 0.3 * Math.sin(n * 0.9);
    const amp = 0.075 * (n % 2 ? 0.7 : 1);
    for (let j = 0; j < SR * 0.6; j++) {
      const t = j / SR;
      const v = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 18)) * Math.exp(-t * 7) * amp * master(t0 + t);
      add(Math.round(t0 * SR) + j, v * (1 - pan) * 1.4, v * pan * 1.4);
    }
  }
}

// 3. Soft kick on beats 1 and 3, a light shaker on the off-beats, from bar 4.
for (let b = 0; ; b++) {
  const t0 = BAR * 4 + b * BEAT;
  if (t0 > T.END - 1) break;
  if (b % 2 === 0) {
    let ph = 0;
    for (let j = 0; j < SR * 0.35; j++) {
      const t = j / SR;
      ph += (45 + 70 * Math.exp(-t * 30)) / SR;
      add(Math.round(t0 * SR) + j, Math.sin(2 * Math.PI * ph) * Math.exp(-t * 9) * 0.16 * master(t0));
    }
  }
  let hp = 0, prev = 0;
  const th = t0 + BEAT / 2;
  for (let j = 0; j < SR * 0.08; j++) {
    const n = rnd();
    hp = 0.9 * (hp + n - prev);
    prev = n;
    const v = hp * Math.exp(-(j / SR) * 60) * 0.025 * master(th);
    add(Math.round(th * SR) + j, v * 0.8, v);
  }
}

// 4. UI clicks: a short, bright tick with a tiny body.
for (const c of T.CLICKS) {
  for (let j = 0; j < SR * 0.06; j++) {
    const t = j / SR;
    const v = (Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 160) * 0.22 + Math.sin(2 * Math.PI * 900 * t) * Math.exp(-t * 90) * 0.18);
    add(Math.round(c * SR) + j, v);
  }
}

// 5. Whoosh into each chapter card (and the end card): band-passed noise swelling over 0.6 s.
for (const at of [...T.CHAPTERS.map((c) => c.at), T.END]) {
  const start = at - 0.45, len = 0.9;
  let lp1 = 0, lp2 = 0;
  for (let j = 0; j < SR * len; j++) {
    const t = j / SR, p = t / len;
    const env = Math.sin(Math.PI * Math.pow(p, 0.8)) ** 2;
    const n = rnd();
    const k = 0.02 + 0.18 * p;
    lp1 += k * (n - lp1);
    lp2 += k * (lp1 - lp2);
    const v = (lp1 - lp2) * env * 0.5;
    add(Math.round(start * SR) + j, v * (1 - p * 0.6), v * (0.4 + p * 0.6));
  }
}

// Write 16-bit WAV with a gentle peak limit.
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.89 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.tanh(L[i] * g) * 32000), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.tanh(R[i] * g) * 32000), 46 + i * 4);
}
fs.writeFileSync(path.join(DIR, 'music.wav'), buf);
console.log('music.wav', (N / SR).toFixed(1), 's, peak', peak.toFixed(3));
