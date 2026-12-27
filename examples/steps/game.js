import { clamp, inside, step, clock, resolveRound, frame, pixels, sequence } from './logic.mjs';
import { createPainter, layer } from './arena.js';
import manifest from './assets.json';

const { patterns } = manifest;
const controls = new Map(
  Object.entries({
    ArrowUp: [0, -1],
    ArrowLeft: [-1, 0],
    ArrowDown: [0, 1],
    ArrowRight: [1, 0],
    KeyA: [-1, 0],
    KeyD: [1, 0],
    KeyS: [0, 1],
    KeyW: [0, -1],
  }),
);
async function loadSprite(name, w, h) {
  const img = new Image();
  img.src = globalThis.spellTiles?.[name] ?? './' + name;
  await img.decode();
  if (img.naturalWidth !== w || img.naturalHeight !== h)
    throw Error('Unexpected sheet dimensions for ' + name);
  return img;
}
export async function loadArena() {
  const reader = layer(192);
  const attacks = new Map();
  const fox = await loadSprite('fox.png', 1536, 1536);
  // Sharing one canvas keeps memory bounded on phones. Extract hit maps
  // just once, never in the animation loop.
  for (let i = 0; i < patterns.length; i += 4)
    await Promise.all(
      patterns.slice(i, i + 4).map(async (p) => {
        const sheet = await loadSprite(p.key + '.png', 1152, 768);
        reader.clearRect(0, 0, 192, 192);
        reader.drawImage(sheet, 960, 576, 192, 192, 0, 0, 192, 192);
        const alpha = pixels(reader.getImageData(0, 0, 192, 192).data);
        if (!alpha.some((v) => v > 80) || !alpha.some((v) => v < 40)) throw Error('Invalid final tile');
        attacks.set(p.key, { ...p, sheet, alpha });
      }),
    );
  return { fox, attacks };
}

export function playArena(canvas, bar, assets, notify, first) {
  const paint = createPainter(canvas, assets.fox);
  const listener = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: listener.signal });
  const keys = new Set();
  let attack = assets.attacks.get(first),
    status = 'ready',
    round = 1,
    hearts = 3,
    relaxed = false,
    deck = [];
  let position = { x: 0.5, y: 0.5 },
    target = null,
    drag = null,
    elapsed = 0,
    wall = 0,
    recovery = 0,
    raf = 0,
    last = 0,
    previous = '';
  function snapshot() {
    const danger = inside(attack.alpha, position.x, position.y);
    const result = { status, round, hearts, key: attack.key, danger, resolving: recovery > 0 };
    const token = Object.values(result).join('/');
    if (previous !== token) {
      previous = token;
      notify(result);
    }
    return danger;
  }
  function draw() {
    const danger = snapshot();
    const p = status === 'ready' ? 0.58 : Math.min(1, elapsed / clock(round, attack.ms, relaxed));
    const impact = Math.max(0, Math.min(1, (recovery - 160) / 400));
    bar.style.transform = 'scaleX(' + (status === 'ready' ? 1 : 1 - p) + ')';
    paint({ sheet: attack.sheet, index: frame(p), position, target, danger, elapsed: wall, impact });
  }
  function stopInput() {
    keys.clear();
    target = null;
    drag = null;
  }
  function tick(now) {
    if (status !== 'playing') return;
    const dt = last ? Math.min(80, now - last) : 0;
    last = now;
    wall += dt;
    if (recovery > 0) {
      recovery = Math.max(0, recovery - dt);
      if (recovery === 0) {
        round++;
        elapsed = 0;
        attack = assets.attacks.get(deck[round - 1]);
      }
    } else {
      let dx = 0,
        dy = 0;
      for (const k of keys) {
        const [x, y] = controls.get(k);
        dx += x;
        dy += y;
      }
      const to = target ?? { x: position.x + dx, y: position.y + dy };
      position = step(position, to, dt * 0.00089);
      if (target && Math.hypot(position.x - to.x, position.y - to.y) < 0.002) target = null;
      elapsed += dt;
      if (elapsed >= clock(round, attack.ms, relaxed)) {
        const next = resolveRound(round, hearts, inside(attack.alpha, position.x, position.y));
        status = next.status;
        hearts = next.hearts;
        target = null;
        if (status === 'playing') recovery = 560;
        else stopInput();
      }
    }
    draw();
    if (status === 'playing') raf = requestAnimationFrame(tick);
  }
  function resume() {
    if (status !== 'paused') return;
    status = 'playing';
    last = 0;
    draw();
    canvas.focus({ preventScroll: true });
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    if (status !== 'playing') return;
    cancelAnimationFrame(raf);
    status = 'paused';
    stopInput();
    draw();
  }
  function choose(key) {
    cancelAnimationFrame(raf);
    stopInput();
    status = 'ready';
    attack = assets.attacks.get(key);
    position = { x: 0.5, y: 0.5 };
    round = 1;
    hearts = 3;
    recovery = 0;
    elapsed = 0;
    wall = 0;
    draw();
  }
  function start(key, slow) {
    choose(key);
    deck = sequence(
      patterns.map((p) => p.key),
      key,
    );
    relaxed = slow;
    status = 'paused';
    resume();
  }
  function move(event) {
    if (status !== 'playing' || drag !== event.pointerId || recovery) return;
    const box = canvas.getBoundingClientRect();
    target = {
      x: clamp((event.clientX - box.left) / box.width),
      y: clamp((event.clientY - box.top) / box.height),
    };
    keys.clear();
  }
  on(canvas, 'pointerdown', (e) => {
    if (!e.isPrimary || status !== 'playing') return;
    drag = e.pointerId;
    canvas.setPointerCapture(drag);
    move(e);
  });
  on(canvas, 'pointermove', move);
  on(canvas, 'lostpointercapture', (e) => {
    if (e.pointerId === drag) drag = null;
  });
  on(window, 'keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,select,textarea')) return;
    if (e.code === 'Escape' && !e.repeat) {
      if (status === 'paused') resume();
      else pause();
    }
    if (status !== 'playing' || !controls.has(e.code)) return;
    e.preventDefault();
    keys.add(e.code);
    target = null;
  });
  on(window, 'keyup', (e) => keys.delete(e.code));
  on(window, 'blur', pause);
  on(document, 'visibilitychange', () => {
    if (document.hidden) pause();
  });
  draw();
  return {
    start,
    pause,
    resume,
    choose,
    dispose() {
      listener.abort();
      cancelAnimationFrame(raf);
    },
  };
}
