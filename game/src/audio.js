// Tiny WebAudio synth for Turkey Run: every sound is a few
// oscillators shaped in code, so the game ships no audio files.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch (err) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when, slideTo) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

// The turkey's signature gobble: three quick low clucks.
export function gobble() {
  tone(320, 0.09, 'square', 0.10, 0, 210);
  tone(280, 0.09, 'square', 0.10, 0.11, 190);
  tone(360, 0.14, 'square', 0.12, 0.22, 240);
}

export function pickup() {
  tone(660, 0.09, 'sine', 0.12, 0, 990);
  tone(990, 0.12, 'sine', 0.10, 0.07, 1320);
}

export function hop() {
  tone(300, 0.12, 'triangle', 0.08, 0, 520);
}

export function hit() {
  tone(180, 0.25, 'sawtooth', 0.16, 0, 70);
  tone(120, 0.3, 'square', 0.10, 0.05, 55);
}

export function caught() {
  tone(392, 0.22, 'triangle', 0.14, 0, 370);
  tone(311, 0.22, 'triangle', 0.14, 0.2, 290);
  tone(233, 0.45, 'triangle', 0.14, 0.4, 180);
}

export function escaped() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.13, i * 0.13));
}

export function spotted() {
  tone(880, 0.1, 'square', 0.09, 0, 660);
  tone(880, 0.1, 'square', 0.09, 0.14, 660);
}
