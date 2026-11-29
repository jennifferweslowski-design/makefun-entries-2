// Shared tuning and stage data for Turkey Run.
// One place holds every number the rest of the game agrees on,
// so difficulty, lanes and the three stages stay consistent.

export const VIEW_W = 960;
export const VIEW_H = 540;

export const GROUND_Y = 470;
export const LANES = [330, 400, 470];
export const TURKEY_X = 185;

export const ESCAPE_DISTANCE = 3000;
export const START_LIVES = 3;
export const CORN_POINTS = 10;
export const PASS_POINTS = 1;

export const BASE_SPEED = 250;
export const MAX_SPEED = 560;
export const SPEED_PER_METRE = 0.085;

export const FARMER_START_GAP = 130;
export const FARMER_CLOSE_GAP = 46;
export const FARMER_LUNGE = 34;
export const FARMER_RECOVER = 9;

// The run crosses three places on the way to freedom. Each stage
// changes the palette, the props on the ground and the stage banner.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    sky: ['#f9c86b', '#f2a54a'],
    ground: '#b5772e',
    grass: '#7d9b3f',
    accent: '#c96a1e',
    props: 'fence',
  },
  {
    name: 'THE BARN',
    from: 900,
    sky: ['#e89a4e', '#c96a2e'],
    ground: '#8a5a28',
    grass: '#6d7f33',
    accent: '#8a3b12',
    props: 'hay',
  },
  {
    name: 'THE KITCHEN',
    from: 1900,
    sky: ['#d97b3f', '#a34a24'],
    ground: '#6e4520',
    grass: '#5d6b2c',
    accent: '#5e1f0e',
    props: 'kitchen',
  },
];

export function stageFor(distance) {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (distance >= stage.from) current = stage;
  }
  return current;
}

export function speedFor(distance) {
  return Math.min(MAX_SPEED, BASE_SPEED + distance * SPEED_PER_METRE);
}
