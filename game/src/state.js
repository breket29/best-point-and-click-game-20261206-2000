// Breakwater Light — game state: where Wren is, what she carries, what the
// world remembers. Every puzzle reads and writes this one object, so the
// whole game can be saved, staged for a screenshot, or reset in one call.
import { FLOOR_Y, PLAYER_HOME } from './config.js';

export const ITEM_DEFS = {
  'brass-key': { name: 'Brass Key', blurb: 'Heavy, warm from Tobin\u2019s pocket. Fits the store cupboard.' },
  'oil-can': { name: 'Oil Can', blurb: 'Lamp oil, sloshing full. Enough for one long night.' },
  matches: { name: 'Matches', blurb: 'A waxed box, dry inside. One strike each.' },
  lantern: { name: 'Storm Lantern', blurb: 'Glass and brass. Unlit — it needs a match.' },
  'lit-lantern': { name: 'Lit Lantern', blurb: 'A steady flame behind glass. The dark steps back.' },
  wrench: { name: 'Wrench', blurb: 'Old, oiled, honest. It has freed worse bolts than this.' },
  'lens-cloth': { name: 'Lens Cloth', blurb: 'Soft linen, smelling faintly of vinegar. For salt-caked glass.' },
  blanket: { name: 'Wool Blanket', blurb: 'Thick, dry, smelling of the cottage hearth.' },
  flint: { name: 'Flint Striker', blurb: 'Steel and flint. One good strike wakes a flame.' },
};

export function createState() {
  return {
    scene: 'cottage',
    playerX: PLAYER_HOME.cottage,
    playerY: FLOOR_Y,
    facing: 1,
    walking: false,
    walkTarget: null,
    walkThen: null,
    inventory: [],
    selected: null,
    dialogue: null, // { speaker, lines: [..], index, choices?: [{label, run}] }
    flags: {
      tobinAwake: false,
      askedKey: false,
      sneakedKey: false,
      cupboardOpen: false,
      lanternLit: false,
      gateOpen: false,
      sailorHelped: false,
      sailorIgnored: false,
      lensClean: false,
      reservoirFull: false,
      hastySpark: false,
      dirtySpark: false,
      won: false,
      moves: 0,
      startedAt: Date.now(),
    },
    message: null, // transient narrator line shown under the scene
    messageUntil: 0,
    rainSeed: 7,
    beamAngle: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i !== -1) state.inventory.splice(i, 1);
}

export function setScene(state, scene) {
  state.scene = scene;
  state.playerX = PLAYER_HOME[scene];
  state.playerY = FLOOR_Y;
  state.walking = false;
  state.walkTarget = null;
  state.walkThen = null;
  state.dialogue = null;
  state.selected = null;
}

export function say(state, speaker, lines, choices) {
  state.dialogue = { speaker, lines, index: 0, choices: choices || null };
}

export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return;
  if (d.index < d.lines.length - 1) {
    d.index++;
  } else if (!d.choices) {
    state.dialogue = null;
  }
}

export function narrate(state, text, ms) {
  state.message = text;
  state.messageUntil = Date.now() + (ms || 3600);
}

export function countMoves(state) {
  state.flags.moves++;
}
