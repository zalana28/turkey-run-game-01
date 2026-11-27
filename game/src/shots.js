// Screenshot scenes behind ?shot=title|play|caught|escaped. Each one plays
// the real rules forward from a fresh world, steered by an autopilot, so the
// frame is what a real game looks like and the same seed always gives the
// same frame. The play pilot is good; the caught pilot never jumps; the
// escaped pilot is the good one with a dash when the farmer closes in.
import { KIND_KNIFE, createWorld } from './world.js';
import { VIEW } from './config.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 60;
const PLAY_SECONDS = 20;
const END_LIMIT_SECONDS = 900;
const JUMP_HAZARDS = new Set(['hay', 'fence', 'pumpkin', 'oven']);

/** Nearest live item ahead of the turkey, or null. */
function nearestAhead(state) {
  let best = null;
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.x + item.width < state.turkey.x) continue;
    if (best === null || item.x < best.x) best = item;
  }
  return best;
}

/**
 * Steer the turkey: 1 to jump, -1 to slide, 0 to run on. `skill` is 'good'
 * or 'none' (never reacts). A good pilot jumps a ground hazard when it is
 * about a fifth of a second away — any earlier and the turkey lands on it —
 * slides under a swinging knife, and hops for high corn only when the way
 * ahead is clear.
 */
export function autopilot(state, skill) {
  if (skill === 'none') return 0;
  const turkey = state.turkey;
  const item = nearestAhead(state);
  if (!item) return 0;
  const distance = item.x - (turkey.x + turkey.width);
  const secondsToImpact = distance / Math.max(1, state.speed);
  if (item.kind === KIND_KNIFE) {
    // Slide from a third of a second out until the blade has fully passed
    // the turkey — stopping early means standing up into it.
    if (secondsToImpact < 0.35 && item.x + item.width > turkey.x && turkey.grounded) return -1;
    return 0;
  }
  if (JUMP_HAZARDS.has(item.kind)) {
    if (turkey.grounded) {
      if (secondsToImpact < 0.32 && secondsToImpact > -0.02) return 1;
      return 0;
    }
    // Airborne over a hazard that is still ahead: spend the double jump.
    if (turkey.airJumps > 0 && secondsToImpact < 0.3 && secondsToImpact > -0.02) return 1;
    return 0;
  }
  if (item.kind === 'corn' && item.y < VIEW.groundY - 120) {
    if (secondsToImpact < 0.2 && secondsToImpact > 0 && turkey.grounded) return 1;
  }
  return 0;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * `seed` fixes the run so the same shot always renders the same frame.
 */
export function stageShot(name, world, seed = 7) {
  world.reset();
  if (name !== 'play' && name !== 'caught' && name !== 'escaped') {
    for (let i = 0; i < 2 / SAMPLE; i += 1) world.step(SAMPLE, 0);
    return { screen: SCREEN_TITLE, state: world.state };
  }
  if (name === 'play') {
    const steps = Math.floor(PLAY_SECONDS / SAMPLE);
    for (let i = 0; i < steps; i += 1) {
      const steer = autopilot(world.state, 'good');
      if (world.state.farmerGap < 80) world.dash();
      world.step(SAMPLE, steer);
      if (world.state.over) break;
      // Stop early on a dynamic frame: the turkey mid-jump with a hazard
      // close ahead, so the shot shows the game being played, not a run
      // that has only just started.
      if (world.state.time > 12 && !world.state.turkey.grounded) {
        const hazard = world.state.items.find((item) => (
          item.kind !== 'corn' && item.kind !== 'feather'
          && item.x > world.state.turkey.x + 150 && item.x < world.state.turkey.x + 450
        ));
        if (hazard) break;
      }
    }
    return { screen: SCREEN_PLAY, state: world.state };
  }
  // caught / escaped: run until the run ends (or the limit), steering well
  // for escaped and not at all for caught.
  const skill = name === 'escaped' ? 'good' : 'none';
  const limit = Math.floor(END_LIMIT_SECONDS / SAMPLE);
  for (let i = 0; i < limit; i += 1) {
    const steer = autopilot(world.state, skill);
    if (skill === 'good' && world.state.farmerGap < 90) world.dash();
    const events = world.step(SAMPLE, steer);
    if (world.state.over) break;
    void events;
  }
  const screen = world.state.escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  return { screen, state: world.state };
}

export function createShotWorld(seed = 7) {
  return createWorld(seed);
}
