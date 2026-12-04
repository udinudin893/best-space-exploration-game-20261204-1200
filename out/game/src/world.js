// KESTREL — Deep Chart Survey: the world.
// Builds the starfield, the mineable rocks of the Shatterbelt and the
// comet's slow loop, and keeps each site's survey state.

import { COMET, SITES, STAR_LAYERS, WORLD_H, WORLD_W } from './config.js';

// A tiny deterministic random source so the chart is the same every run.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildWorld() {
  const rng = makeRng(20261204);

  const stars = [];
  for (const layer of STAR_LAYERS) {
    for (let i = 0; i < layer.count; i++) {
      stars.push({
        x: rng() * WORLD_W,
        y: rng() * WORLD_H,
        size: layer.size,
        parallax: layer.parallax,
        brightness: layer.brightness,
        twinkle: rng() * Math.PI * 2,
      });
    }
  }

  // The Shatterbelt's rocks: each one can be mined once for ore.
  const belt = SITES.find((s) => s.id === 'shatterbelt');
  const rocks = [];
  for (let i = 0; i < 26; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = 40 + rng() * (belt.radius + 60);
    rocks.push({
      x: belt.x + Math.cos(angle) * dist,
      y: belt.y + Math.sin(angle) * dist * 0.8,
      radius: 7 + rng() * 11,
      mined: false,
      spin: rng() * Math.PI * 2,
    });
  }

  const sites = SITES.map((s) => ({ ...s, surveyed: false }));

  return {
    stars,
    rocks,
    sites,
    comet: { ...COMET, id: 'comet', surveyed: false, angle: 0.6 },
    elapsed: 0,
  };
}

export function siteById(world, id) {
  return world.sites.find((s) => s.id === id);
}

export function surveyedCount(world) {
  return world.sites.filter((s) => s.surveyed).length
    + (world.comet.surveyed ? 1 : 0);
}

// The comet drifts along its ellipse; its position is a function of time.
export function cometPosition(world) {
  const c = world.comet;
  const t = (world.elapsed / c.periodSeconds) * Math.PI * 2 + c.angle;
  return {
    x: c.orbitCenterX + Math.cos(t) * c.orbitRX,
    y: c.orbitCenterY + Math.sin(t) * c.orbitRY,
  };
}

export function nearestRock(world, x, y, maxDist) {
  let best = null;
  let bestDist = maxDist;
  for (const rock of world.rocks) {
    if (rock.mined) continue;
    const d = Math.hypot(rock.x - x, rock.y - y);
    if (d < bestDist) {
      best = rock;
      bestDist = d;
    }
  }
  return best;
}

export function nearestSite(world, x, y, maxDist) {
  let best = null;
  let bestDist = maxDist;
  for (const site of world.sites) {
    const d = Math.hypot(site.x - x, site.y - y) - site.radius;
    if (d < bestDist) {
      best = site;
      bestDist = d;
    }
  }
  return best;
}
