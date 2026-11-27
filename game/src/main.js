// Gobble Dash — entry point. Owns the game loop, the four screens (title,
// play, caught, escaped) and the wiring between input, world, sound and
// rendering. With ?shot=title|play|caught|escaped in the URL it stages one
// deterministic screenshot scene instead of starting the loop.
import { createWorld, EVENT_CAUGHT, EVENT_ESCAPED, EVENT_FEATHER, EVENT_HIT, EVENT_PICKUP, EVENT_STAGE } from './world.js';
import { createInput, ACTION_CONFIRM, ACTION_DASH, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, ACTION_SLIDE } from './input.js';
import {
  SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE,
  drawCaught, drawEscaped, drawTitle, drawWorld,
} from './render.js';
import { stageAt } from './config.js';
import {
  ensureAudio, playCaught, playCorn, playDash, playEscaped, playFeather,
  playGobble, playHit, playJump, playSlide, playStage, toggleMute,
} from './audio.js';
import { autopilot, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '7') || 7;

const world = createWorld(seed);
const input = createInput();
let screen = SCREEN_TITLE;
let paused = false;
let lastTime = 0;
let stageName = 'THE FARMYARD';
// The end screens are static: draw each once, not every frame.
let lastEndScreen = null;

function startRun() {
  world.reset();
  stageName = 'THE FARMYARD';
  screen = SCREEN_PLAY;
  lastEndScreen = null;
  lastTime = performance.now();
  ensureAudio();
  playGobble();
}

function endRun(escaped) {
  screen = escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  if (escaped) playEscaped();
  else playCaught();
}

function handleEvents(events) {
  if (events & EVENT_HIT) playHit();
  if (events & EVENT_FEATHER) playFeather();
  else if (events & EVENT_PICKUP) playCorn();
  if (events & EVENT_STAGE) {
    stageName = stageAt(world.state.metres).name;
    playStage();
  }
  if (events & EVENT_CAUGHT) endRun(false);
  if (events & EVENT_ESCAPED) endRun(true);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (paused) return;

  const pressed = input.drainPressed();
  for (const action of pressed) {
    if (action === ACTION_MUTE) {
      toggleMute();
      continue;
    }
    if (action === ACTION_PAUSE && screen === SCREEN_PLAY) {
      paused = !paused;
      continue;
    }
    if (screen !== SCREEN_PLAY && (action === ACTION_CONFIRM || action === ACTION_JUMP)) {
      startRun();
      return;
    }
  }

  if (screen !== SCREEN_PLAY) {
    if (screen === SCREEN_TITLE) drawTitle(ctx, world.state, now / 1000);
    else if (screen === SCREEN_CAUGHT && lastEndScreen !== SCREEN_CAUGHT) {
      drawCaught(ctx, world.state);
      lastEndScreen = SCREEN_CAUGHT;
    } else if (screen === SCREEN_ESCAPED && lastEndScreen !== SCREEN_ESCAPED) {
      drawEscaped(ctx, world.state);
      lastEndScreen = SCREEN_ESCAPED;
    }
    return;
  }

  let steer = 0;
  if (input.isHeld(ACTION_SLIDE)) steer = -1;
  for (const action of pressed) {
    if (action === ACTION_JUMP) steer = 1;
    if (action === ACTION_DASH && world.dash()) playDash();
  }

  const events = world.step(dt, steer);
  handleEvents(events);
  if (screen === SCREEN_PLAY) drawWorld(ctx, world.state, stageName, now / 1000);
}

// Jump and slide sounds fire on the press itself, not on the step, so the
// feedback is immediate even on a slow frame.
input.onPress((action) => {
  if (screen !== SCREEN_PLAY) return;
  if (action === ACTION_JUMP && world.state.turkey.grounded) playJump();
  if (action === ACTION_SLIDE) playSlide();
});

if (shotName) {
  // Screenshot mode: stage one fixed scene and draw it once. The title
  // scene also steps the world a little so the turkey is mid-stride.
  const staged = stageShot(shotName, world, seed);
  screen = staged.screen;
  stageName = stageAt(world.state.metres).name;
  if (screen === SCREEN_TITLE) drawTitle(ctx, world.state, 1.2);
  else if (screen === SCREEN_PLAY) drawWorld(ctx, world.state, stageName, 1.2);
  else if (screen === SCREEN_CAUGHT) drawCaught(ctx, world.state);
  else drawEscaped(ctx, world.state);
  document.title = `Gobble Dash — shot ${shotName}`;
  window.__ready = true;
} else {
  input.attach();
  // A handle for play-testing: the live world and the current screen.
  window.__gobble = { world, get screen() { return screen; } };
  // The title screen shows a live farmyard behind it: step the world a
  // little so the turkey is mid-stride, then zero the run's score — the
  // title backdrop is not a run.
  for (let i = 0; i < 120; i += 1) world.step(1 / 60, 0);
  world.state.score = 0;
  world.state.distance = 0;
  world.state.metres = 0;
  window.__ready = true;
  requestAnimationFrame((now) => {
    lastTime = now;
    requestAnimationFrame(frame);
  });
}
