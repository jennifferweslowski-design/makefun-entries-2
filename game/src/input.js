// Keyboard and mouse input for Turkey Run.
// The game polls this each frame; keys are edge-triggered through
// a small queue so a quick tap is never lost between frames.

import { LANES, VIEW_H } from './config.js';

const queue = [];
const held = new Set();

export function initInput(canvas, onClick) {
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      queue.push(event.code);
      held.add(event.code);
    }
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 960;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    onClick(x, y);
  });
}

export function drainQueue() {
  const out = queue.splice(0, queue.length);
  return out;
}

export function laneIndexFromY(y) {
  let best = 0;
  let bestDist = Infinity;
  LANES.forEach((laneY, i) => {
    const d = Math.abs(y - laneY);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}

export function isHeld(code) {
  return held.has(code);
}
