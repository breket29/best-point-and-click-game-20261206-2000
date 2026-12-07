// Gull Rock Light — game state: where Pip stands, what he carries, what happened.
// One job: the facts of a playthrough. Dialogue and rendering read this, never rewrite it.
export function createGameState() {
  return {
    time: 0,
    pipX: 640,
    pipTargetX: null,
    facing: -1,
    walking: false,
    pendingAction: null,
    selected: null,
    hover: null,
    mouseX: 0,
    mouseY: 0,
    won: false,
    flags: {
      talked: false,
      lookedWindow: false,
      oiled: false,
      triedFlintEarly: false,
      lit: false,
    },
    dialogue: {
      speaker: 'Maren',
      text: "Pip! The lamp's gone dark, and the storm is coming in. Come here, lad — we have one night to save the ships.",
    },
  };
}

export function resetGameState(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
