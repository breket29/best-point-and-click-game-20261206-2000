// Gull Rock Light — boot and the one loop: Pip walks first, then the action fires.
// Click a hotspot and Pip walks to it before anything happens, so walking and using
// answer at once. ?shot=cover|start|talk|lit stages that scene for a screenshot
// instead of running the loop, paints it twice and sets window.__shotReady.
// ?test=1 plays the whole puzzle with real synthetic clicks and reports the result
// in #test-result, for the maker's own play-test.
import { WALK_SPEED } from './config.js';
import { performAction } from './actions.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createGameState, resetGameState } from './state.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const testMode = params.get('test') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
const renderer = createRenderer(canvas);
window.__gameState = state;

function walkTo(x, action) {
  state.pipTargetX = x;
  state.pendingAction = action;
  state.facing = x < state.pipX ? -1 : 1;
  state.walking = true;
}

function restart() {
  resetGameState(state);
  announce('A new night at Gull Rock Light. The lamp is dark again.');
}

function announce(message) {
  status.textContent = message;
}

function update(dt) {
  state.time += dt;
  if (state.walking && state.pipTargetX !== null) {
    const dx = state.pipTargetX - state.pipX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step + 2) {
      state.pipX = state.pipTargetX;
      state.pipTargetX = null;
      state.walking = false;
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action !== null) performAction(state, action);
    } else {
      state.pipX += Math.sign(dx) * step;
      state.facing = Math.sign(dx);
    }
  }
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, state, walkTo, restart);
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt);
    renderer.draw(state);
  }
  announce("Gull Rock Light. Click Maren to talk, the lamp to use what you carry.");
  requestAnimationFrame(frame);
  if (testMode) runSelfTest();
}

// The maker's play-test: real clicks on the real canvas, in the real order a
// player would make them, checking the story flags and dialogue at each step.
async function runSelfTest() {
  const results = [];
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function waitFor(condition, label) {
    for (let i = 0; i < 100; i += 1) {
      if (condition()) return true;
      await wait(50);
    }
    results.push(`TIMEOUT waiting for ${label}`);
    return false;
  }
  function clickAt(x, y) {
    const rect = canvas.getBoundingClientRect();
    const clientX = rect.left + (x / canvas.width) * rect.width;
    const clientY = rect.top + (y / canvas.height) * rect.height;
    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX, clientY, bubbles: true }));
    canvas.dispatchEvent(new MouseEvent('click', { clientX, clientY, bubbles: true }));
  }
  function check(label, ok) {
    results.push(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  }
  await wait(300);
  // 1. Examine the dark lamp with empty hands.
  clickAt(1041, 300);
  await waitFor(() => !state.walking && state.dialogue.text.includes('cold and dark'), 'lamp examine');
  check('examine lamp with empty hands', state.dialogue.text.includes('cold and dark'));
  // 2. Pick up the oil can from the satchel.
  clickAt(545, 692);
  await wait(150);
  check('select oil can', state.selected === 'oil');
  // 3. Oil the lamp.
  clickAt(1041, 300);
  await waitFor(() => state.flags.oiled, 'lamp oiled');
  check('oil the lamp', state.flags.oiled === true && state.selected === null);
  // 4. Strike the flint on the oiled wick.
  clickAt(715, 692);
  await wait(150);
  check('select flint', state.selected === 'flint');
  clickAt(1041, 300);
  await waitFor(() => state.won, 'lamp lit');
  check('light the lamp and win', state.won === true && state.flags.lit === true);
  // 5. Maren remembers the win.
  clickAt(190, 440);
  await waitFor(() => state.dialogue.speaker === 'Maren' && state.dialogue.text.includes('burns'), 'maren remembers');
  check('maren remembers the win', state.dialogue.speaker === 'Maren' && state.dialogue.text.includes('burns'));
  // 6. Restart puts the night back.
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));
  await wait(150);
  check('restart resets the lamp', state.won === false && state.flags.lit === false);
  const el = document.getElementById('test-result');
  if (el) el.textContent = JSON.stringify({ results, passed: results.filter((r) => r.startsWith('PASS')).length, total: results.length });
  window.__testDone = true;
}

if (shot) runShot(shot);
else runGame();
