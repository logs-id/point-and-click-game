// Shared constants for The Lantern Keeper's Door: canvas size, palette, ground line,
// hotspot rectangles (world coordinates) and the win conditions.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 560; // the path Mira and Tomas stand on
export const WALK_SPEED = 260; // px per second

export const COLORS = {
  skyTop: '#2b1d4e',
  skyMid: '#7a3b5e',
  skyLow: '#e8703a',
  sea: '#1d3a5f',
  seaDeep: '#12294a',
  sand: '#c9a06a',
  sandDark: '#a67c4e',
  cottage: '#f2e3c2',
  cottageRoof: '#8a4a3a',
  shed: '#6b4a2f',
  tower: '#e8dcc0',
  towerBand: '#b8452f',
  lampGlow: '#ffd76a',
  ink: '#241a12',
  panel: 'rgba(24, 16, 10, 0.88)',
  panelEdge: '#d9a441',
  text: '#f7ead0',
  textDim: '#cbb28a',
  hot: '#ffd76a',
};

// Hotspots: id, label, rect (x, y, w, h in world coords), and where Mira stands to use it.
export const HOTSPOTS = [
  { id: 'key', label: 'Brass key', x: 96, y: 398, w: 70, h: 90, standX: 150 },
  { id: 'tomas', label: 'Old Tomas', x: 560, y: 420, w: 110, h: 140, standX: 520 },
  { id: 'cellar', label: 'Cellar door', x: 470, y: 500, w: 100, h: 62, standX: 430 },
  { id: 'lamp', label: 'Lighthouse lamp', x: 1050, y: 130, w: 120, h: 130, standX: 1010 },
];

export const ITEMS = {
  key: { name: 'Brass key', blurb: 'Heavy, warm from the sun. It should open the cellar.' },
  oil: { name: 'Oil can', blurb: 'Full of lamp oil. The lighthouse lamp is waiting.' },
};

// The three tasks the objective line tracks, in order.
export const TASKS = [
  'Find the brass key',
  'Ask Old Tomas about the lamp',
  'Oil the lighthouse lamp',
];
