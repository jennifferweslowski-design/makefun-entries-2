// The turkey: our hero, drawn from canvas shapes, with its run
// cycle, lane switching and the little hop that clears a knife.

import { LANES, TURKEY_X, GROUND_Y } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    lane: 1,
    y: LANES[1],
    targetY: LANES[1],
    hopT: 0,
    hopHeight: 0,
    runPhase: 0,
    blink: 0,
    invulnerableT: 0,
  };
}

export function turkeyHop(turkey) {
  if (turkey.hopT > 0) return false;
  turkey.hopT = 0.42;
  return true;
}

export function turkeySwitchLane(turkey, dir) {
  const next = Math.max(0, Math.min(2, turkey.lane + dir));
  if (next === turkey.lane) return false;
  turkey.lane = next;
  turkey.targetY = LANES[next];
  return true;
}

export function turkeyGoToLane(turkey, lane) {
  if (lane === turkey.lane) return false;
  turkey.lane = lane;
  turkey.targetY = LANES[lane];
  return true;
}

export function updateTurkey(turkey, dt, running) {
  if (running) turkey.runPhase += dt * 11;
  const dy = turkey.targetY - turkey.y;
  turkey.y += dy * Math.min(1, dt * 14);
  if (turkey.hopT > 0) {
    turkey.hopT -= dt;
    const p = 1 - Math.max(0, turkey.hopT) / 0.42;
    turkey.hopHeight = Math.sin(p * Math.PI) * 74;
  } else {
    turkey.hopHeight = 0;
  }
  if (turkey.blink > 0) turkey.blink -= dt;
  if (turkey.invulnerableT > 0) turkey.invulnerableT -= dt;
}

export function turkeyBox(turkey) {
  const top = turkey.y - turkey.hopHeight;
  return { x: turkey.x - 26, y: top - 52, w: 56, h: 62 };
}

export function drawTurkey(ctx, turkey) {
  const bob = Math.sin(turkey.runPhase) * 3;
  const y = turkey.y - turkey.hopHeight + bob;
  const x = turkey.x;
  const flicker = turkey.invulnerableT > 0 && Math.floor(turkey.invulnerableT * 12) % 2 === 0;
  if (flicker) ctx.globalAlpha = 0.35;

  // Shadow on the ground, shrinking as the hop rises.
  const shrink = 1 - Math.min(0.5, turkey.hopHeight / 160);
  ctx.fillStyle = 'rgba(60, 30, 5, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 22, 30 * shrink, 7 * shrink, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tail feathers, fanned out behind.
  ctx.save();
  ctx.translate(x - 18, y - 18);
  const featherColors = ['#b5541a', '#d97b2b', '#8a3b12', '#e8a33d', '#b5541a'];
  featherColors.forEach((color, i) => {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Body: a plump brown oval.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a28';
  ctx.beginPath();
  ctx.ellipse(x + 4, y - 12, 22, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping with the run cycle.
  const flap = Math.sin(turkey.runPhase * 2) * 6;
  ctx.fillStyle = '#a06830';
  ctx.beginPath();
  ctx.ellipse(x - 4, y - 10 + flap * 0.4, 18, 11, -0.4 + flap * 0.02, 0, Math.PI * 2);
  ctx.fill();

  // Legs, alternating with the run cycle.
  const legSwing = Math.sin(turkey.runPhase) * 9;
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 14);
  ctx.lineTo(x - 10 + legSwing, y + 26);
  ctx.moveTo(x + 8, y + 14);
  ctx.lineTo(x + 12 - legSwing, y + 26);
  ctx.stroke();

  // Neck and head.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(x + 20, y - 34, 8, 16, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.arc(x + 26, y - 50, 13, 0, Math.PI * 2);
  ctx.fill();

  // Beak, wattle and bright eye.
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(x + 36, y - 52);
  ctx.lineTo(x + 48, y - 48);
  ctx.lineTo(x + 36, y - 45);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(x + 33, y - 40, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + 29, y - 54, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1206';
  ctx.beginPath();
  ctx.arc(x + 30, y - 54, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
}
