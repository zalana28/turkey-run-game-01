// Keyboard and mouse input. Jump, slide, dash, start/restart, pause, mute.
// The game also exposes a tiny virtual input so the screenshot stager and
// tests can steer the turkey without a real keyboard.
export const ACTION_JUMP = 'jump';
export const ACTION_SLIDE = 'slide';
export const ACTION_DASH = 'dash';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

const KEY_ACTIONS = {
  Space: ACTION_JUMP,
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  ArrowDown: ACTION_SLIDE,
  KeyS: ACTION_SLIDE,
  ShiftLeft: ACTION_DASH,
  ShiftRight: ACTION_DASH,
  Enter: ACTION_CONFIRM,
  KeyR: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
};

export function createInput() {
  const held = new Set();
  const pressed = [];
  const listeners = { press: [], hold: [] };

  function onPress(action) {
    pressed.push(action);
    for (const listener of listeners.press) listener(action);
  }

  function keydown(event) {
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    if (action === ACTION_JUMP || action === ACTION_SLIDE || action === ACTION_CONFIRM) {
      event.preventDefault();
    }
    if (!event.repeat) {
      held.add(action);
      onPress(action);
    }
  }

  function keyup(event) {
    const action = KEY_ACTIONS[event.code];
    if (action) held.delete(action);
  }

  function mousedown(event) {
    if (event.button !== 0) return;
    onPress(ACTION_CONFIRM);
  }

  function attach() {
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('mousedown', mousedown);
  }

  function detach() {
    window.removeEventListener('keydown', keydown);
    window.removeEventListener('keyup', keyup);
    window.removeEventListener('mousedown', mousedown);
  }

  return {
    attach,
    detach,
    isHeld(action) {
      return held.has(action);
    },
    /** Actions pressed since the last call, in order; drains the queue. */
    drainPressed() {
      return pressed.splice(0, pressed.length);
    },
    /** Feed an action in from outside the keyboard (stager, tests). */
    inject(action) {
      onPress(action);
    },
    onPress(listener) {
      listeners.press.push(listener);
    },
  };
}
