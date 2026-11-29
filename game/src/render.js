// All the painting that is not an actor: the scrolling farmyard,
// barn and kitchen scenery, the HUD, and the title and end screens.

import { VIEW_W, VIEW_H, GROUND_Y, LANES, STAGES } from './config.js';

export function drawSky(ctx, stage) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.62, stage.sky[1]);
  grad.addColorStop(0.62, stage.ground);
  grad.addColorStop(1, stage.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Low autumn sun.
  ctx.fillStyle = 'rgba(255, 240, 180, 0.9)';
  ctx.beginPath();
  ctx.arc(830, 90, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 180, 0.35)';
  ctx.beginPath();
  ctx.arc(830, 90, 62, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 248, 230, 0.85)';
  for (const [cx, cy, s] of [[180, 70, 1], [430, 110, 0.7], [640, 55, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * s, cy + 5, 36 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFence(ctx, scroll, stage) {
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 5;
  const spacing = 90;
  const off = -(scroll % spacing);
  for (let x = off; x < VIEW_W + spacing; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 52);
    ctx.lineTo(x, GROUND_Y + 8);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 42);
  ctx.lineTo(VIEW_W, GROUND_Y - 42);
  ctx.moveTo(0, GROUND_Y - 18);
  ctx.lineTo(VIEW_W, GROUND_Y - 18);
  ctx.stroke();
  // Pumpkins dotted along the fence.
  ctx.fillStyle = '#e8721c';
  for (let x = off + 40; x < VIEW_W; x += spacing * 2) {
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 14, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f7a2e';
    ctx.fillRect(x - 2, GROUND_Y + 1, 4, 6);
    ctx.fillStyle = '#e8721c';
  }
}

function drawHayBales(ctx, scroll) {
  ctx.fillStyle = '#d9a41f';
  for (let x = 120 - (scroll % 320); x < VIEW_W + 60; x += 320) {
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 26, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a67c1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 26, 20, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawKitchenProps(ctx, scroll) {
  // A long kitchen counter and a hanging pot rail at the back.
  ctx.fillStyle = '#5e3a1e';
  ctx.fillRect(0, 210, VIEW_W, 26);
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(0, 204, VIEW_W, 8);
  for (let x = 60 - (scroll % 180); x < VIEW_W + 60; x += 180) {
    ctx.strokeStyle = '#3a3a3f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 236);
    ctx.lineTo(x, 252);
    ctx.stroke();
    ctx.fillStyle = '#3a3a3f';
    ctx.beginPath();
    ctx.ellipse(x, 262, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tiled wall hint above the counter.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  for (let x = 0; x < VIEW_W; x += 48) {
    ctx.fillRect(x, 150, 44, 3);
  }
}

export function drawGround(ctx, stage, scroll, time) {
  // Dirt ground with lane dashes the turkey runs along.
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y - 6, VIEW_W, 8);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y + 2, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  const spacing = 64;
  const off = -(scroll % spacing);
  for (const laneY of LANES) {
    for (let x = off; x < VIEW_W; x += spacing) {
      ctx.fillRect(x, laneY + 30, 30, 4);
    }
  }
  // Scenery per stage, parallaxed behind the lanes.
  if (stage.props === 'fence') drawFence(ctx, scroll, stage);
  else if (stage.props === 'hay') drawHayBales(ctx, scroll);
  else drawKitchenProps(ctx, scroll);
}

export function drawHud(ctx, game) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 14, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${game.score}`, 16, 30);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${Math.floor(game.distance)} m`, 240, 30);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.stage.name, VIEW_W / 2 + 60, 30);
  // Lives as hearts.
  ctx.textAlign = 'right';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < game.lives ? '\u2665 ' : '\u2661 ';
  ctx.fillStyle = game.lives === 1 ? '#ff5a4e' : '#ff8a7a';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(hearts, VIEW_W - 16, 30);
  // Farmer proximity: the closer he gets, the redder the warning.
  const danger = 1 - (game.farmer.gap - 46) / 84;
  if (danger > 0.45 && game.mode === 'play') {
    ctx.fillStyle = danger > 0.8 ? '#ff2e1f' : '#ff8a3d';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("FARMER GUS IS RIGHT BEHIND YOU!", VIEW_W / 2, 84);
  }
  // Stage banner when a stage begins.
  if (game.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, game.bannerT);
    ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
    ctx.fillRect(0, 200, VIEW_W, 64);
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.stage.name, VIEW_W / 2, 233);
    ctx.globalAlpha = 1;
  }
  // Hit flash.
  if (game.flashT > 0) {
    ctx.fillStyle = `rgba(255, 40, 20, ${game.flashT * 0.5})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
}

export function drawTitle(ctx, time) {
  panel(ctx, 130, 84, 700, 372);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 58px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Escape Thanksgiving dinner!', VIEW_W / 2, 196);
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#e8c890';
  ctx.fillText('Farmer Gus is coming with the oven and the carving knife.', VIEW_W / 2, 232);
  ctx.fillText('Gobble corn, dodge everything, and run 3000 m to freedom.', VIEW_W / 2, 258);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Up / Down or W / S: switch lanes    Space: hop the knife', VIEW_W / 2, 296);
  ctx.fillText('Click a lane to run there    M: mute', VIEW_W / 2, 322);
  // Start button.
  const pulse = 1 + Math.sin(time * 4) * 0.04;
  ctx.save();
  ctx.translate(VIEW_W / 2, 392);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c9402e';
  ctx.fillRect(-130, -26, 260, 52);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.strokeRect(-130, -26, 260, 52);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('START THE RUN', 0, 2);
  ctx.restore();
  ctx.fillStyle = '#e8c890';
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('or press Enter / Space', VIEW_W / 2, 436);
}

export function drawEnd(ctx, game) {
  const won = game.mode === 'escaped';
  panel(ctx, 130, 84, 700, 372);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7ddb5a' : '#ff5a4e';
  ctx.font = 'bold 52px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(
    won ? 'You outran Farmer Gus and Thanksgiving is saved!' : 'Farmer Gus got you. Dinner is served...',
    VIEW_W / 2, 196,
  );
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Final score: ${game.score}`, VIEW_W / 2, 248);
  ctx.fillStyle = '#e8c890';
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Distance run: ${Math.floor(game.distance)} m    Corn gobbled: ${game.corn}`, VIEW_W / 2, 286);
  ctx.fillText(`Best score: ${game.best}`, VIEW_W / 2, 316);
  ctx.fillStyle = '#c9402e';
  ctx.fillRect(VIEW_W / 2 - 130, 352, 260, 52);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.strokeRect(VIEW_W / 2 - 130, 352, 260, 52);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('RUN AGAIN', VIEW_W / 2, 379);
  ctx.fillStyle = '#e8c890';
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('or press R / Enter', VIEW_W / 2, 436);
}

export function stageBannerFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distance >= STAGES[i].from) return STAGES[i];
  }
  return STAGES[0];
}
