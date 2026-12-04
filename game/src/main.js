// KESTREL — Deep Chart Survey: the game itself.
// Boots the canvas, runs the loop, and owns the expedition rules: scan a
// site to chart it, mine rocks for ore, dock at Helios Gate to refuel and
// sell, and finish the chart before the tanks run dry.

import { RULES, SHIP, VIEW_H, VIEW_W } from './config.js';
import { buildWorld, cometPosition, nearestRock, nearestSite, siteById, surveyedCount } from './world.js';
import { gravityPull, makeShip, shipSpeed, stepShip } from './ship.js';
import { makeInput, thrustVector } from './input.js';
import { addLog, makeLog } from './log.js';
import { makeSound } from './sound.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  world: buildWorld(),
  ship: makeShip(),
  input: makeInput(canvas),
  sound: makeSound(),
  camera: { x: 0, y: 0 },
  state: { phase: 'title', sol: 1, solClock: 0, started: false },
  hud: {
    fuel: RULES.startFuel,
    ore: RULES.startOre,
    credits: RULES.startCredits,
    surveyed: 0,
    surveyTotal: 8,
  },
  scan: null, // { site, progress } while a scan runs
  mining: null, // { rock, progress } while the laser runs
  banner: null,
};

game.world.log = makeLog();

// A staged screenshot state, e.g. game/index.html?shot=2.
const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
game.staged = false;
if (shot >= 1 && shot <= 4) {
  game.staged = true;
  applyShot(game, shot);
}

// The test hook: the playtest reads the live state through this.
window.__kestrel = game;

function showBanner(title, sub) {
  game.banner = { title, sub, at: game.world.elapsed };
}

function currentSol() {
  return game.state.sol;
}

function finishSurvey(site, value, label) {
  site.surveyed = true;
  game.hud.credits += value;
  game.hud.surveyed = surveyedCount(game.world);
  addLog(game.world.log, currentSol(), `${label} charted +${value} CR`, 'find');
  game.sound.discovery();
  showBanner(`${label.toUpperCase()} CHARTED`, `+${value} credits — the chart grows`);
  if (game.hud.surveyed >= game.hud.surveyTotal) {
    game.state.phase = 'won';
    addLog(game.world.log, currentSol(), 'CHART COMPLETE', 'find');
  }
}

function tryScan(dt) {
  const ship = game.ship;
  const site = nearestSite(game.world, ship.x, ship.y, SHIP.scanRange);
  const comet = cometPosition(game.world);
  const cometNear = Math.hypot(comet.x - ship.x, comet.y - ship.y) < SHIP.scanRange;
  const target = site || (cometNear ? game.world.comet : null);
  if (!target) {
    game.scan = null;
    return;
  }
  const already = target.id === 'comet' ? game.world.comet.surveyed : target.surveyed;
  if (already) {
    game.scan = null;
    return;
  }
  if (!game.scan || game.scan.site !== target) {
    game.scan = { site: target, progress: 0 };
    game.sound.scanPing();
  }
  game.scan.progress += dt / RULES.scanSeconds;
  if (game.scan.progress >= 1) {
    if (target.id === 'comet') {
      game.world.comet.surveyed = true;
      finishSurvey(game.world.comet, 80, 'Icarus Comet');
    } else if (target.kind === 'station') {
      finishSurvey(target, target.value, target.name);
    } else if (target.kind === 'gate') {
      target.surveyed = true;
      game.hud.surveyed = surveyedCount(game.world);
      addLog(game.world.log, currentSol(), 'Helios Gate logged on the chart', 'info');
      game.sound.discovery();
    } else {
      finishSurvey(target, target.value, target.name);
    }
    game.scan = null;
  }
}

function tryMine(dt) {
  const ship = game.ship;
  const rock = nearestRock(game.world, ship.x, ship.y, SHIP.mineRange);
  if (!rock) {
    game.mining = null;
    return;
  }
  if (!game.mining || game.mining.rock !== rock) {
    game.mining = { rock, progress: 0 };
  }
  game.mining.progress += dt / RULES.mineSeconds;
  if (Math.random() < dt * 6) game.sound.clink();
  if (game.mining.progress >= 1) {
    rock.mined = true;
    game.hud.ore += RULES.orePerRock;
    addLog(game.world.log, currentSol(), `Cracked a rock +${RULES.orePerRock} ore`, 'find');
    game.sound.discovery();
    game.mining = null;
  }
}

function tryDock(dt) {
  const gate = siteById(game.world, 'helios-gate');
  const d = Math.hypot(gate.x - game.ship.x, gate.y - game.ship.y) - gate.radius;
  if (d > SHIP.dockRange) return;
  // Sell ore first, then buy fuel with the credits.
  if (game.hud.ore > 0 && game.hud.fuel < SHIP.fuelCapacity) {
    const sale = game.hud.ore * 10;
    game.hud.credits += sale;
    addLog(game.world.log, currentSol(), `Sold ${game.hud.ore} ore at the Gate +${sale} CR`, 'info');
    game.hud.ore = 0;
  }
  if (game.hud.fuel < SHIP.fuelCapacity && game.hud.credits > 0) {
    const want = Math.min(
      SHIP.fuelCapacity - game.hud.fuel,
      RULES.refuelRate * dt,
      game.hud.credits / RULES.refuelCostPerUnit,
    );
    if (want > 0) {
      game.hud.fuel += want;
      game.hud.credits -= want * RULES.refuelCostPerUnit;
    }
  }
}

function update(dt) {
  const { world, ship, input, state } = game;
  // A staged screenshot holds still: the frame is the render, not the sim.
  if (game.staged) return;
  world.elapsed += dt;

  if (state.phase === 'title' || state.phase === 'won' || state.phase === 'stranded') {
    return;
  }

  // The mission clock: a new sol every RULES.solSeconds.
  state.solClock += dt;
  if (state.solClock >= RULES.solSeconds) {
    state.solClock -= RULES.solSeconds;
    state.sol += 1;
  }

  // Mouse click: fly to empty space, or to a site and scan on arrival.
  if (input.mouse.clicked) {
    input.mouse.clicked = false;
    const wx = input.mouse.x + game.camera.x;
    const wy = input.mouse.y + game.camera.y;
    const site = nearestSite(world, wx, wy, 260);
    if (site) {
      input.target = { x: site.x, y: site.y };
      input.targetSite = site.id;
    } else {
      input.target = { x: wx, y: wy };
      input.targetSite = null;
    }
  }

  // Arrived at a clicked site: scan it without another keypress.
  if (input.targetSite) {
    const site = siteById(world, input.targetSite);
    const d = Math.hypot(site.x - ship.x, site.y - ship.y) - site.radius;
    if (d < SHIP.scanRange) {
      input.keys.add('scan');
      input.target = null;
      input.targetSite = null;
    }
  }

  const thrust = thrustVector(input, ship, game.camera);
  const burned = stepShip(ship, thrust.x, thrust.y, dt, game.hud.fuel);
  game.hud.fuel = Math.max(0, game.hud.fuel - burned);
  gravityPull(ship, world, dt);
  game.sound.setThrust(ship.thrusting);

  if (input.keys.has('scan')) tryScan(dt);
  else game.scan = null;
  if (input.keys.has('mine')) tryMine(dt);
  else game.mining = null;
  tryDock(dt);

  // Stranded: out of fuel and barely moving, far from the Gate.
  const gate = siteById(world, 'helios-gate');
  const gateDist = Math.hypot(gate.x - ship.x, gate.y - ship.y) - gate.radius;
  if (game.hud.fuel <= 0 && shipSpeed(ship) < 12 && gateDist > SHIP.dockRange) {
    if (game.hud.credits >= RULES.rescueCost) {
      game.hud.credits -= RULES.rescueCost;
      game.hud.fuel = 30;
      addLog(world.log, currentSol(), `Rescue tug towed you home −${RULES.rescueCost} CR`, 'warn');
      game.sound.alarm();
      ship.x = gate.x + 120;
      ship.y = gate.y;
      ship.vx = 0;
      ship.vy = 0;
    } else {
      state.phase = 'stranded';
      game.sound.alarm();
    }
  }

  // Camera follows the ship, clamped to the chart.
  game.camera.x = Math.max(0, Math.min(4200 - VIEW_W, ship.x - VIEW_W / 2));
  game.camera.y = Math.max(0, Math.min(2600 - VIEW_H, ship.y - VIEW_H / 2));
}

function reset() {
  const fresh = buildWorld();
  fresh.log = makeLog();
  game.world = fresh;
  game.ship = makeShip();
  game.state = { phase: 'playing', sol: 1, solClock: 0, started: true };
  game.hud = {
    fuel: RULES.startFuel,
    ore: RULES.startOre,
    credits: RULES.startCredits,
    surveyed: 0,
    surveyTotal: 8,
  };
  game.scan = null;
  game.mining = null;
  game.banner = null;
  game.camera = { x: 0, y: 0 };
  addLog(game.world.log, 1, 'Left Helios Gate, tanks 78', 'info');
}

window.addEventListener('keydown', (event) => {
  game.sound.ensure();
  if (event.code === 'Enter' && game.state.phase === 'title') {
    game.state.phase = 'playing';
    game.state.started = true;
    addLog(game.world.log, 1, 'Left Helios Gate, tanks 78', 'info');
    addLog(game.world.log, 1, 'Survey window open: 7 sites', 'info');
  }
  if (event.code === 'KeyR' && (game.state.phase === 'won' || game.state.phase === 'stranded')) {
    reset();
  }
});

canvas.addEventListener('mousedown', () => {
  game.sound.ensure();
  if (game.state.phase === 'title') {
    game.state.phase = 'playing';
    game.state.started = true;
    addLog(game.world.log, 1, 'Left Helios Gate, tanks 78', 'info');
    addLog(game.world.log, 1, 'Survey window open: 7 sites', 'info');
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
