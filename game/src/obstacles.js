// Hazards and pickups: the hot oven, the carving knife and the
// corn the turkey gobbles for points. Spawning, movement,
// drawing and collision all live here.

import { LANES, VIEW_W, GROUND_Y } from './config.js';

export function createField() {
  return {
    items: [],
    spawnT: 0.6,
    passed: 0,
  };
}

function randomLane() {
  return Math.floor(Math.random() * 3);
}

function spawnItem(field, distance) {
  const roll = Math.random();
  const x = VIEW_W + 60;
  if (roll < 0.34) {
    // A corn snack, sometimes a little row of them.
    const lane = randomLane();
    field.items.push({ kind: 'corn', x, lane, y: LANES[lane], got: false });
    if (Math.random() < 0.5) {
      field.items.push({ kind: 'corn', x: x + 70, lane, y: LANES[lane], got: false });
    }
  } else if (roll < 0.62) {
    // The oven: blocks a whole lane, must be dodged, never jumped.
    const lane = randomLane();
    field.items.push({ kind: 'oven', x, lane, y: LANES[lane], w: 62, h: 74, hit: false });
  } else if (roll < 0.86) {
    // The carving knife: low and glinting. Hop over it, or switch lanes.
    const lane = randomLane();
    field.items.push({ kind: 'knife', x, lane, y: LANES[lane], w: 66, h: 30, hit: false });
    if (distance > 1500 && Math.random() < 0.4) {
      const lane2 = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
      field.items.push({ kind: 'knife', x: x + 90, lane: lane2, y: LANES[lane2], w: 66, h: 30, hit: false });
    }
  } else {
    // A hay bale: tall, jump it or go around.
    const lane = randomLane();
    field.items.push({ kind: 'hay', x, lane, y: LANES[lane], w: 54, h: 58, hit: false });
  }
}

export function updateField(field, dt, speed, distance) {
  field.spawnT -= dt;
  const gap = Math.max(0.55, 1.15 - distance / 4500);
  if (field.spawnT <= 0) {
    spawnItem(field, distance);
    field.spawnT = gap + Math.random() * 0.5;
  }
  for (const item of field.items) {
    item.x -= speed * dt;
  }
  field.items = field.items.filter((item) => item.x > -120);
}

export function itemBox(item) {
  if (item.kind === 'corn') return { x: item.x - 14, y: item.y - 16, w: 28, h: 32 };
  if (item.kind === 'oven') return { x: item.x - 30, y: item.y - 62, w: 60, h: 72 };
  if (item.kind === 'knife') return { x: item.x - 32, y: item.y - 14, w: 64, h: 18 };
  return { x: item.x - 26, y: item.y - 52, w: 52, h: 62 };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function drawCorn(ctx, item, time) {
  const bob = Math.sin(time * 5 + item.x * 0.02) * 3;
  ctx.save();
  ctx.translate(item.x, item.y - 10 + bob);
  ctx.fillStyle = '#2f7a2e';
  ctx.beginPath();
  ctx.ellipse(-8, -14, 5, 12, -0.4, 0, Math.PI * 2);
  ctx.ellipse(8, -14, 5, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let r = -1; r <= 1; r++) {
    ctx.fillRect(-7, r * 8, 14, 2);
  }
  ctx.restore();
}

function drawOven(ctx, item) {
  const x = item.x;
  const y = item.y;
  ctx.fillStyle = 'rgba(60, 30, 5, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 22, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body of the oven, glowing hot inside.
  ctx.fillStyle = '#3a3a3f';
  ctx.fillRect(x - 30, y - 62, 60, 72);
  ctx.fillStyle = '#55555c';
  ctx.fillRect(x - 30, y - 62, 60, 10);
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(x - 22, y - 44, 44, 30);
  ctx.fillStyle = '#ffd23d';
  ctx.fillRect(x - 16, y - 38, 32, 18);
  // Little legs and a warning dial.
  ctx.fillStyle = '#222226';
  ctx.fillRect(x - 26, y + 10, 8, 12);
  ctx.fillRect(x + 18, y + 10, 8, 12);
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(x + 18, y - 54, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d23b2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 54);
  ctx.lineTo(x + 22, y - 58);
  ctx.stroke();
  // Heat shimmer lines above the door.
  ctx.strokeStyle = 'rgba(255, 122, 26, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 70);
  ctx.quadraticCurveTo(x - 8, y - 78, x - 12, y - 86);
  ctx.moveTo(x + 10, y - 70);
  ctx.quadraticCurveTo(x + 14, y - 78, x + 10, y - 86);
  ctx.stroke();
}

function drawKnife(ctx, item, time) {
  const x = item.x;
  const y = item.y;
  const glint = 0.5 + Math.sin(time * 6 + item.x * 0.05) * 0.5;
  ctx.fillStyle = 'rgba(60, 30, 5, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 22, 32, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Blade, sweeping low across the lane.
  ctx.save();
  ctx.translate(x, y - 8);
  ctx.rotate(-0.08);
  ctx.fillStyle = `rgba(230, 236, 240, ${0.75 + glint * 0.25})`;
  ctx.beginPath();
  ctx.moveTo(-32, -6);
  ctx.lineTo(26, -6);
  ctx.lineTo(34, 0);
  ctx.lineTo(26, 6);
  ctx.lineTo(-32, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a28';
  ctx.fillRect(-40, -7, 12, 14);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-20, -4, 34, 2);
  ctx.restore();
}

function drawHay(ctx, item) {
  const x = item.x;
  const y = item.y;
  ctx.fillStyle = 'rgba(60, 30, 5, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 22, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  ctx.beginPath();
  ctx.ellipse(x, y - 26, 26, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67c1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y - 26, 18, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(x, y - 26, 10, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a6d12';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 40);
  ctx.lineTo(x - 26, y - 48);
  ctx.moveTo(x + 18, y - 42);
  ctx.lineTo(x + 26, y - 50);
  ctx.stroke();
}

export function drawField(ctx, field, time) {
  for (const item of field.items) {
    if (item.kind === 'corn') drawCorn(ctx, item, time);
    else if (item.kind === 'oven') drawOven(ctx, item);
    else if (item.kind === 'knife') drawKnife(ctx, item, time);
    else drawHay(ctx, item);
  }
}
