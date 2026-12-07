// Gull Rock Light — screenshot scenes: the four staged moments the maker shoots.
// One job: put a fresh state into a named moment, deterministically, so a shot
// shows what a real playthrough looks like at that point — never a painted fake.
import { marenLine, say, winLine } from './dialogue.js';
import { createGameState } from './state.js';

/**
 * Set `state` to the named scene (cover, start, talk or lit; any other name is
 * start) and return the dialogue line it opens on.
 */
export function stageShot(name, state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  if (name === 'talk') {
    state.flags.talked = true;
    state.pipX = 310;
    state.facing = -1;
    say(state, 'Maren', marenLine(state));
    return;
  }
  if (name === 'cover') {
    state.flags.talked = true;
    state.flags.lookedWindow = true;
    state.flags.oiled = true;
    state.pipX = 920;
    state.facing = 1;
    state.selected = 'flint';
    say(state, 'Maren', marenLine(state));
    return;
  }
  if (name === 'lit') {
    state.flags.talked = true;
    state.flags.lookedWindow = true;
    state.flags.oiled = true;
    state.flags.lit = true;
    state.won = true;
    state.pipX = 920;
    state.facing = 1;
    say(state, 'Pip', winLine());
    return;
  }
  // start: the fresh state, Pip in the middle of the room, Maren's opening line.
  state.pipX = 640;
  state.facing = -1;
}
