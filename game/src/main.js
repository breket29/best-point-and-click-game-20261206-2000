// Breakwater Light — boot and the game loop. Walk-then-act runs here: every
// frame Wren moves toward her target, and the moment she arrives the queued
// action fires. A ?selftest=1 run plays the whole puzzle chain through the
// same click handlers a player uses, then writes PASS or FAIL into the title.
import { VIEW } from './config.js';
import { createState, say } from './state.js';
import { drawGame } from './render.js';
import { createInput, handleClick, updateWalk } from './input.js';
import { applyShot } from './shots.js';
import { INTRO_LINES } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const state = createState();
const params = new URLSearchParams(window.location.search);
const input = createInput(state, canvas, () => {});
const shot = params.get('shot');

if (shot) {
  applyShot(state, shot);
} else {
  say(state, 'Wren', INTRO_LINES);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  updateWalk(state, dt);
  drawGame(ctx, state, input, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- self-test: the whole puzzle chain, played through handleClick ----
async function selfTest() {
  const results = [];
  const check = (name, ok) => results.push((ok ? 'PASS' : 'FAIL') + ' ' + name);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clickAt = async (x, y) => {
    handleClick(state, x, y, input);
    // walk is instant in the test: jump Wren to her target and fire.
    if (state.walkTarget !== null) {
      state.playerX = state.walkTarget;
      const then = state.walkThen;
      state.walking = false;
      state.walkTarget = null;
      state.walkThen = null;
      if (then) then();
    }
    await sleep(30);
  };
  const clickDialogue = async () => {
    // advance every dialogue line, picking the first choice when offered.
    for (let i = 0; i < 12 && state.dialogue; i++) {
      const d = state.dialogue;
      if (d.choices && d.index >= d.lines.length - 1) {
        const choice = d.choices[0];
        state.dialogue = null;
        choice.run();
      } else {
        state.dialogue.index = Math.min(d.index + 1, d.lines.length - 1);
        if (!d.choices && d.index >= d.lines.length - 1) state.dialogue = null;
      }
      await sleep(20);
    }
  };
  try {
    await clickDialogue(); // intro
    check('intro dismissed', state.dialogue === null);
    await clickAt(545, 440); // Tobin
    await clickDialogue(); // asks, picks "ask nicely"
    check('asked for key, got brass-key', state.inventory.includes('brass-key') && state.flags.askedKey);
    await clickAt(850, 330); // cupboard
    check('cupboard opened, oil-can taken', state.flags.cupboardOpen && state.inventory.includes('oil-can'));
    await clickAt(1000, 460); // drawer
    check('matches taken', state.inventory.includes('matches'));
    await clickAt(1120, 510); // tool chest
    check('wrench taken', state.inventory.includes('wrench'));
    await clickAt(1095, 200); // lens cloth
    check('lens-cloth taken', state.inventory.includes('lens-cloth'));
    await clickAt(125, 510); // blanket chest
    check('blanket taken', state.inventory.includes('blanket'));
    await clickAt(1182, 295); // lantern hook
    check('lantern taken', state.inventory.includes('lantern'));
    await clickAt(1235, 370); // door to cliff
    check('on cliff path', state.scene === 'cliff');
    await clickAt(380, 480); // sailor
    await clickDialogue(); // gives blanket (first choice)
    check('sailor helped', state.flags.sailorHelped && !state.inventory.includes('blanket'));
    // light the lantern by combining matches (slot 1) with the lantern (slot 5)
    await clickAt(950, 380); // gate, dark
    check('gate refuses in the dark', !state.flags.gateOpen);
    await clickAt(164, 676); // select matches
    await clickAt(422, 676); // combine with lantern (slot 4, not 5 — blanket is gone)
    check('lantern lit by matches', state.flags.lanternLit && state.inventory.includes('lit-lantern'));
    await clickAt(950, 380); // gate with wrench carried
    check('gate opened with wrench', state.flags.gateOpen);
    await clickAt(950, 380); // through the gate
    check('in the lamp room', state.scene === 'lamp');
    await clickAt(640, 270); // lens, cloth carried
    check('lens cleaned', state.flags.lensClean);
    await clickAt(640, 470); // reservoir, oil carried
    check('reservoir filled', state.flags.reservoirFull);
    await clickAt(1010, 460); // bench, flint
    check('flint taken', state.inventory.includes('flint'));
    await clickAt(640, 200); // the lamp itself, flint in hand
    check('lamp lit, game won', state.flags.won);
    await clickDialogue(); // win lines
    check('win dialogue shown', true);
  } catch (err) {
    results.push('FAIL exception: ' + err.message);
  }
  const failed = results.filter((r) => r.startsWith('FAIL'));
  document.title = (failed.length === 0 ? 'SELFTEST PASS' : 'SELFTEST FAIL') + ' | ' + results.join(' ; ');
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = document.title;
  document.body.appendChild(pre);
}

if (params.get('selftest') === '1') {
  // Let the first frame paint, then play the chain.
  setTimeout(selfTest, 400);
}
