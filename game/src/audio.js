// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// Sounds only start after a user gesture, so autoplay policies stay happy.
let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  play()    { tone(520, 0.12, 'triangle', 0.10, 780); },
  hit()     { tone(180, 0.16, 'sawtooth', 0.10, 70); tone(90, 0.2, 'square', 0.06, 50); },
  block()   { tone(300, 0.14, 'triangle', 0.10, 420); },
  hurt()    { tone(140, 0.25, 'sawtooth', 0.12, 60); },
  draw()    { tone(700, 0.07, 'sine', 0.05, 980); },
  coin()    { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.14, 'square', 0.05, null, 0.07); },
  reward()  { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, null, i * 0.09)); },
  death()   { tone(320, 0.7, 'triangle', 0.12, 55); },
  victory() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.10, null, i * 0.13)); },
  bell()    { tone(196, 1.1, 'sine', 0.16); tone(294, 0.9, 'sine', 0.08); tone(98, 1.3, 'sine', 0.12); },
  click()   { tone(840, 0.05, 'sine', 0.04); },
  shop()    { tone(988, 0.1, 'triangle', 0.07); tone(1318, 0.16, 'triangle', 0.07, null, 0.08); },
};
