// Turkey Run: boot, game loop, state machine and collisions.
// Modes: title -> play -> caught | escaped. The farmer, the field
// and the turkey are updated here; drawing lives in render.js and
// the actor modules.

import {
  VIEW_W,
  VIEW_H,
  ESCAPE_DISTANCE,
  START_LIVES,
  CORN_POINTS,
  PASS_POINTS,
  FARMER_LUNGE,
  FARMER_RECOVER,
  FARMER_CLOSE_GAP,
  stageFor,
  speedFor,
} from './config.js';
import {
  createTurkey,
  updateTurkey,
  drawTurkey,
  turkeyBox,
  turkeyHop,
  turkeySwitchLane,
  turkeyGoToLane,
} from './turkey.js';
import {
  createFarmer,
  updateFarmer,
  drawFarmer,
  farmerLunge,
  farmerRecover,
  farmerCaught,
} from './farmer.js';
import {
  createField,
  updateField,
  drawField,
  itemBox,
  boxesOverlap,
} from './obstacles.js';
import { drawSky, drawGround, drawHud, drawTitle, drawEnd } from './render.js';
import { initInput, drainQueue, laneIndexFromY } from './input.js';
import {
  ensureAudio,
  gobble,
  pickup,
  hop,
  hit,
  caught,
  escaped,
  spotted,
  toggleMute,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function newGame() {
  return {
    mode: 'title',
    score: 0,
    distance: 0,
    lives: START_LIVES,
    corn: 0,
    best: Number(localStorage.getItem('turkey-run-best') || 0),
    stage: stageFor(0),
    bannerT: 0,
    flashT: 0,
    scroll: 0,
    time: 0,
    shake: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    field: createField(),
    spottedPlayed: false,
  };
}

let game = newGame();

function startRun() {
  const best = game.best;
  game = newGame();
  game.best = best;
  game.mode = 'play';
  game.bannerT = 2.2;
  ensureAudio();
  gobble();
}

function endRun(won) {
  game.mode = won ? 'escaped' : 'caught';
  if (game.score > game.best) {
    game.best = game.score;
    localStorage.setItem('turkey-run-best', String(game.best));
  }
  if (won) escaped();
  else caught();
}

function hurtTurkey() {
  game.lives -= 1;
  game.flashT = 0.55;
  game.shake = 0.35;
  game.turkey.invulnerableT = 1.4;
  game.turkey.blink = 0.3;
  farmerLunge(game.farmer, FARMER_LUNGE);
  hit();
  if (game.lives <= 0) {
    endRun(false);
  }
}

function handleKeys(codes) {
  for (const code of codes) {
    if (code === 'KeyM') {
      toggleMute();
      continue;
    }
    if (game.mode === 'title') {
      if (code === 'Enter' || code === 'Space') startRun();
      continue;
    }
    if (game.mode === 'caught' || game.mode === 'escaped') {
      if (code === 'KeyR' || code === 'Enter' || code === 'Space') startRun();
      continue;
    }
    if (code === 'ArrowUp' || code === 'KeyW') turkeySwitchLane(game.turkey, -1);
    else if (code === 'ArrowDown' || code === 'KeyS') turkeySwitchLane(game.turkey, 1);
    else if (code === 'Space') {
      if (turkeyHop(game.turkey)) hop();
    }
  }
}

function handleClick(x, y) {
  ensureAudio();
  if (game.mode === 'title') {
    if (x > 350 && x < 610 && y > 366 && y < 418) startRun();
    return;
  }
  if (game.mode === 'caught' || game.mode === 'escaped') {
    if (x > 350 && x < 610 && y > 352 && y < 404) startRun();
    return;
  }
  if (y > 60) {
    turkeyGoToLane(game.turkey, laneIndexFromY(y));
  }
}

function update(dt) {
  game.time += dt;
  if (game.bannerT > 0) game.bannerT -= dt;
  if (game.flashT > 0) game.flashT -= dt;
  if (game.shake > 0) game.shake -= dt;

  if (game.mode !== 'play') {
    updateTurkey(game.turkey, dt, false);
    updateFarmer(game.farmer, game.turkey, dt, false);
    return;
  }

  const speed = speedFor(game.distance);
  game.distance += (speed * dt) / 10;
  // Keep the score a whole number so the HUD never shows decimals.
  game.score = Math.floor(game.score + PASS_POINTS * dt);
  game.scroll += speed * dt;

  updateTurkey(game.turkey, dt, true);
  updateFarmer(game.farmer, game.turkey, dt, true);
  updateField(game.field, dt, speed, game.distance);

  // Stage changes announce themselves with a banner.
  const stage = stageFor(game.distance);
  if (stage !== game.stage) {
    game.stage = stage;
    game.bannerT = 2.2;
    gobble();
  }

  // Farmer pressure: warn loudly when he closes in, then catch.
  const danger = 1 - (game.farmer.gap - FARMER_CLOSE_GAP) / 84;
  if (danger > 0.8 && !game.spottedPlayed) {
    game.spottedPlayed = true;
    spotted();
  } else if (danger < 0.5) {
    game.spottedPlayed = false;
  }
  if (farmerCaught(game.farmer)) {
    endRun(false);
    return;
  }

  // Collisions with whatever is on the field.
  const box = turkeyBox(game.turkey);
  const hopping = game.turkey.hopHeight > 26;
  for (const item of game.field.items) {
    if (item.got || item.hit) continue;
    const ibox = itemBox(item);
    if (!boxesOverlap(box, ibox)) continue;
    if (item.kind === 'corn') {
      item.got = true;
      game.corn += 1;
      game.score += CORN_POINTS;
      farmerRecover(game.farmer, FARMER_RECOVER);
      pickup();
    } else if (item.kind === 'knife' && hopping) {
      // A well-timed hop clears the blade: count it as dodged.
      item.hit = true;
      game.score += 5;
    } else if (item.kind === 'hay' && hopping) {
      item.hit = true;
      game.score += 5;
    } else if (game.turkey.invulnerableT <= 0) {
      item.hit = true;
      hurtTurkey();
      if (game.mode !== 'play') return;
    }
  }
  game.field.items = game.field.items.filter((item) => !item.got && !item.hit);

  if (game.distance >= ESCAPE_DISTANCE) {
    endRun(true);
  }
}

function draw() {
  ctx.save();
  if (game.shake > 0) {
    const s = game.shake * 22;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(ctx, game.stage);
  drawGround(ctx, game.stage, game.scroll, game.time);
  if (game.mode === 'title') {
    drawTurkey(ctx, game.turkey);
    drawFarmer(ctx, game.farmer, game.turkey);
    drawTitle(ctx, game.time);
    ctx.restore();
    return;
  }
  drawField(ctx, game.field, game.time);
  drawTurkey(ctx, game.turkey);
  drawFarmer(ctx, game.farmer, game.turkey);
  drawHud(ctx, game);
  if (game.mode === 'caught' || game.mode === 'escaped') {
    drawEnd(ctx, game);
  }
  ctx.restore();
}

// Screenshot staging: ?shot=title | play | end renders one state
// of the real game so the screenshots show the game itself.
function applyShotMode() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  if (shot === 'play') {
    startRun();
    game.distance = 1240;
    game.score = 350;
    game.corn = 12;
    game.stage = stageFor(game.distance);
    game.bannerT = 0;
    // Pre-run the simulation so obstacles and corn are on screen.
    for (let i = 0; i < 150; i++) update(1 / 60);
    game.bannerT = 0;
    game.flashT = 0;
  } else if (shot === 'end') {
    startRun();
    game.distance = 3012;
    game.score = 2840;
    game.corn = 41;
    game.lives = 3;
    game.stage = stageFor(game.distance);
    endRun(true);
  } else if (shot === 'caught') {
    startRun();
    game.distance = 1870;
    game.score = 1290;
    game.corn = 23;
    game.lives = 0;
    endRun(false);
  }
}

initInput(canvas, handleClick);
applyShotMode();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleKeys(drainQueue());
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
