const STORAGE_KEY = "jingg_sound_enabled";

let audioCtx = null;
const listeners = new Set();

function isReducedMotion() {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

export function isSoundEnabled() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSoundEnabled(enabled) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  listeners.forEach((cb) => cb(Boolean(enabled)));
}

export function subscribeSound(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getContext() {
  if (typeof window === "undefined") return null;
  if (!isSoundEnabled() || isReducedMotion()) return null;

  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({
  type = "sine",
  freqStart = 640,
  freqEnd = 420,
  duration = 0.045,
  gainPeak = 0.045,
  filterFreq = 2400,
  delay = 0,
}) {
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Ignore transient Web Audio errors
  }
}

export function playTick() {
  playTone({
    type: "triangle",
    freqStart: 920,
    freqEnd: 540,
    duration: 0.032,
    gainPeak: 0.035,
    filterFreq: 2600,
  });
}

export function playToggle() {
  playTone({
    type: "sine",
    freqStart: 520,
    freqEnd: 780,
    duration: 0.055,
    gainPeak: 0.04,
    filterFreq: 2200,
  });
}

export function playCharge(progress = 0) {
  const clamped = Math.max(0, Math.min(1, progress));
  const freq = 240 + clamped * 520;
  playTone({
    type: "triangle",
    freqStart: freq,
    freqEnd: freq * 1.06,
    duration: 0.045,
    gainPeak: 0.025 + clamped * 0.015,
    filterFreq: 1600 + clamped * 1200,
  });
}

export function playDeploySuccess() {
  playTone({
    type: "sine",
    freqStart: 523.25, // C5
    freqEnd: 523.25,
    duration: 0.11,
    gainPeak: 0.045,
    filterFreq: 2800,
    delay: 0,
  });
  playTone({
    type: "sine",
    freqStart: 659.25, // E5
    freqEnd: 659.25,
    duration: 0.12,
    gainPeak: 0.045,
    filterFreq: 3000,
    delay: 0.075,
  });
  playTone({
    type: "triangle",
    freqStart: 783.99, // G5
    freqEnd: 783.99,
    duration: 0.22,
    gainPeak: 0.05,
    filterFreq: 3200,
    delay: 0.15,
  });
}

export function toggleSound() {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  if (next) {
    playToggle();
  }
  return next;
}
