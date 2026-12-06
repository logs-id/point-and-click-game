// Synthesized WebAudio only: no audio files, no network. Every sound is a short
// oscillator envelope built on the first user gesture (browsers need one).
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  step() { tone(180, 0.05, 'sine', 0.05); },
  pickup() { tone(523, 0.1, 'triangle', 0.14); tone(784, 0.14, 'triangle', 0.14, 0.08); },
  unlock() { tone(392, 0.1, 'square', 0.08); tone(587, 0.16, 'square', 0.08, 0.09); },
  denied() { tone(220, 0.16, 'sawtooth', 0.06); },
  talk() { tone(440, 0.08, 'sine', 0.08); tone(554, 0.08, 'sine', 0.08, 0.07); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, i * 0.12));
  },
};
