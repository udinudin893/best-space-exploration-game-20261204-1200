// KESTREL — Deep Chart Survey: input.
// Keyboard thrust (WASD and arrows), E to scan, Space to mine, and the
// mouse: click empty space to set an autopilot course, click a site to
// fly to it and scan on arrival.

export function makeInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, down: false, clicked: false },
    target: null, // world position the autopilot is steering toward
    targetSite: null, // site id to scan once the ship arrives
  };

  const KEYMAP = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
    KeyE: 'scan',
    Space: 'mine',
  };

  window.addEventListener('keydown', (event) => {
    const action = KEYMAP[event.code];
    if (action) {
      input.keys.add(action);
      if (event.code === 'Space' || event.code.startsWith('Arrow')) {
        event.preventDefault();
      }
      // A manual burn cancels the autopilot.
      if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
        input.target = null;
        input.targetSite = null;
      }
    }
    if (event.code === 'KeyM') input.muted = !input.muted;
  });
  window.addEventListener('keyup', (event) => {
    const action = KEYMAP[event.code];
    if (action) input.keys.delete(action);
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', (event) => {
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.mouse.x = event.offsetX * (canvas.width / canvas.clientWidth);
    input.mouse.y = event.offsetY * (canvas.height / canvas.clientHeight);
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });

  return input;
}

// The thrust vector for this frame: keys first, autopilot second.
export function thrustVector(input, ship, camera) {
  let ax = 0;
  let ay = 0;
  if (input.keys.has('up')) ay -= 1;
  if (input.keys.has('down')) ay += 1;
  if (input.keys.has('left')) ax -= 1;
  if (input.keys.has('right')) ax += 1;
  if (ax !== 0 || ay !== 0) return { x: ax, y: ay };

  if (input.target) {
    const dx = input.target.x - ship.x;
    const dy = input.target.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d > 26) return { x: dx / d, y: dy / d };
    input.target = null;
  }
  return { x: 0, y: 0 };
}
