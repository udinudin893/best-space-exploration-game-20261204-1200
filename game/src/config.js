// KESTREL — Deep Chart Survey: world configuration.
// Every number that shapes the fiction lives here: the chart, its sites,
// the ship's tanks and the expedition's scoring. Nothing here is copied
// from any other game; the names, places and values are this game's own.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The chart is bigger than one screen; the camera follows the ship.
export const WORLD_W = 4200;
export const WORLD_H = 2600;

// Ship handling: thrust, drag and the fuel a burn costs.
export const SHIP = {
  radius: 14,
  thrust: 260, // px/s^2 while a thruster is held
  maxSpeed: 340,
  drag: 0.35, // per second, gentle so drift is felt
  fuelCapacity: 100,
  burnPerSecond: 6.5, // fuel per second of thrust
  scanRange: 190, // must be this close to scan a site
  mineRange: 150,
  dockRange: 170, // distance from Helios Gate that refuels
};

// Expedition rules.
export const RULES = {
  startFuel: 78,
  startOre: 0,
  startCredits: 40,
  scanSeconds: 2.0, // hold the scan to finish it
  mineSeconds: 1.6, // hold the laser on a rock to crack it
  orePerRock: 3,
  refuelRate: 26, // fuel per second while docked
  refuelCostPerUnit: 1, // credits per unit of fuel
  rescueCost: 25, // credits a rescue tug charges when stranded
  solSeconds: 75, // one mission sol lasts this long
  winSurveysNeeded: 7, // survey every site to complete the chart
};

// One entry per place worth reaching. `kind` drives how it is drawn and
// what it pays: world (survey for credits), belt (mine ore), station
// (a cache), gate (refuel). `value` is the survey payout in credits.
export const SITES = [
  {
    id: 'helios-gate', name: 'Helios Gate', kind: 'gate',
    x: 420, y: 1300, radius: 64, color: '#e8b64c',
    blurb: 'Home berth. Dock here to refuel.',
    value: 0,
  },
  {
    id: 'ember-prime', name: 'Ember Prime', kind: 'world',
    x: 1150, y: 520, radius: 92, color: '#ff5a2a',
    blurb: 'A lava world, still cooling from its birth.',
    value: 90,
  },
  {
    id: 'gilded-ring', name: 'The Gilded Ring', kind: 'world',
    x: 2050, y: 420, radius: 130, color: '#d9a441',
    blurb: 'A banded giant wearing a ring of bright ice.',
    value: 120,
  },
  {
    id: 'verdant', name: 'Verdant', kind: 'world',
    x: 3050, y: 700, radius: 104, color: '#4fc46a',
    blurb: 'A green world under a single white moon.',
    value: 110,
  },
  {
    id: 'the-hollow', name: 'The Hollow', kind: 'station',
    x: 3550, y: 1500, radius: 58, color: '#9fb4d8',
    blurb: 'A silent derelict. Something glints inside.',
    value: 150,
  },
  {
    id: 'glacies', name: 'Glacies', kind: 'world',
    x: 2900, y: 2050, radius: 96, color: '#a8d8f0',
    blurb: 'An ice world with seas frozen mid-wave.',
    value: 100,
  },
  {
    id: 'shatterbelt', name: 'The Shatterbelt', kind: 'belt',
    x: 1250, y: 2050, radius: 150, color: '#c9a37e',
    blurb: 'A broken moon. Its rocks hide rich ore.',
    value: 0,
  },
];

// The wandering bonus target: a comet on a slow loop across the chart.
export const COMET = {
  name: 'Icarus Comet',
  orbitCenterX: 2100, orbitCenterY: 1300,
  orbitRX: 1650, orbitRY: 950,
  periodSeconds: 240,
  radius: 26, color: '#7fe0ff',
  value: 80,
};

// Points of light behind everything: three parallax layers.
export const STAR_LAYERS = [
  { count: 520, size: 1, parallax: 0.15, brightness: 0.6 },
  { count: 320, size: 2, parallax: 0.35, brightness: 0.85 },
  { count: 160, size: 2, parallax: 0.6, brightness: 1.0 },
];

// Faint colour washes, so no frame is ever just black void.
export const NEBULAE = [
  { x: 900, y: 700, radius: 700, color: 'rgba(64, 40, 110, 0.20)' },
  { x: 2400, y: 600, radius: 800, color: 'rgba(16, 70, 90, 0.18)' },
  { x: 3300, y: 1200, radius: 750, color: 'rgba(110, 50, 40, 0.14)' },
  { x: 1500, y: 2100, radius: 800, color: 'rgba(30, 80, 60, 0.16)' },
  { x: 3100, y: 2200, radius: 700, color: 'rgba(70, 50, 110, 0.18)' },
  { x: 2100, y: 1400, radius: 900, color: 'rgba(40, 60, 110, 0.10)' },
];

// Palette for the interface, so the fiction stays one colour story.
export const UI = {
  panel: 'rgba(8, 18, 34, 0.82)',
  panelEdge: 'rgba(127, 224, 255, 0.35)',
  text: '#d8ecff',
  dim: '#8fb0cc',
  accent: '#7fe0ff',
  gold: '#e8b64c',
  danger: '#ff6a4d',
  good: '#7be495',
};
