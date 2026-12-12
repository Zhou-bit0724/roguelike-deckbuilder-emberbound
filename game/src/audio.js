// Tiny WebAudio synth: every sound is generated, no audio files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = gain;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}
export const sfx = {
  play() { tone(520, 0.09, 'triangle', 0.08, 780); },
  hit() { noise(0.14, 0.16); tone(160, 0.16, 'square', 0.07, 70); },
  bigHit() { noise(0.24, 0.22); tone(110, 0.3, 'square', 0.1, 45); },
  block() { tone(300, 0.12, 'triangle', 0.1, 420); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, 110); },
  draw() { noise(0.06, 0.04); },
  coin() { tone(990, 0.09, 'sine', 0.09); tone(1320, 0.14, 'sine', 0.09, null, 0.07); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.17)); },
  turn() { tone(440, 0.08, 'sine', 0.05, 550); },
};
