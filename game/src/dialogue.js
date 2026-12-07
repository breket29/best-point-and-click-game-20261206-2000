// Gull Rock Light — dialogue: every line anyone says, chosen from what happened.
// One job: words. Maren remembers: her lines branch on the flags in state, so the
// same click never says the same thing twice after the story has moved on.
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function marenLine(state) {
  const f = state.flags;
  if (f.lit) {
    // First talk after the lamp is lit, Maren praises the order Pip
    // followed; the next time Pip talks to her, she gives the closing
    // line. marenWinPraised lives on flags, so a fresh night (R) clears
    // it with the rest of the flags.
    if (f.marenWinPraised) {
      return marenWinClosingLine();
    }
    f.marenWinPraised = true;
    return "There she burns! The ships will see us tonight. You did that, Pip — oil first, then the spark, just as I taught you.";
  }
  if (f.triedFlintEarly && !f.oiled) {
    return "I told you — oil first! The wick's still dry as bone. No harm done, lad. Oil, then spark.";
  }
  if (f.oiled) {
    if (f.lookedWindow) return "Good — the wick drinks the oil. Now the flint, one good strike, and the light will cut straight through that storm.";
    return 'Good — the wick drinks the oil. Now the flint. One good strike.';
  }
  if (f.talked) {
    if (f.lookedWindow) return "You saw the storm, didn't you? Then you know why the light matters. Oil first, mind — the can's in your satchel.";
    return "Oil first, mind. The can's in your satchel — the lamp won't take a spark on a dry wick.";
  }
  return "The lamp's gone dark, Pip. A lamp needs oil before a spark — oil first, then the flint, or you'll only singe the wick.";
}

export function lampExamineLine(state) {
  const f = state.flags;
  if (f.lit) return 'The lamp burns warm and steady, throwing gold across the bay.';
  if (f.oiled) return 'The wick glistens with oil, dark and glossy, waiting for a spark.';
  return "The lamp is cold and dark. The wick is dry — no spark will take it like this.";
}

export function windowLine(state) {
  return 'Rain hammers the glass. Somewhere out there, ships are waiting for our light.';
}

export function oilLine() {
  return 'You tip the oil can. The wick drinks it in, dark and glossy.';
}

export function flintEarlyLine() {
  return 'A spark catches — and dies. The dry wick will not take it.';
}

export function flintLitLine() {
  return 'The flint strikes — the lamp flares to life, gold spilling across the sea!';
}

export function winLine() {
  return 'The light is back. Dawn is coming up over Gull Rock, and every ship out there is safe tonight.';
}

export function marenWinClosingLine() {
  return 'The ships will see us now, Pip — you did it, apprentice.';
}
