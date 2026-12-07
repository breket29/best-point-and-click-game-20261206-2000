// Breakwater Light — the three scenes and everything in them you can click.
// A hotspot knows where it stands, where Wren walks to reach it, and what
// happens when she arrives. Item pairings live in inventory.js; the talking
// lives in dialogue.js; this file only wires a place to its puzzle.
import { hasItem, addItem, narrate, setScene, countMoves, say } from './state.js';
import { talkToTobin, talkToSailor, winLines, NARRATOR } from './dialogue.js';
import { tryUseItem } from './inventory.js';

function take(state, id, line) {
  addItem(state, id);
  narrate(state, line, 3800);
  countMoves(state);
}

export const SCENES = {
  cottage: {
    hotspots: [
      {
        id: 'window', label: () => 'Storm window', walkX: 180,
        rect: { x: 70, y: 110, w: 180, h: 180 },
        onArrive: (s) => narrate(s, 'Rain lashes the glass. Out there, past the point, ships ride the swell blind.', 4200),
      },
      {
        id: 'hearth', label: () => 'The hearth', walkX: 365,
        rect: { x: 300, y: 360, w: 130, h: 180 },
        onArrive: (s) => narrate(s, 'Peat fire, low and kind. The cottage smells of smoke and wool.', 3600),
      },
      {
        id: 'tobin', label: () => 'Old Tobin', walkX: 540,
        rect: { x: 470, y: 330, w: 150, h: 230 },
        onArrive: (s) => { talkToTobin(s); countMoves(s); },
      },
      {
        id: 'coat', label: () => 'Tobin\u2019s coat', walkX: 695,
        rect: { x: 655, y: 180, w: 85, h: 150 },
        onArrive: (s) => {
          if (hasItem(s, 'brass-key') || s.flags.cupboardOpen) {
            narrate(s, 'The coat hangs empty now, swaying a little, as if it knows.', 3400);
          } else if (s.flags.tobinAwake) {
            narrate(s, 'Something heavy in the pocket — the brass key. Better to ask than to take.', 4200);
          } else {
            narrate(s, 'Tobin\u2019s coat, smelling of pipe smoke. Something heavy in the pocket.', 3800);
          }
        },
      },
      {
        id: 'cupboard', label: (s) => (s.flags.cupboardOpen ? 'Store cupboard (open)' : 'Store cupboard (locked)'), walkX: 850,
        rect: { x: 775, y: 170, w: 150, h: 330 },
        onArrive: (s) => {
          if (!s.flags.cupboardOpen) {
            if (hasItem(s, 'brass-key')) tryUseItem(s, 'brass-key', 'cupboard');
            else narrate(s, NARRATOR.needKey, 3600);
          } else {
            narrate(s, 'Empty now, but for the smell of oil and a coil of wick.', 3400);
          }
          countMoves(s);
        },
      },
      {
        id: 'drawer', label: () => 'The drawer', walkX: 1000,
        rect: { x: 945, y: 420, w: 115, h: 80 },
        visible: (s) => !hasItem(s, 'matches'),
        onArrive: (s) => take(s, 'matches', 'Matches — a waxed box, dry inside. One strike each.'),
      },
      {
        id: 'cloth-hook', label: () => 'Lens cloth', walkX: 1095,
        rect: { x: 1055, y: 150, w: 80, h: 95 },
        visible: (s) => !hasItem(s, 'lens-cloth') && !s.flags.lensClean,
        onArrive: (s) => take(s, 'lens-cloth', 'The lens cloth — soft linen, smelling faintly of vinegar.'),
      },
      {
        id: 'tool-chest', label: () => 'Tool chest', walkX: 1120,
        rect: { x: 1055, y: 465, w: 130, h: 95 },
        visible: (s) => !hasItem(s, 'wrench'),
        onArrive: (s) => take(s, 'wrench', 'The wrench — old, oiled, honest. It has freed worse bolts than this.'),
      },
      {
        id: 'blanket-chest', label: () => 'Blanket chest', walkX: 125,
        rect: { x: 55, y: 465, w: 140, h: 95 },
        visible: (s) => !hasItem(s, 'blanket') && !s.flags.sailorHelped,
        onArrive: (s) => take(s, 'blanket', 'A wool blanket, thick and dry, smelling of the hearth.'),
      },
      {
        id: 'lantern-hook', label: (s) => (s.flags.lanternLit ? 'Storm lantern (lit)' : 'Storm lantern'), walkX: 1180,
        rect: { x: 1145, y: 240, w: 75, h: 110 },
        visible: (s) => !hasItem(s, 'lantern') && !hasItem(s, 'lit-lantern'),
        onArrive: (s) => take(s, 'lantern', 'The storm lantern, glass and brass. Unlit — it needs a match.'),
      },
      {
        id: 'door', label: () => 'Out to the cliff path', walkX: 1235,
        rect: { x: 1205, y: 210, w: 65, h: 330 },
        onArrive: (s) => { setScene(s, 'cliff'); narrate(s, 'Rain, wind, and the tower above. The stairs are waiting.', 3800); },
      },
    ],
  },
  cliff: {
    hotspots: [
      {
        id: 'sea', label: () => 'The storm sea', walkX: 150,
        rect: { x: 40, y: 380, w: 240, h: 180 },
        onArrive: (s) => narrate(s, 'Waves break white on the rocks. Somewhere out there, ships wait for a light.', 4200),
      },
      {
        id: 'sailor', label: () => 'The shipwrecked sailor', walkX: 380,
        rect: { x: 310, y: 400, w: 140, h: 160 },
        onArrive: (s) => { talkToSailor(s); countMoves(s); },
      },
      {
        id: 'path-back', label: () => 'Back to the cottage', walkX: 90,
        rect: { x: 30, y: 150, w: 130, h: 130 },
        onArrive: (s) => setScene(s, 'cottage'),
      },
      {
        id: 'gate', label: (s) => (s.flags.gateOpen ? 'Tower gate (open)' : 'Tower gate (rusted shut)'), walkX: 950,
        rect: { x: 860, y: 230, w: 210, h: 330 },
        onArrive: (s) => {
          if (s.flags.gateOpen) { setScene(s, 'lamp'); return; }
          if (!s.flags.lanternLit) { narrate(s, NARRATOR.darkStairs, 4200); return; }
          if (hasItem(s, 'wrench')) { tryUseItem(s, 'wrench', 'gate'); countMoves(s); return; }
          narrate(s, NARRATOR.rustedGate, 3800);
        },
      },
    ],
  },
  lamp: {
    hotspots: [
      {
        id: 'lens', label: (s) => (s.flags.lensClean ? 'The great lens (clean)' : 'The great lens (salt-caked)'), walkX: 640,
        rect: { x: 510, y: 120, w: 260, h: 300 },
        onArrive: (s) => {
          // The lens IS the lamp: with the flint in hand, clicking it strikes.
          if (hasItem(s, 'flint') && s.flags.lensClean) {
            const wasWon = s.flags.won;
            tryUseItem(s, 'flint', 'lamp');
            if (s.flags.won && !wasWon) say(s, 'Breakwater Point', winLines(s));
            countMoves(s);
            return;
          }
          if (!s.flags.lensClean) {
            if (hasItem(s, 'lens-cloth')) tryUseItem(s, 'lens-cloth', 'lens');
            else narrate(s, NARRATOR.needClean, 3800);
          } else {
            narrate(s, 'Clear as a winter morning. The sea shines through it.', 3400);
          }
          countMoves(s);
        },
      },
      {
        id: 'reservoir', label: (s) => (s.flags.reservoirFull ? 'Reservoir (full)' : 'Reservoir (empty)'), walkX: 640,
        rect: { x: 550, y: 420, w: 180, h: 100 },
        onArrive: (s) => {
          if (!s.flags.reservoirFull) {
            if (hasItem(s, 'oil-can')) tryUseItem(s, 'oil-can', 'reservoir');
            else narrate(s, NARRATOR.needOil, 3600);
          } else {
            narrate(s, 'Full to the brim. The wick drinks it dark.', 3200);
          }
          countMoves(s);
        },
      },
      {
        id: 'bench', label: () => 'The workbench', walkX: 1010,
        rect: { x: 930, y: 420, w: 190, h: 100 },
        visible: (s) => !hasItem(s, 'flint'),
        onArrive: (s) => take(s, 'flint', NARRATOR.takeFlint),
      },
      {
        id: 'stairs-down', label: () => 'Down the tower stairs', walkX: 130,
        rect: { x: 55, y: 380, w: 150, h: 180 },
        onArrive: (s) => setScene(s, 'cliff'),
      },
    ],
  },
};

export function visibleHotspots(state) {
  return SCENES[state.scene].hotspots.filter((h) => !h.visible || h.visible(state));
}
