// Gobble Dash — tuning constants. One place for every number the game
// balances on, so a difficulty pass touches this file and nothing else.
export const VIEW = { width: 1280, height: 720, groundY: 620 };

export const TURKEY = {
  x: 260,
  width: 64,
  height: 72,
  slideHeight: 40,
  // A floaty jump: long enough to clear the oven, high enough to feel heroic.
  jumpVelocity: -1100,
  gravity: 2000,
  // One extra hop in the air, for doubles and tight spots.
  doubleJumpVelocity: -850,
  dashSpeed: 260,
  dashSeconds: 0.45,
  dashCooldown: 2.5,
};

export const RUN = {
  baseSpeed: 330,
  speedPerMetre: 0.12,
  maxSpeed: 560,
  pixelsPerMetre: 50,
  escapeMetres: 1500,
  startLives: 3,
  invulnerableSeconds: 1.4,
};

export const FARMER = {
  startGap: 170,
  maxGap: 230,
  catchGap: 0,
  closeOnHit: 62,
  recoverPerSecond: 9,
  recoverPerMetre: 0.12,
};

export const SPAWN = {
  firstHazardMetres: 60,
  // Gap between hazards in seconds of travel: always longer than one jump's
  // air time, so two hazards in a row are never unjumpable.
  gapMinSeconds: 1.15,
  gapMaxSeconds: 1.7,
  cornChance: 0.55,
  featherChance: 0.1,
  doubleChance: 0.3,
  doubleGapMin: 460,
  doubleGapMax: 600,
};

export const SCORE = { corn: 10, feather: 50, metre: 1, escapeBonus: 500 };

export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 500, speed: 0, density: 1.0, hue: 'farm' },
  { name: 'THE BARN', from: 500, to: 1000, speed: 60, density: 1.25, hue: 'barn' },
  { name: 'THE KITCHEN', from: 1000, to: 1500, speed: 120, density: 1.5, hue: 'kitchen' },
];

export function stageAt(metres) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (metres >= STAGES[i].from) return STAGES[i];
  }
  return STAGES[0];
}
