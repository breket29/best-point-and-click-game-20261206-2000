// Breakwater Light — configuration: canvas size, palette and scene geometry.
// Every number the painters and the walk-then-act loop share lives here, so a
// scene can be re-tuned in one place without touching the logic.
export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 560; // the ground line Wren walks on in every scene
export const WALK_SPEED = 300; // pixels per second
export const PLAYER_HOME = { cottage: 640, cliff: 180, lamp: 640 };

export const PALETTE = {
  nightSky: '#1b2a4a',
  stormSky: '#232c3d',
  seaDark: '#12233a',
  seaLight: '#2e4d6e',
  cottageWall: '#6b4a2f',
  cottageWallDark: '#4e3520',
  woodDark: '#3a2716',
  woodMid: '#7a5230',
  woodLight: '#a67c4e',
  hearthGlow: '#ff9a3c',
  hearthDeep: '#c33d12',
  lampGold: '#ffd76a',
  lampBright: '#fff3b0',
  brass: '#c9a227',
  clothBlue: '#3f6ea5',
  cloak: '#274b63',
  cloakDark: '#1b3547',
  skin: '#e8b88a',
  hair: '#2e1d12',
  rain: '#9db8d6',
  text: '#f4ead8',
  textDim: '#c9b896',
  panel: '#1c1410',
  panelEdge: '#8a6a3f',
  gold: '#ffd76a',
};

export const SCENE_ORDER = ['cottage', 'cliff', 'lamp'];
export const SCENE_TITLE = {
  cottage: "The Keeper's Cottage — Breakwater Point",
  cliff: 'The Cliff Path — rain on the tower steps',
  lamp: 'The Lamp Room — the great lens sleeps',
};
export const OBJECTIVE = {
  cottage: 'Find lamp oil and tools, then climb to the lamp room.',
  cliff: 'Light the way, free the rusted gate, climb the tower.',
  lamp: 'Clean the lens, fill the reservoir, strike the flint.',
};
