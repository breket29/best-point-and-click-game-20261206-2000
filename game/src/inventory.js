// Breakwater Light — the inventory: what Wren carries, what is selected,
// and which item answers which hotspot. The puzzles call tryUseItem; the
// renderer only reads this module to draw the strip.
import { ITEM_DEFS, hasItem, removeItem, addItem, narrate } from './state.js';
import { NARRATOR } from './dialogue.js';

export const STRIP = { x: 40, y: 648, slot: 76, gap: 10, height: 56 };

export function selectItem(state, id) {
  state.selected = state.selected === id ? null : id;
}

export function selectedName(state) {
  if (!state.selected) return null;
  return ITEM_DEFS[state.selected].name;
}

// Combining two carried items: the only pair that matters is a match and
// the unlit lantern. Everything else gets a plain refusal.
export function tryCombine(state, item, targetItem) {
  if (item === 'matches' && targetItem === 'lantern') {
    state.flags.lanternLit = true;
    removeItem(state, 'lantern');
    addItem(state, 'lit-lantern');
    narrate(state, NARRATOR.lanternLit, 3800);
    return true;
  }
  if (item === 'lantern' && targetItem === 'matches') {
    state.flags.lanternLit = true;
    removeItem(state, 'lantern');
    addItem(state, 'lit-lantern');
    narrate(state, NARRATOR.lanternLit, 3800);
    return true;
  }
  narrate(state, 'Those two do not belong together.', 2800);
  return true;
}

// Using an item on a hotspot: returns true when the pair did something.
// Every pairing is story-first — the wrong item gets a plain, honest refusal.
export function tryUseItem(state, item, target) {
  const f = state.flags;
  if (target === 'cupboard' && item === 'brass-key') {
    if (f.cupboardOpen) return false;
    f.cupboardOpen = true;
    removeItem(state, 'brass-key');
    addItem(state, 'oil-can');
    narrate(state, NARRATOR.cupboardOpened + ' The oil can is yours.', 4200);
    return true;
  }
  if (target === 'lantern-hook' && item === 'matches') {
    if (f.lanternLit) return false;
    if (!hasItem(state, 'lantern')) {
      narrate(state, 'Matches are no use here — you need the storm lantern first.', 3800);
      return true;
    }
    f.lanternLit = true;
    removeItem(state, 'lantern');
    addItem(state, 'lit-lantern');
    narrate(state, NARRATOR.lanternLit, 3800);
    return true;
  }
  if (target === 'gate' && item === 'wrench') {
    if (f.gateOpen) return false;
    f.gateOpen = true;
    narrate(state, NARRATOR.gateFreed, 3800);
    return true;
  }
  if (target === 'lens' && item === 'lens-cloth') {
    if (f.lensClean) return false;
    f.lensClean = true;
    narrate(state, 'The cloth sweeps the salt away — the great lens shines clear.', 3800);
    return true;
  }
  if (target === 'reservoir' && item === 'oil-can') {
    if (f.reservoirFull) return false;
    f.reservoirFull = true;
    removeItem(state, 'oil-can');
    narrate(state, 'Oil glugs into the reservoir. The wick drinks it dark.', 3800);
    return true;
  }
  if (target === 'lamp' && item === 'flint') {
    if (f.won) return false;
    if (!f.reservoirFull) {
      f.hastySpark = true;
      narrate(state, NARRATOR.drySpark, 4200);
      return true;
    }
    if (!f.lensClean) {
      f.dirtySpark = true;
      narrate(state, NARRATOR.dimSpark, 4200);
      return true;
    }
    f.won = true;
    return true;
  }
  if (target === 'sailor' && item === 'blanket') {
    f.sailorHelped = true;
    removeItem(state, 'blanket');
    narrate(state, 'You wrap the blanket around his shoulders. He straightens, grateful.', 4200);
    return true;
  }
  const wrong = {
    cupboard: 'The cupboard only answers to its brass key.',
    'lantern-hook': 'That will not light a lantern.',
    gate: 'The rusted bolt laughs at that. It wants a wrench.',
    lens: 'Salt needs a cloth, not that.',
    reservoir: 'The reservoir drinks oil, nothing else.',
    lamp: 'The lamp wants a spark, struck true.',
    sailor: 'He is cold, not hungry for that.',
  };
  narrate(state, wrong[target] || 'Nothing happens.', 3000);
  return true;
}
