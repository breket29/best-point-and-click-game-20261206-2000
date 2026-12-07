// Breakwater Light — staged states for the maker's screenshots. The game
// reads ?shot=<name> and jumps straight to a real, playable moment, so each
// screenshot is a render of the game's own code, never a mock-up.
import { setScene, addItem, say } from './state.js';
import { INTRO_LINES, winLines } from './dialogue.js';

export function applyShot(state, name) {
  if (name === 'start') {
    // The opening: the cottage, Tobin asleep by the hearth, the storm window.
    // Wren stands left of the dialogue box so she stays in frame.
    state.playerX = 180;
    say(state, 'Wren', INTRO_LINES.slice(0, 2));
    return true;
  }
  if (name === 'talk') {
    // Mid-game in the cottage: Tobin awake, the key choice on screen, the
    // satchel already holding the tools of the trade.
    state.flags.tobinAwake = true;
    addItem(state, 'matches');
    addItem(state, 'wrench');
    addItem(state, 'lens-cloth');
    state.playerX = 170;
    say(state, 'Old Tobin', [
      'Hnh? Wha\u2014 oh. Wren. Is that you, girl? My knees said rain, and',
      'my knees are never wrong. The lamp, is it? Aye. The lamp.',
    ], [
      { label: '\u201cPlease, the key to the store cupboard.\u201d', run: () => {} },
      { label: 'Say nothing — lift the key from his coat instead.', run: () => {} },
    ]);
    // Jump to the last line so the choice buttons are on screen.
    state.dialogue.index = state.dialogue.lines.length - 1;
    return true;
  }
  if (name === 'cover') {
    // The lamp room, deep in the puzzle chain: lens clean, reservoir full,
    // flint in hand, Tobin\u2019s warning on screen, satchel full.
    setScene(state, 'lamp');
    state.flags.tobinAwake = true;
    state.flags.askedKey = true;
    state.flags.cupboardOpen = true;
    state.flags.lanternLit = true;
    state.flags.gateOpen = true;
    state.flags.lensClean = true;
    state.flags.reservoirFull = true;
    addItem(state, 'lit-lantern');
    addItem(state, 'wrench');
    addItem(state, 'flint');
    state.playerX = 150;
    say(state, 'Old Tobin', [
      'Oil in the reservoir, cloth on the lens, and then the flint. In that',
      'order. The lamp remembers the order even when we forget it.',
    ]);
    return true;
  }
  if (name === 'lit') {
    // The win: the lamp burning, the beam sweeping the sea, the ending lines.
    setScene(state, 'lamp');
    state.flags.tobinAwake = true;
    state.flags.askedKey = true;
    state.flags.cupboardOpen = true;
    state.flags.lanternLit = true;
    state.flags.gateOpen = true;
    state.flags.lensClean = true;
    state.flags.reservoirFull = true;
    state.flags.sailorHelped = true;
    state.flags.won = true;
    addItem(state, 'lit-lantern');
    addItem(state, 'wrench');
    addItem(state, 'flint');
    state.playerX = 150;
    say(state, 'Breakwater Point', winLines(state).slice(0, 3));
    return true;
  }
  return false;
}
