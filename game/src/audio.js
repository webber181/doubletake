// WebAudio sound synthesizer. Lazy-unlocked on first user gesture; zero external assets.
let ctx = null;
let muted = false;

export const isMuted = () => muted;

export function setMuted(v) {
  muted = !!v;
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Call inside a pointer/key handler to unlock AudioContext cleanly. */
export function unlock() {
  if (muted) return null;
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(c, freq, start, dur, type = 'sine', gain = 0.14, freqEnd = null) {
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (freqEnd != null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + dur);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.014);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

/** Rising crystalline arpeggio that pitches up with combo streak. */
export function playFind(streak = 1) {
  const c = unlock();
  if (!c) return;
  const now = c.currentTime;
  const semi = Math.min(streak - 1, 7);
  const root = 523.25 * Math.pow(2, semi / 12); // C5 upward
  [1, 1.25, 1.5, 2].forEach((ratio, i) => {
    tone(c, root * ratio, now + i * 0.055, 0.24, 'triangle', 0.13);
    tone(c, root * ratio * 2, now + i * 0.055, 0.14, 'sine', 0.045);
  });
}

/** Subtle low wooden/sawtooth buzz for a wrong click. */
export function playMiss() {
  const c = unlock();
  if (!c) return;
  const now = c.currentTime;
  tone(c, 165, now, 0.16, 'sawtooth', 0.09, 118);
  tone(c, 124, now + 0.04, 0.18, 'triangle', 0.1, 92);
}

/** Gentle shimmering chord for a hint pulse. */
export function playHint() {
  const c = unlock();
  if (!c) return;
  const now = c.currentTime;
  [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => {
    tone(c, f, now + i * 0.045, 0.38, 'sine', 0.075);
  });
}

/** Warm celebratory fanfare on scene or campaign completion. */
export function playComplete() {
  const c = unlock();
  if (!c) return;
  const now = c.currentTime;
  const notes = [
    [523.25, 0.0, 0.22],
    [659.25, 0.1, 0.22],
    [783.99, 0.2, 0.24],
    [1046.5, 0.32, 0.55],
    [783.99, 0.32, 0.45],
    [659.25, 0.32, 0.45],
  ];
  for (const [f, t, d] of notes) {
    tone(c, f, now + t, d, 'triangle', 0.12);
    tone(c, f * 2, now + t, d * 0.7, 'sine', 0.04);
  }
}

/** Crisp subtle tap for UI buttons and keyboard navigation. */
export function playClick() {
  const c = unlock();
  if (!c) return;
  const now = c.currentTime;
  tone(c, 720, now, 0.045, 'triangle', 0.06, 480);
}
