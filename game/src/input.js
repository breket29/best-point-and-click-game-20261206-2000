// Breakwater Light — mouse, keyboard and the answering cursor. A click is
// never instant magic: Wren walks to the hotspot first, then the action runs,
// and the cursor always says what a click will do before it happens.
import { VIEW } from './config.js';
import { visibleHotspots } from './puzzles.js';
import { selectItem, tryUseItem, tryCombine } from './inventory.js';
import { ITEM_DEFS, advanceDialogue } from './state.js';

export function createInput(state, canvas, onRequestRedraw) {
  const input = {
    mouseX: -1,
    mouseY: -1,
    hover: null, // the hotspot under the cursor, or null
    hoverSlot: -1, // inventory slot under the cursor, or -1
  };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function hotspotAt(x, y) {
    for (const h of visibleHotspots(state)) {
      const r = h.rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
    }
    return null;
  }

  function slotAt(x, y) {
    const { STRIP } = { STRIP: { x: 40, y: 648, slot: 76, gap: 10 } };
    if (y < STRIP.y || y > STRIP.y + 56) return -1;
    const i = Math.floor((x - STRIP.x) / (STRIP.slot + STRIP.gap));
    if (i < 0 || i >= state.inventory.length) return -1;
    const sx = STRIP.x + i * (STRIP.slot + STRIP.gap);
    return x >= sx && x <= sx + STRIP.slot ? i : -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.hover = hotspotAt(p.x, p.y);
    input.hoverSlot = slotAt(p.x, p.y);
    canvas.style.cursor = input.hover || input.hoverSlot !== -1 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouseX = -1;
    input.mouseY = -1;
    input.hover = null;
    input.hoverSlot = -1;
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPos(event);
    handleClick(state, p.x, p.y, input);
    onRequestRedraw();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.selected = null;
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (state.flags.won) window.location.reload();
      return;
    }
    const n = Number.parseInt(event.key, 10);
    if (n >= 1 && n <= state.inventory.length) {
      selectItem(state, state.inventory[n - 1]);
    }
    if (event.key === ' ' || event.key === 'Enter') {
      advanceDialogue(state);
    }
  });

  return input;
}

export function handleClick(state, x, y, input) {
  // A dialogue choice answers first: the buttons own the click.
  if (state.dialogue && state.dialogue.choices && state.dialogue.index >= state.dialogue.lines.length - 1) {
    const choice = choiceAt(state, x, y);
    if (choice) {
      state.dialogue = null;
      choice.run();
      return;
    }
  }
  // Clicking anywhere else advances the dialogue, then stops.
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  // Inventory slots select an item to use — or, with an item already in
  // hand, combine the two items (matches + lantern = a lit lantern).
  const slot = slotIndexAt(state, x, y);
  if (slot !== -1) {
    const clicked = state.inventory[slot];
    if (state.selected && clicked !== state.selected) {
      const held = state.selected;
      state.selected = null;
      tryCombine(state, held, clicked);
    } else {
      selectItem(state, clicked);
    }
    return;
  }
  if (state.flags.won) return;
  const hotspot = hotspotAtPoint(state, x, y);
  if (!hotspot) return;
  // An item in hand is used on the hotspot; otherwise Wren walks over and
  // the hotspot does its own thing (which may use an item she carries).
  if (state.selected) {
    const used = state.selected;
    state.selected = null;
    // The lens is the lamp: a flint struck at the lens lights the lamp.
    const target = used === 'flint' && (hotspot.id === 'lens' || hotspot.id === 'reservoir') ? 'lamp' : hotspot.id;
    walkTo(state, hotspot.walkX, () => tryUseItem(state, used, target));
    return;
  }
  walkTo(state, hotspot.walkX, () => hotspot.onArrive(state));
}

function slotIndexAt(state, x, y) {
  if (y < 648 || y > 704) return -1;
  const i = Math.floor((x - 40) / 86);
  if (i < 0 || i >= state.inventory.length) return -1;
  const sx = 40 + i * 86;
  return x >= sx && x <= sx + 76 ? i : -1;
}

function hotspotAtPoint(state, x, y) {
  for (const h of visibleHotspots(state)) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

export function choiceAt(state, x, y) {
  const d = state.dialogue;
  if (!d || !d.choices) return null;
  // Choice buttons are drawn stacked at the bottom of the dialogue box.
  const boxY = 470;
  const btnH = 44;
  const btnW = 560;
  const btnX = (VIEW.width - btnW) / 2;
  for (let i = 0; i < d.choices.length; i++) {
    const by = boxY + 74 + i * (btnH + 8);
    if (x >= btnX && x <= btnX + btnW && y >= by && y <= by + btnH) return d.choices[i];
  }
  return null;
}

export function walkTo(state, x, then) {
  state.walkTarget = Math.max(30, Math.min(VIEW.width - 30, x));
  state.walkThen = then || null;
  state.walking = true;
  if (Math.abs(state.playerX - state.walkTarget) < 4) {
    arrive(state);
  }
}

export function arrive(state) {
  state.walking = false;
  state.walkTarget = null;
  const then = state.walkThen;
  state.walkThen = null;
  if (then) then();
}

export function updateWalk(state, dt) {
  if (!state.walking || state.walkTarget === null) return;
  const dx = state.walkTarget - state.playerX;
  const step = (300 * dt) / 1000;
  if (Math.abs(dx) <= step) {
    state.playerX = state.walkTarget;
    arrive(state);
  } else {
    state.playerX += Math.sign(dx) * step;
    state.facing = dx > 0 ? 1 : -1;
  }
}
