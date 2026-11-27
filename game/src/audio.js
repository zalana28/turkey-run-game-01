// All sound is synthesised with WebAudio — no audio files, no network.
// A gobble is a burst of low square blips; everything else is a short
// oscillator envelope. The context is created on the first user gesture,
// so the game stays silent (and error-free) until the player interacts.
let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function ensureAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  context = new AudioContextClass();
  return context;
}

function tone({ type = 'sine', from = 440, to = null, seconds = 0.15, gain = 0.12, when = 0 }) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  if (to !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

export function playJump() {
  tone({ type: 'sine', from: 280, to: 620, seconds: 0.16, gain: 0.1 });
}

export function playSlide() {
  tone({ type: 'triangle', from: 300, to: 140, seconds: 0.12, gain: 0.07 });
}

export function playDash() {
  tone({ type: 'sawtooth', from: 180, to: 520, seconds: 0.18, gain: 0.06 });
}

export function playCorn() {
  tone({ type: 'sine', from: 880, to: 880, seconds: 0.07, gain: 0.09 });
  tone({ type: 'sine', from: 1320, to: 1320, seconds: 0.1, gain: 0.09, when: 0.06 });
}

export function playFeather() {
  [660, 880, 1100, 1320].forEach((frequency, index) => {
    tone({ type: 'triangle', from: frequency, seconds: 0.09, gain: 0.08, when: index * 0.07 });
  });
}

export function playHit() {
  tone({ type: 'square', from: 160, to: 60, seconds: 0.25, gain: 0.14 });
  tone({ type: 'sawtooth', from: 90, to: 40, seconds: 0.3, gain: 0.1, when: 0.02 });
}

export function playGobble() {
  // Four quick low blips: gob-bob-bob-ble.
  [0, 0.09, 0.18, 0.3].forEach((when, index) => {
    tone({ type: 'square', from: index === 3 ? 260 : 190, to: 140, seconds: 0.07, gain: 0.09, when });
  });
}

export function playCaught() {
  [392, 330, 262, 196].forEach((frequency, index) => {
    tone({ type: 'triangle', from: frequency, seconds: 0.22, gain: 0.11, when: index * 0.16 });
  });
}

export function playEscaped() {
  [523, 659, 784, 1047, 1319].forEach((frequency, index) => {
    tone({ type: 'triangle', from: frequency, seconds: 0.18, gain: 0.1, when: index * 0.09 });
  });
}

export function playStage() {
  tone({ type: 'sine', from: 523, seconds: 0.1, gain: 0.08 });
  tone({ type: 'sine', from: 784, seconds: 0.14, gain: 0.08, when: 0.09 });
}
