// KESTREL — Deep Chart Survey: rendering.
// Everything the player sees is drawn here on one canvas: the starfield,
// each world's own face, the ship and its wake, and the expedition HUD
// (fuel, ore, credits, sols, chart progress and the discovery log).

import { NEBULAE, SHIP, UI, VIEW_H, VIEW_W, WORLD_H, WORLD_W } from './config.js';
import { cometPosition } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = UI.panel;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = UI.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawBar(ctx, x, y, w, h, fraction, fill, empty) {
  ctx.fillStyle = empty || 'rgba(255,255,255,0.12)';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  if (fraction > 0) {
    ctx.fillStyle = fill;
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, fraction)), h, 4);
    ctx.fill();
  }
}

// Each world gets its own face, so the chart reads as places, not dots.
function drawSiteBody(ctx, site, time) {
  const { x, y, radius: r } = site;
  ctx.save();
  ctx.translate(x, y);

  if (site.id === 'ember-prime') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffb347');
    g.addColorStop(0.55, '#e8441c');
    g.addColorStop(1, '#7a1508');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 200, 90, 0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35 + time * 0.05;
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.35 + i * 0.11), a, a + 1.1);
      ctx.stroke();
    }
  } else if (site.id === 'gilded-ring') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#f4d98c');
    g.addColorStop(0.6, '#c98f2e');
    g.addColorStop(1, '#7a5514');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(232, 182, 76, 0.5)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.55 + i * 0.14), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(244, 217, 140, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.7, r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.95, r * 0.55, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  } else if (site.id === 'verdant') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#8fe6a8');
    g.addColorStop(0.55, '#3d9e57');
    g.addColorStop(1, '#1c5230');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(220, 245, 220, 0.5)';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.4, r * 0.3, r * 0.16, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // Verdant's white moon.
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath(); ctx.arc(r * 1.15, -r * 0.9, r * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (site.id === 'glacies') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#eef8ff');
    g.addColorStop(0.55, '#a8d8f0');
    g.addColorStop(1, '#5d8fb0');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.25 + 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
      ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
      ctx.stroke();
    }
  } else if (site.id === 'the-hollow') {
    // A dead world: cratered, ridged, its old dome cracked open.
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#8b9bb5');
    g.addColorStop(0.6, '#5d6f8c');
    g.addColorStop(1, '#333f55');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    // Craters: darker bowls with a lit rim.
    const craters = [
      [-0.35, -0.25, 0.22], [0.3, 0.1, 0.17], [-0.05, 0.45, 0.13],
      [0.45, -0.4, 0.11], [-0.55, 0.3, 0.09],
    ];
    for (const [cx, cy, cr] of craters) {
      ctx.fillStyle = 'rgba(20, 28, 44, 0.65)';
      ctx.beginPath(); ctx.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(200, 215, 235, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx * r, cy * r, cr * r, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
    }
    // The cracked dome: a pale ring, split open, with one blinking light.
    ctx.strokeStyle = 'rgba(220, 230, 245, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, -0.4, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 2.8, 5.6); ctx.stroke();
    ctx.fillStyle = (Math.sin(time * 2) > 0) ? '#ffd76a' : '#8a6a2a';
    ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.3, 4, 0, Math.PI * 2); ctx.fill();
  } else if (site.id === 'helios-gate') {
    // A real station: a hub, four docking arms, lit windows, a guide ring.
    ctx.fillStyle = '#2c3a52';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#42546f';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
    // Docking arms.
    ctx.strokeStyle = '#7c8ea8';
    ctx.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45);
      ctx.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05);
      ctx.stroke();
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lit windows around the hub.
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + time * 0.05;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.53, Math.sin(a) * r * 0.53, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Guide ring.
    ctx.strokeStyle = 'rgba(127, 224, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2); ctx.stroke();
  } else if (site.id === 'shatterbelt') {
    ctx.strokeStyle = 'rgba(201, 163, 126, 0.55)';
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawShip(ctx, ship, time) {
  // Engine wake: a fading trail of the last positions.
  ctx.save();
  for (let i = 0; i < ship.trail.length; i++) {
    const p = ship.trail[i];
    const alpha = (i / ship.trail.length) * 0.28;
    ctx.fillStyle = `rgba(127, 224, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 + (i / ship.trail.length) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flicker = 14 + Math.sin(time * 40) * 5;
    const flame = ctx.createLinearGradient(-12, 0, -12 - flicker, 0);
    flame.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
    flame.addColorStop(1, 'rgba(255, 90, 42, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(-12 - flicker, 0);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
  }
  // The Kestrel: a dart hull with swept wings, pale against the dark.
  ctx.fillStyle = '#dfe9f5';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -11);
  ctx.lineTo(-6, -4);
  ctx.lineTo(-14, -14);
  ctx.lineTo(-12, 0);
  ctx.lineTo(-14, 14);
  ctx.lineTo(-6, 4);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fe0ff';
  ctx.beginPath();
  ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function render(ctx, game) {
  const { world, ship, camera, state, hud } = game;
  const time = world.elapsed;
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // Starfield with parallax: each layer shifts a little with the camera.
  for (const star of world.stars) {
    const sx = star.x - camera.x * (1 - star.parallax);
    const sy = star.y - camera.y * (1 - star.parallax);
    if (sx < -10 || sx > VIEW_W + 10 || sy < -10 || sy > VIEW_H + 10) continue;
    const tw = 0.75 + 0.25 * Math.sin(time * 1.5 + star.twinkle);
    ctx.fillStyle = `rgba(220, 235, 255, ${star.brightness * tw})`;
    ctx.fillRect(sx, sy, star.size, star.size);
  }

  // Nebula washes, so no frame is ever just black void.
  for (const neb of NEBULAE) {
    const g = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.radius);
    g.addColorStop(0, neb.color);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(neb.x - neb.radius, neb.y - neb.radius, neb.radius * 2, neb.radius * 2);
  }

  // A faint route line from the ship to its autopilot target.
  if (game.input.target) {
    ctx.strokeStyle = 'rgba(127, 224, 255, 0.5)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(game.input.target.x, game.input.target.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(127, 224, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(game.input.target.x, game.input.target.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // The comet, with its glowing tail.
  const comet = cometPosition(world);
  ctx.save();
  ctx.translate(comet.x, comet.y);
  const tailAngle = Math.atan2(comet.y - world.comet.orbitCenterY, comet.x - world.comet.orbitCenterX);
  const tail = ctx.createLinearGradient(0, 0, -Math.cos(tailAngle) * 90, -Math.sin(tailAngle) * 90);
  tail.addColorStop(0, 'rgba(127, 224, 255, 0.7)');
  tail.addColorStop(1, 'rgba(127, 224, 255, 0)');
  ctx.strokeStyle = tail;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-Math.cos(tailAngle) * 90, -Math.sin(tailAngle) * 90);
  ctx.stroke();
  ctx.fillStyle = '#cfeeff';
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Mineable rocks.
  for (const rock of world.rocks) {
    if (rock.mined) continue;
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.spin);
    ctx.fillStyle = '#8a6f52';
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const rr = rock.radius * (0.75 + ((i * 37) % 10) / 40);
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(-rock.radius * 0.3, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Sites, each with its name tag and a marker while it waits to be found.
  for (const site of world.sites) {
    drawSiteBody(ctx, site, time);
    ctx.fillStyle = site.surveyed ? UI.good : UI.text;
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(site.name.toUpperCase(), site.x, site.y + site.radius + 22);
    if (!site.surveyed) {
      ctx.fillStyle = UI.gold;
      ctx.font = '12px monospace';
      ctx.fillText(site.kind === 'gate' ? '· REFUEL ·' : site.kind === 'belt' ? '· MINE ORE ·' : '· UNSURVEYED ·', site.x, site.y + site.radius + 40);
    } else {
      ctx.fillStyle = UI.good;
      ctx.font = '12px monospace';
      ctx.fillText('✓ CHARTED', site.x, site.y + site.radius + 40);
    }
    // Scan ring while a scan is running on this site.
    if (game.scan && game.scan.site === site) {
      const p = game.scan.progress;
      ctx.strokeStyle = `rgba(127, 224, 255, ${0.4 + p * 0.6})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(site.x, site.y, site.radius + 18 + p * 26, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = world.comet.surveyed ? UI.good : UI.text;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ICARUS COMET', comet.x, comet.y + 30);
  if (!world.comet.surveyed) {
    ctx.fillStyle = UI.gold;
    ctx.font = '12px monospace';
    ctx.fillText('· MOVING TARGET ·', comet.x, comet.y + 46);
  }

  drawShip(ctx, ship, time);

  // Scan beam: a live line from the ship to whatever it is scanning,
  // and gold sparks flying rock-to-ship while the laser runs.
  if (game.scan) {
    const target = game.scan.site.id === 'comet'
      ? cometPosition(world)
      : { x: game.scan.site.x, y: game.scan.site.y };
    ctx.strokeStyle = `rgba(127, 224, 255, ${0.35 + game.scan.progress * 0.5})`;
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(target.x, target.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (game.mining) {
    const rock = game.mining.rock;
    for (let i = 0; i < 5; i++) {
      const f = ((game.mining.progress * 2 + i * 0.2) % 1);
      const sx = rock.x + (ship.x - rock.x) * f;
      const sy = rock.y + (ship.y - rock.y) * f;
      ctx.fillStyle = `rgba(232, 182, 76, ${1 - f})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  drawHud(ctx, game);
  if (state.phase === 'title') drawTitle(ctx, game);
  if (state.phase === 'won') drawWon(ctx, game);
  if (state.phase === 'stranded') drawStranded(ctx, game);
  if (game.banner) drawBanner(ctx, game.banner, time);
}

function drawHud(ctx, game) {
  const { hud, world, ship, state, camera } = game;
  const top = 12;

  // Left cluster: resources.
  drawPanel(ctx, 12, top, 400, 86);
  ctx.fillStyle = UI.dim;
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('RSV KESTREL — DEEP CHART SURVEY', 24, top + 16);
  ctx.fillStyle = UI.text;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`FUEL ${Math.max(0, Math.floor(hud.fuel))}`, 24, top + 40);
  const fuelColor = hud.fuel < 20 ? UI.danger : hud.fuel < 45 ? UI.gold : UI.good;
  drawBar(ctx, 96, top + 29, 120, 12, hud.fuel / SHIP.fuelCapacity, fuelColor);
  ctx.fillText(`ORE ${hud.ore}`, 232, top + 40);
  ctx.fillStyle = UI.gold;
  ctx.fillText(`◈ ${Math.floor(hud.credits)} CR`, 306, top + 40);
  ctx.fillStyle = UI.dim;
  ctx.font = '12px monospace';
  ctx.fillText(`SPEED ${Math.round(Math.hypot(ship.vx, ship.vy))} m/s`, 24, top + 64);
  ctx.fillText(`SOL ${state.sol}  ·  CHART ${hud.surveyed}/${hud.surveyTotal}`, 150, top + 64);
  ctx.fillStyle = hud.fuel < 20 ? UI.danger : UI.dim;
  ctx.fillText(hud.fuel < 20 ? '⚠ LOW FUEL — RETURN TO HELIOS GATE' : 'WASD thrust · E scan · SPACE mine · click to fly', 24, top + 82);

  // Right cluster: the discovery log.
  const logX = VIEW_W - 312;
  drawPanel(ctx, logX, top, 300, 218);
  ctx.fillStyle = UI.accent;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('— DISCOVERY LOG —', logX + 14, top + 20);
  ctx.font = '12px monospace';
  let ly = top + 42;
  if (world.log.entries.length === 0) {
    ctx.fillStyle = UI.dim;
    ctx.fillText('Nothing found yet.', logX + 14, ly);
    ctx.fillText('Fly to a site and press E.', logX + 14, ly + 18);
  }
  for (const entry of world.log.entries) {
    ctx.fillStyle = entry.kind === 'find' ? UI.gold : entry.kind === 'warn' ? UI.danger : UI.text;
    ctx.fillText(`SOL ${entry.sol} — ${entry.text}`, logX + 14, ly);
    ly += 19;
  }
  ctx.fillStyle = UI.dim;
  ctx.fillText('Click a site to fly there.', logX + 14, top + 206);

  // Chart strip: the whole Reach in miniature, so the map is always visible.
  const stripW = 470;
  const stripH = 44;
  const stripX = (VIEW_W - stripW) / 2;
  const stripY = VIEW_H - stripH - 10;
  drawPanel(ctx, stripX, stripY, stripW, stripH);
  ctx.fillStyle = UI.dim;
  ctx.font = 'bold 11px monospace';
  ctx.fillText('CHART', stripX + 12, stripY + 17);
  ctx.fillStyle = UI.text;
  ctx.fillText(`${hud.surveyed}/${hud.surveyTotal}`, stripX + 12, stripY + 33);
  const mapX = stripX + 62;
  const mapW = stripW - 74;
  const mapY = stripY + 8;
  const mapH = stripH - 16;
  for (const site of world.sites) {
    const dx = mapX + (site.x / WORLD_W) * mapW;
    const dy = mapY + (site.y / WORLD_H) * mapH;
    ctx.fillStyle = site.surveyed ? UI.good : site.color;
    ctx.beginPath();
    ctx.arc(dx, dy, site.surveyed ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
    if (!site.surveyed) {
      ctx.strokeStyle = 'rgba(216, 236, 255, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(dx, dy, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const cometPos = cometPosition(world);
  ctx.fillStyle = world.comet.surveyed ? UI.good : '#7fe0ff';
  ctx.beginPath();
  ctx.arc(mapX + (cometPos.x / WORLD_W) * mapW, mapY + (cometPos.y / WORLD_H) * mapH, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = UI.accent;
  ctx.beginPath();
  ctx.arc(mapX + (ship.x / WORLD_W) * mapW, mapY + (ship.y / WORLD_H) * mapH, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Scan progress bar, centred above the chart strip, while a scan runs.
  if (game.scan) {
    const w = 260;
    const x = (VIEW_W - w) / 2;
    const y = VIEW_H - 130;
    drawPanel(ctx, x - 12, y - 26, w + 24, 52);
    ctx.fillStyle = UI.text;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SCANNING ${game.scan.site.name.toUpperCase()}…`, VIEW_W / 2, y - 8);
    drawBar(ctx, x, y + 2, w, 10, game.scan.progress, UI.accent);
    ctx.textAlign = 'left';
  }

  // Mining progress, small, above the ship's position on screen.
  if (game.mining) {
    const w = 120;
    const sx = ship.x - camera.x - w / 2;
    const sy = ship.y - camera.y - 52;
    drawBar(ctx, sx, sy, w, 8, game.mining.progress, UI.gold);
    ctx.fillStyle = UI.gold;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MINING…', ship.x - camera.x, sy - 6);
    ctx.textAlign = 'left';
  }
}

function drawBanner(ctx, banner, time) {
  const age = time - banner.at;
  if (age > 3.2) return;
  const alpha = age < 2.6 ? 1 : 1 - (age - 2.6) / 0.6;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(8, 18, 34, 0.85)';
  const w = 560;
  roundRect(ctx, (VIEW_W - w) / 2, 120, w, 64, 10);
  ctx.fill();
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = UI.gold;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(banner.title, VIEW_W / 2, 148);
  ctx.fillStyle = UI.text;
  ctx.font = '14px monospace';
  ctx.fillText(banner.sub, VIEW_W / 2, 172);
  ctx.restore();
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(2, 4, 10, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = UI.accent;
  ctx.font = 'bold 52px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KESTREL', VIEW_W / 2, 220);
  ctx.fillStyle = UI.text;
  ctx.font = '22px monospace';
  ctx.fillText('— DEEP CHART SURVEY —', VIEW_W / 2, 258);
  ctx.fillStyle = UI.dim;
  ctx.font = '15px monospace';
  ctx.fillText('Chart every site of the Veridian Reach before your fuel runs dry.', VIEW_W / 2, 300);
  ctx.fillText('Thrust with WASD or arrows. Press E near a site to scan it.', VIEW_W / 2, 326);
  ctx.fillText('Hold SPACE near a rock to mine ore. Dock at Helios Gate to refuel.', VIEW_W / 2, 352);
  ctx.fillText('Sell ore at the Gate: 10 credits a unit. The comet pays a bonus.', VIEW_W / 2, 378);
  ctx.fillStyle = UI.gold;
  ctx.font = 'bold 17px monospace';
  ctx.fillText('CLICK OR PRESS ENTER TO LAUNCH', VIEW_W / 2, 440);
  ctx.fillStyle = UI.dim;
  ctx.font = '13px monospace';
  ctx.fillText('M mutes the sound. A complete chart wins the expedition.', VIEW_W / 2, 480);
  ctx.textAlign = 'left';
}

function drawWon(ctx, game) {
  ctx.fillStyle = 'rgba(2, 8, 4, 0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = UI.good;
  ctx.font = 'bold 44px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CHART COMPLETE', VIEW_W / 2, 280);
  ctx.fillStyle = UI.text;
  ctx.font = '19px monospace';
  ctx.fillText(`All ${game.hud.surveyTotal} sites charted in ${game.state.sol} sols — the Reach is mapped.`, VIEW_W / 2, 322);
  ctx.fillText(`Final tally: ${Math.floor(game.hud.credits)} credits · ${game.hud.ore} ore · ${Math.floor(game.hud.fuel)} fuel left`, VIEW_W / 2, 352);
  ctx.fillStyle = UI.good;
  ctx.font = '13px monospace';
  ctx.fillText('EMBER PRIME ✓ · GILDED RING ✓ · VERDANT ✓ · GLACIES ✓ · THE HOLLOW ✓ · SHATTERBELT ✓ · HELIOS GATE ✓ · ICARUS COMET ✓', VIEW_W / 2, 392);
  ctx.fillStyle = UI.gold;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('PRESS R TO FLY AGAIN', VIEW_W / 2, 440);
  ctx.textAlign = 'left';
}

function drawStranded(ctx, game) {
  ctx.fillStyle = 'rgba(10, 2, 2, 0.7)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = UI.danger;
  ctx.font = 'bold 44px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STRANDED', VIEW_W / 2, 280);
  ctx.fillStyle = UI.text;
  ctx.font = '19px monospace';
  ctx.fillText('The tanks are dry and the Kestrel drifts dark between the stars.', VIEW_W / 2, 322);
  ctx.fillStyle = UI.gold;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('PRESS R TO RESTART THE EXPEDITION', VIEW_W / 2, 380);
  ctx.textAlign = 'left';
}
