// Gull Rock Light — input: mouse and keyboard, and the cursor that answers back.
// One job: turn a pointer into a hover, a click into a walk order, and a key into
// a satchel choice. It never changes the story itself; main.js does that on arrival.
import { HOTSPOTS, INVENTORY_SLOTS } from './config.js';
import { toggleSelect } from './inventory.js';

function pointIn(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

export function hotspotAt(x, y) {
  for (const name of Object.keys(HOTSPOTS)) {
    if (pointIn(HOTSPOTS[name], x, y)) return name;
  }
  return null;
}

export function slotAt(x, y) {
  for (const slot of INVENTORY_SLOTS) {
    if (pointIn(slot, x, y)) return slot.id;
  }
  return null;
}

export function createInput(canvas, state, walkTo, restart) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function updateHover(event) {
    const { x, y } = toGameCoords(event);
    state.mouseX = x;
    state.mouseY = y;
    const hot = hotspotAt(x, y);
    state.hover = hot;
    canvas.style.cursor = hot !== null || slotAt(x, y) !== null ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', updateHover);
  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(event);
    const slot = slotAt(x, y);
    if (slot !== null) {
      toggleSelect(state, slot);
      return;
    }
    const hot = hotspotAt(x, y);
    if (hot !== null) {
      walkTo(HOTSPOTS[hot].walkTo, hot);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1') state.selected = state.selected === 'oil' ? null : 'oil';
    else if (event.key === '2') state.selected = state.selected === 'flint' ? null : 'flint';
    else if (event.key === 'Escape') state.selected = null;
    else if ((event.key === 'r' || event.key === 'R') && state.won) restart();
  });
}
