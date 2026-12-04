// KESTREL — Deep Chart Survey: the ship.
// Thrust, drift and fuel. The ship never stops dead: cut the engines and
// it keeps gliding, so every burn is a decision about where you will end up.

import { SHIP } from './config.js';

export function makeShip() {
  return {
    x: 560, y: 1300, // parked just off Helios Gate
    vx: 0, vy: 0,
    angle: -Math.PI / 2, // nose up, ready to leave the berth
    thrusting: false,
    trail: [], // recent positions, drawn as the engine wake
  };
}

// Steer with a thrust vector (ax, ay in -1..1) for dt seconds.
// Returns the fuel burned, so the caller can drain the tank.
export function stepShip(ship, ax, ay, dt, fuel) {
  const mag = Math.hypot(ax, ay);
  let burned = 0;
  if (mag > 0.01 && fuel > 0) {
    const nx = ax / mag;
    const ny = ay / mag;
    ship.vx += nx * SHIP.thrust * dt;
    ship.vy += ny * SHIP.thrust * dt;
    ship.angle = Math.atan2(ny, nx);
    ship.thrusting = true;
    burned = SHIP.burnPerSecond * dt;
  } else {
    ship.thrusting = false;
  }

  // Drag is gentle: the ship slows, but never on a dime.
  const dragFactor = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;

  // Cap the speed so the chart stays readable.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // The chart has edges; bounce softly off them instead of leaving it.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > 4160) { ship.x = 4160; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > 2560) { ship.y = 2560; ship.vy = -Math.abs(ship.vy) * 0.4; }

  // Keep a short wake behind the engines.
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 26) ship.trail.shift();

  return burned;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

// A big world's pull: a gentle tug toward its centre when close, so
// flying past a giant bends your course and slingshots feel real.
export function gravityPull(ship, world, dt) {
  for (const site of world.sites) {
    if (site.kind !== 'world') continue;
    const dx = site.x - ship.x;
    const dy = site.y - ship.y;
    const d = Math.hypot(dx, dy);
    const reach = site.radius + 260;
    if (d < reach && d > site.radius + 10) {
      const pull = 46 * (1 - d / reach) * dt;
      ship.vx += (dx / d) * pull;
      ship.vy += (dy / d) * pull;
    }
  }
}
