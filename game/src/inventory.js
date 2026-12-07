// Gull Rock Light — inventory: the two objects in Pip's satchel.
// One job: what the player carries and which object is in his hand.
export const ITEMS = [
  { id: 'oil', name: 'Oil Can', detail: 'Brass, half full' },
  { id: 'flint', name: 'Flint Striker', detail: 'Steel and stone' },
];

export function itemById(id) {
  return ITEMS.find((item) => item.id === id) ?? null;
}

export function isUsed(state, id) {
  if (id === 'oil') return state.flags.oiled;
  return false;
}

export function toggleSelect(state, id) {
  state.selected = state.selected === id ? null : id;
}

export function selectedItem(state) {
  return state.selected === null ? null : itemById(state.selected);
}
