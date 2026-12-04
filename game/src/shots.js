// KESTREL — Deep Chart Survey: staged screenshots.
// `?shot=1..4` puts the game into a fixed, lively state so the screenshots
// are real renders of this code with dense, readable game state: the ship
// mid-flight, the log already written, the tanks and the chart part done.

import { RULES } from './config.js';
import { addLog } from './log.js';
import { siteById } from './world.js';

function seedLog(game, lines) {
  for (const line of lines) addLog(game.world.log, line.sol, line.text, line.kind);
}

function survey(game, id) {
  const site = siteById(game.world, id);
  if (site) site.surveyed = true;
}

export function applyShot(game, shot) {
  const { world, ship, hud, state } = game;
  state.phase = 'playing';
  state.started = true;

  if (shot === 1) {
    // Cover: racing past the Gilded Ring, two finds already logged.
    ship.x = 1680; ship.y = 600; ship.vx = 190; ship.vy = -40;
    ship.angle = -0.3;
    hud.fuel = 61; hud.ore = 6; hud.credits = 175;
    state.sol = 2;
    survey(game, 'ember-prime');
    survey(game, 'helios-gate');
    seedLog(game, [
      { sol: 2, text: 'Ember Prime charted +90 CR', kind: 'find' },
      { sol: 1, text: 'Left Helios Gate, tanks 78', kind: 'info' },
      { sol: 1, text: 'Survey window open: 7 sites', kind: 'info' },
    ]);
    game.banner = { title: 'EMBER PRIME CHARTED', sub: '+90 credits — the lava world is mapped', at: world.elapsed };
  } else if (shot === 2) {
    // Mining in the Shatterbelt at Glacies' edge, log busy, ore piling up.
    ship.x = 1420; ship.y = 1980; ship.vx = 30; ship.vy = 10;
    ship.angle = 0.5;
    hud.fuel = 44; hud.ore = 12; hud.credits = 260;
    state.sol = 3;
    survey(game, 'ember-prime');
    survey(game, 'gilded-ring');
    survey(game, 'helios-gate');
    world.rocks[3].mined = true;
    world.rocks[7].mined = true;
    game.mining = { rock: world.rocks[11], progress: 0.62 };
    seedLog(game, [
      { sol: 3, text: 'Cracked a rock +3 ore', kind: 'find' },
      { sol: 3, text: 'Gilded Ring charted +120 CR', kind: 'find' },
      { sol: 2, text: 'Ember Prime charted +90 CR', kind: 'find' },
      { sol: 2, text: 'Ore vein found in the belt', kind: 'info' },
    ]);
  } else if (shot === 3) {
    // Low fuel, limping home to Helios Gate with the scan half done.
    ship.x = 620; ship.y = 1240; ship.vx = 120; ship.vy = 60;
    ship.angle = -0.9;
    hud.fuel = 12; hud.ore = 9; hud.credits = 320;
    state.sol = 4;
    survey(game, 'ember-prime');
    survey(game, 'gilded-ring');
    survey(game, 'verdant');
    survey(game, 'glacies');
    game.scan = { site: siteById(world, 'helios-gate'), progress: 0.45 };
    seedLog(game, [
      { sol: 4, text: 'Glacies charted +100 CR', kind: 'find' },
      { sol: 4, text: 'LOW FUEL — burn wisely', kind: 'warn' },
      { sol: 3, text: 'Verdant charted +110 CR', kind: 'find' },
      { sol: 3, text: 'Sold 6 ore at the Gate +60 CR', kind: 'info' },
    ]);
  } else if (shot === 4) {
    // The chart complete: every site surveyed, the comet caught, won.
    // The ship rests beside The Hollow, clear of the victory text.
    ship.x = 3300; ship.y = 1650; ship.vx = 0; ship.vy = 0;
    ship.angle = -Math.PI / 2;
    hud.fuel = 38; hud.ore = 4; hud.credits = 810;
    state.sol = 6;
    for (const site of world.sites) site.surveyed = true;
    world.comet.surveyed = true;
    state.phase = 'won';
    seedLog(game, [
      { sol: 6, text: 'Icarus Comet charted +80 CR', kind: 'find' },
      { sol: 6, text: 'The Hollow charted +150 CR', kind: 'find' },
      { sol: 5, text: 'Glacies charted +100 CR', kind: 'find' },
      { sol: 5, text: 'CHART COMPLETE', kind: 'find' },
    ]);
  }
  hud.surveyed = world.sites.filter((s) => s.surveyed).length
    + (world.comet.surveyed ? 1 : 0);
  hud.surveyTotal = world.sites.length + 1;
  // The camera is frozen with the sim, so centre it on the ship here.
  game.camera.x = Math.max(0, Math.min(4200 - 1280, ship.x - 1280 / 2));
  game.camera.y = Math.max(0, Math.min(2600 - 720, ship.y - 720 / 2));
  // Shot 4: nudge the view up so the ship sits below the victory text.
  if (shot === 4) game.camera.y = Math.max(0, game.camera.y - 140);
  // Shots of a moving ship show its wake: seed the trail behind it and
  // light the engine, so thrust and drift read in a still frame.
  if (shot === 1 || shot === 3) {
    ship.thrusting = true;
    const speed = Math.hypot(ship.vx, ship.vy) || 1;
    const bx = ship.vx / speed;
    const by = ship.vy / speed;
    ship.trail = [];
    for (let i = 0; i <= 25; i++) {
      const back = (26 - i) * 7;
      ship.trail.push({ x: ship.x - bx * back, y: ship.y - by * back });
    }
  }
  void RULES;
}
