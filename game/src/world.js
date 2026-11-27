// The run itself: turkey physics, hazard and corn spawning, the farmer who
// chases from behind, collisions, lives, stages and the escape at 1500 m.
// Pure logic — no drawing, no sound calls — so the screenshot stager can
// step it forward headlessly.
import { FARMER, RUN, SCORE, SPAWN, STAGES, TURKEY, VIEW, stageAt } from './config.js';
import { mulberry32, pick, range } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CAUGHT = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_STAGE = 8;
export const EVENT_PICKUP = 16;
export const EVENT_FEATHER = 32;

export const KIND_HAY = 'hay';
export const KIND_FENCE = 'fence';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

// Hazards the turkey must jump over (tall, sits on the ground).
const JUMP_HAZARDS = [KIND_HAY, KIND_FENCE, KIND_PUMPKIN, KIND_OVEN];
// Hazards the turkey must slide under (hangs in the air).
const SLIDE_HAZARDS = [KIND_KNIFE];

function hazardSize(kind) {
  switch (kind) {
    case KIND_HAY: return { width: 72, height: 58 };
    case KIND_FENCE: return { width: 30, height: 78 };
    case KIND_PUMPKIN: return { width: 52, height: 46 };
    case KIND_OVEN: return { width: 96, height: 84 };
    case KIND_KNIFE: return { width: 30, height: 96 };
    default: return { width: 40, height: 40 };
  }
}

function hazardKindsFor(stageIndex) {
  if (stageIndex === 0) return [KIND_HAY, KIND_FENCE, KIND_PUMPKIN];
  if (stageIndex === 1) return [KIND_HAY, KIND_FENCE, KIND_PUMPKIN, KIND_KNIFE];
  return [KIND_HAY, KIND_FENCE, KIND_PUMPKIN, KIND_OVEN, KIND_KNIFE];
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(seed = 1) {
  const rng = mulberry32(seed);
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      distance: 0,
      metres: 0,
      score: 0,
      lives: RUN.startLives,
      speed: RUN.baseSpeed,
      stageIndex: 0,
      farmerGap: FARMER.startGap,
      turkey: {
        x: TURKEY.x,
        y: VIEW.groundY - TURKEY.height,
        width: TURKEY.width,
        height: TURKEY.height,
        vy: 0,
        grounded: true,
        sliding: false,
        airJumps: 1,
        dashTime: 0,
        dashCooldown: 0,
        invulnerable: 0,
        runPhase: 0,
      },
      items: [],
      nextSpawnMetres: SPAWN.firstHazardMetres,
      over: false,
      escaped: false,
      caught: false,
      reason: '',
      cornEaten: 0,
      feathersEaten: 0,
      hazardsDodged: 0,
    };
  }

  function reset() {
    const next = freshState();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, next);
  }

  function spawnHazard(metres) {
    const kinds = hazardKindsFor(state.stageIndex);
    const kind = pick(rng, kinds);
    const size = hazardSize(kind);
    const y = SLIDE_HAZARDS.includes(kind)
      ? VIEW.groundY - 158
      : VIEW.groundY - size.height;
    state.items.push({
      kind, x: VIEW.width + 40, y, width: size.width, height: size.height,
      active: true, passed: false, swing: rng() * Math.PI * 2,
    });
    // A double is always the same kind of danger, far enough apart to jump
    // or slide twice — never a knife hiding right behind a hay bale.
    const doubleChance = Math.min(0.55, SPAWN.doubleChance * stageAt(metres).density);
    if (rng() < doubleChance && state.stageIndex > 0) {
      const kind2 = SLIDE_HAZARDS.includes(kind) ? KIND_KNIFE : pick(rng, JUMP_HAZARDS);
      const size2 = hazardSize(kind2);
      const y2 = SLIDE_HAZARDS.includes(kind2) ? VIEW.groundY - 158 : VIEW.groundY - size2.height;
      state.items.push({
        kind: kind2, x: VIEW.width + 40 + range(rng, SPAWN.doubleGapMin, SPAWN.doubleGapMax), y: y2,
        width: size2.width, height: size2.height, active: true, passed: false,
        swing: rng() * Math.PI * 2,
      });
    }
  }

  function spawnPickup(metres) {
    const roll = rng();
    if (roll < SPAWN.featherChance) {
      state.items.push({
        kind: KIND_FEATHER, x: VIEW.width + 40, y: VIEW.groundY - 190,
        width: 36, height: 36, active: true, passed: false, swing: 0,
      });
      return;
    }
    if (roll < SPAWN.featherChance + SPAWN.cornChance) {
      const low = rng() < 0.5;
      for (let i = 0; i < 3; i += 1) {
        state.items.push({
          kind: KIND_CORN, x: VIEW.width + 40 + i * 52,
          y: low ? VIEW.groundY - 52 : VIEW.groundY - 190,
          width: 34, height: 34, active: true, passed: false, swing: 0,
        });
      }
    }
  }

  function spawnAt(metres) {
    const before = state.items.length;
    spawnHazard(metres);
    spawnPickup(metres);
    // How far behind the group's front its last hazard sits, so the next
    // group can be scheduled behind the whole group, never inside it.
    let spanPx = 0;
    for (let i = before; i < state.items.length; i += 1) {
      const item = state.items[i];
      if (item.kind === KIND_CORN || item.kind === KIND_FEATHER) continue;
      spanPx = Math.max(spanPx, item.x - (VIEW.width + 40));
    }
    return spanPx;
  }

  function turkeyBox() {
    const t = state.turkey;
    return {
      x: t.x + 6,
      y: t.y + (t.sliding ? 22 : 4),
      width: t.width - 12,
      height: t.sliding ? TURKEY.slideHeight : t.height - 4,
    };
  }

  function applyHit() {
    const t = state.turkey;
    state.lives -= 1;
    state.farmerGap = Math.max(0, state.farmerGap - FARMER.closeOnHit);
    t.invulnerable = RUN.invulnerableSeconds;
    if (state.lives <= 0 || state.farmerGap <= FARMER.catchGap) {
      state.over = true;
      state.caught = true;
      state.reason = state.lives <= 0
        ? 'The farmer finally got his hands on you.'
        : 'The farmer caught up — dinner is served.';
      return EVENT_HIT | EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }

  /**
   * Advance the run by `dt` seconds. `steer` is -1 (slide), 0 (nothing) or
   * 1 (jump) for this step, plus dash handled by the caller through
   * `world.dash()`. Returns an EVENT_* bitmask.
   */
  function step(dt, steer = 0) {
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    const t = state.turkey;
    state.time += dt;

    if (steer === 1 && t.grounded) {
      t.vy = TURKEY.jumpVelocity;
      t.grounded = false;
      t.sliding = false;
    } else if (steer === 1 && !t.grounded && t.airJumps > 0) {
      // Double jump: one extra hop while airborne.
      t.vy = TURKEY.doubleJumpVelocity;
      t.airJumps -= 1;
      t.sliding = false;
    }
    t.sliding = steer === -1 && t.grounded;

    if (!t.grounded) {
      t.vy += TURKEY.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= VIEW.groundY - TURKEY.height) {
        t.y = VIEW.groundY - TURKEY.height;
        t.vy = 0;
        t.grounded = true;
        t.airJumps = 1;
      }
    }
    t.runPhase += dt * (state.speed / 40);
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (t.dashCooldown > 0) t.dashCooldown -= dt;
    if (t.dashTime > 0) t.dashTime -= dt;

    const stage = stageAt(state.metres);
    const stageIndex = STAGES.indexOf(stage);
    if (stageIndex !== state.stageIndex) {
      state.stageIndex = stageIndex;
      events |= EVENT_STAGE;
    }

    const targetSpeed = Math.min(
      RUN.maxSpeed,
      RUN.baseSpeed + stage.speed + state.metres * RUN.speedPerMetre,
    );
    state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.8);
    const effectiveSpeed = state.speed + (t.dashTime > 0 ? TURKEY.dashSpeed : 0);

    const metresBefore = state.metres;
    state.distance += effectiveSpeed * dt;
    state.metres = state.distance / RUN.pixelsPerMetre;
    state.score += Math.floor(state.metres) - Math.floor(metresBefore);

    // The farmer gains when the turkey stumbles, loses ground when it runs clean.
    state.farmerGap = Math.min(
      FARMER.maxGap,
      state.farmerGap + FARMER.recoverPerSecond * dt + FARMER.recoverPerMetre * (state.metres - metresBefore),
    );

    while (state.nextSpawnMetres <= state.metres) {
      const spanPx = spawnAt(state.nextSpawnMetres);
      const gapSeconds = range(rng, SPAWN.gapMinSeconds, SPAWN.gapMaxSeconds);
      state.nextSpawnMetres += spanPx / RUN.pixelsPerMetre + (gapSeconds * state.speed) / RUN.pixelsPerMetre;
    }

    const box = turkeyBox();
    for (const item of state.items) {
      if (!item.active) continue;
      item.x -= effectiveSpeed * dt;
      if (item.kind === KIND_KNIFE) item.swing += dt * 3.2;
      if (item.x + item.width < 0) {
        item.active = false;
        continue;
      }
      if (!item.passed && item.x + item.width < t.x) {
        item.passed = true;
        if (JUMP_HAZARDS.includes(item.kind) || SLIDE_HAZARDS.includes(item.kind)) {
          state.hazardsDodged += 1;
          state.score += 2;
        }
      }
      if (item.kind === KIND_CORN || item.kind === KIND_FEATHER) {
        const pickupBox = { x: item.x + 4, y: item.y + 4, width: item.width - 8, height: item.height - 8 };
        if (overlaps(box, pickupBox)) {
          item.active = false;
          if (item.kind === KIND_CORN) {
            state.score += SCORE.corn;
            state.cornEaten += 1;
            events |= EVENT_PICKUP;
          } else {
            state.score += SCORE.feather;
            state.feathersEaten += 1;
            events |= EVENT_PICKUP | EVENT_FEATHER;
          }
        }
        continue;
      }
      if (t.invulnerable <= 0 && overlaps(box, item)) {
        item.active = false;
        events |= applyHit();
        if (state.over) break;
      }
    }
    state.items = state.items.filter((item) => item.active);

    if (!state.over && state.metres >= RUN.escapeMetres) {
      state.over = true;
      state.escaped = true;
      state.score += SCORE.escapeBonus;
      state.reason = 'You outran the farmer all the way to the woods — free at last!';
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  function dash() {
    const t = state.turkey;
    if (state.over || t.dashCooldown > 0 || t.dashTime > 0) return false;
    t.dashTime = TURKEY.dashSeconds;
    t.dashCooldown = TURKEY.dashCooldown;
    return true;
  }

  return { state, reset, step, dash, turkeyBox };
}
