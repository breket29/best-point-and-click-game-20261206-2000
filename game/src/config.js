// Gull Rock Light — configuration: canvas size, palette, hotspot geometry.
// One job: the numbers every other file agrees on. Nothing here draws or decides.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_Y = 566;

export const WALK_SPEED = 430;

export const PALETTE = {
  wallTop: '#8a6f5c',
  wallBottom: '#6b5344',
  wainscot: '#4c382c',
  floorA: '#7a5a3c',
  floorB: '#6b4c31',
  rug: '#7e3b3b',
  rugTrim: '#d9a441',
  skyDusk: '#2e3a5e',
  skyHorizon: '#c96f3f',
  sea: '#233246',
  brass: '#c9973f',
  brassDark: '#8a6a26',
  glassDark: '#3a4a5e',
  lampGlow: '#ffd97a',
  parchment: '#f2e3c2',
  parchmentEdge: '#a8845a',
  ink: '#2e2118',
  marenShawl: '#5e4a7a',
  pipCoat: '#2e6b6b',
  pipSkin: '#e8b98d',
  gold: '#e8b23f',
};

export const HOTSPOTS = {
  maren: { x: 96, y: 330, w: 190, h: 236, walkTo: 300, label: 'Talk to Maren' },
  window: { x: 452, y: 84, w: 260, h: 220, walkTo: 580, label: 'Look out the window' },
  lamp: { x: 936, y: 150, w: 210, h: 330, walkTo: 920, label: 'The lighthouse lamp' },
};

export const INVENTORY_SLOTS = [
  { id: 'oil', x: 470, y: 672, w: 150, h: 40 },
  { id: 'flint', x: 640, y: 672, w: 150, h: 40 },
];
