// Gull Rock Light — actions: what happens when Pip arrives where he was sent.
// One job: consequences. Walking lives in main.js; this file only answers "he got
// there — now what?", reading the story flags and the object in Pip's hand.
import { flintEarlyLine, flintLitLine, lampExamineLine, marenLine, oilLine, say, windowLine } from './dialogue.js';

export function performAction(state, action) {
  if (action === 'maren') {
    const line = marenLine(state);
    state.flags.talked = true;
    say(state, 'Maren', line);
    return;
  }
  if (action === 'window') {
    state.flags.lookedWindow = true;
    say(state, 'Pip', windowLine(state));
    return;
  }
  if (action === 'lamp') {
    if (state.flags.lit) {
      say(state, 'Pip', lampExamineLine(state));
      return;
    }
    if (state.selected === 'oil') {
      if (state.flags.oiled) {
        say(state, 'Pip', 'The wick is already oiled and waiting for a spark.');
      } else {
        state.flags.oiled = true;
        state.selected = null;
        say(state, 'Pip', oilLine());
      }
      return;
    }
    if (state.selected === 'flint') {
      if (state.flags.oiled) {
        state.flags.lit = true;
        state.won = true;
        state.selected = null;
        say(state, 'Pip', flintLitLine());
      } else {
        state.flags.triedFlintEarly = true;
        say(state, 'Pip', flintEarlyLine());
      }
      return;
    }
    say(state, 'Pip', lampExamineLine(state));
  }
}
