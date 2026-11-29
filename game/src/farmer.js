// Farmer Gus: the pursuer. He runs behind the turkey, closes in
// every time the turkey is hit, and drifts back when the turkey
// runs clean. If he ever reaches the turkey, dinner is served.

import { LANES, GROUND_Y, FARMER_START_GAP, FARMER_CLOSE_GAP } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    y: LANES[1],
    targetY: LANES[1],
    runPhase: 0,
    angry: 0,
    lunge: 0,
  };
}

export function farmerLunge(farmer, amount) {
  farmer.gap = Math.max(FARMER_CLOSE_GAP, farmer.gap - amount);
  farmer.lunge = 0.35;
  farmer.angry = 1.2;
}

export function farmerRecover(farmer, amount) {
  farmer.gap = Math.min(FARMER_START_GAP, farmer.gap + amount);
}

export function updateFarmer(farmer, turkey, dt, running) {
  if (running) farmer.runPhase += dt * 10;
  farmer.targetY = turkey.y;
  const dy = farmer.targetY - farmer.y;
  farmer.y += dy * Math.min(1, dt * 6);
  if (farmer.lunge > 0) farmer.lunge -= dt;
  if (farmer.angry > 0) farmer.angry -= dt;
  // Slowly creeps closer the longer the run goes, so dawdling hurts.
  if (running) farmer.gap = Math.max(FARMER_CLOSE_GAP + 14, farmer.gap - dt * 0.9);
}

export function farmerCaught(farmer) {
  return farmer.gap <= FARMER_CLOSE_GAP + 2;
}

export function drawFarmer(ctx, farmer, turkey) {
  const x = turkey.x - farmer.gap - 40;
  const y = farmer.y + Math.sin(farmer.runPhase) * 2;
  const lungeX = farmer.lunge > 0 ? Math.sin(farmer.lunge * 20) * 5 : 0;

  // Shadow.
  ctx.fillStyle = 'rgba(60, 30, 5, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 22, 32, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs pumping.
  const swing = Math.sin(farmer.runPhase) * 10;
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 6);
  ctx.lineTo(x - 12 + swing, y + 24);
  ctx.moveTo(x + 8, y + 6);
  ctx.lineTo(x + 12 - swing, y + 24);
  ctx.stroke();

  // Overalls and shirt.
  ctx.fillStyle = '#2f6db3';
  ctx.fillRect(x - 18, y - 22, 36, 34);
  ctx.fillStyle = '#c9402e';
  ctx.fillRect(x - 18, y - 40, 36, 20);
  ctx.fillStyle = '#2f6db3';
  ctx.fillRect(x - 16, y - 40, 6, 20);
  ctx.fillRect(x + 10, y - 40, 6, 20);

  // Arms reaching for the turkey.
  const reach = 14 + (farmer.angry > 0 ? 6 : 0) + lungeX;
  ctx.strokeStyle = '#c9402e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 32);
  ctx.lineTo(x + 26 + reach, y - 38);
  ctx.moveTo(x + 12, y - 26);
  ctx.lineTo(x + 24 + reach, y - 20);
  ctx.stroke();

  // Head, angry eyes and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 2, y - 52, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + 7, y - 55, 3.4, 0, Math.PI * 2);
  ctx.arc(x + 13, y - 55, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1206';
  ctx.beginPath();
  ctx.arc(x + 8, y - 55, 1.6, 0, Math.PI * 2);
  ctx.arc(x + 14, y - 55, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x + 2, y - 47, 16, 4);
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(x + 2, y - 63, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 10, y - 74, 24, 12);
  ctx.fillStyle = '#b5541a';
  ctx.fillRect(x - 10, y - 65, 24, 3);
}
