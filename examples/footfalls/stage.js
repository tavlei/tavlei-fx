import * as T from 'three';
import { playFx, preloadMeshes, texturesReady } from '../previews/kit/runtime.js';
import { mapAssets, local, prepareResource, resource } from '../previews/files.js';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import { land } from './contact.mjs';
import { walker, slug } from './stride.mjs';
import { verge } from './verge.js';

const metre = 1 / 0.32;
const tilt = 2 / Math.sqrt(5);
const dt = 1 / 60;
const loaded = new Map();
async function load(id) {
  const path = 'data/' + slug(id) + '.json';
  if (local) await prepareResource(path);
  const res = await fetch(local ? resource(path) : '../../preview/' + path);
  if (!res.ok) throw Error('Missing print');
  const fx = await res.json();
  if (fx.id + '/' + fx.style !== slug(id)) throw Error('Unexpected print');
  if (local) await Promise.all(assetsFor(fx).map((p) => prepareResource('assets/' + p)));
  await preloadMeshes(fx);
  return fx;
}

export function stage(canvas) {
  mapAssets(T.DefaultLoadingManager);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 55);
  camera.position.set(0, 16, 8);
  camera.lookAt(0, 0, 0);
  const scene = new T.Scene();
  const active = [],
    pool = [];
  let fx,
    ground,
    path,
    width = 3,
    depth = 2,
    t,
    speed,
    epoch = 0,
    total = 0;
  let pending = 0,
    phase = 'demo';
  function clear() {
    for (const m of active) {
      m.object.visible = false;
      pool.push(m);
    }
    active.length = 0;
    total = 0;
  }
  function release() {
    clear();
    for (const m of pool) m.dispose();
    pool.length = 0;
    ground?.dispose();
    ground = undefined;
  }
  function make(def, targets) {
    const previous = pool.pop();
    if (!previous) return playFx(def, targets);
    previous.reset(targets.from, targets.to);
    previous.object.visible = true;
    return previous;
  }
  function stamp({ x, z, ux, uz }) {
    const m = land(make, scene, fx, { x: x * metre, y: 0, z: z * metre }, { x: ux, z: uz });
    active.push(m);
    total++;
  }
  function stepMarks() {
    for (let i = active.length - 1; i >= 0; i--) {
      const mark = active[i];
      mark.step(dt);
      if (mark.done) {
        mark.object.visible = false;
        pool.push(mark);
        active.splice(i, 1);
      }
    }
  }
  function curve() {
    return { x: width * 0.377 * Math.sin(t), z: -depth * 0.231 * Math.sin(2 * t) };
  }
  function tick() {
    const dx = width * 0.377 * Math.cos(t),
      dz = -depth * 0.462 * Math.cos(2 * t);
    t += (dt * speed) / Math.hypot(dx, dz);
    for (const point of path.move(curve())) stamp(point);
    stepMarks();
  }
  function paint() {
    renderer.render(scene, camera);
    canvas.dataset.contacts = String(total);
    canvas.dataset.active = String(active.length);
    canvas.dataset.mode = phase;
  }
  function prime(options) {
    const cm = options.cm;
    speed = options.fast ? 2.15 : 1.46;
    path = walker(cm / 100);
    clear();
    phase = 'demo';
    t = -1.46;
    path.reset(curve());
    pending = 0;
    while (t < 1.18) tick();
    // Keep an impact visible in the still frame, including with reduced motion.
    if (active.at(-1)?.time < 0.135) for (let i = 0; i < 8; i++) tick();
    paint();
  }
  function fit() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    width = Math.max(2.24, Math.min(4.24, (w / h) * 1.87));
    depth = (width * h) / w / tilt;
    camera.left = -(camera.right = (metre * width) / 2);
    camera.bottom = -(camera.top = (metre * depth * tilt) / 2);
    camera.updateProjectionMatrix();
    ground?.resize(width, depth, metre);
    canvas.parentNode.style.setProperty('--ruler', 50 / width + '%');
    if (ground) paint();
  }
  function point(event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width - 0.5) * width,
      z: ((event.clientY - r.top) / r.height - 0.5) * depth,
    };
  }
  function drawOne(contact) {
    stamp(contact);
    // In drawing mode time advances with the pen. Old marks hold between inputs.
    for (let i = 0; i < 12; i++) stepMarks();
  }
  let start;
  return {
    fit,
    prime,
    async select(options) {
      const token = ++epoch;
      const id = options.ground;
      if (!loaded.has(id)) loaded.set(id, load(id));
      const next = await loaded.get(id);
      if (token !== epoch) return;
      release();
      fx = next;
      ground = verge(id);
      scene.add(ground.object);
      fit();
      prime(options);
      await texturesReady();
      if (token !== epoch) return;
      paint();
    },
    advance(seconds) {
      pending += Math.min(0.12, seconds);
      if (pending < dt) return;
      while (pending >= dt) {
        tick();
        pending -= dt;
      }
      paint();
    },
    single() {
      const n = total;
      while (total === n) tick();
      for (let i = 0; i < 9; i++) tick();
      paint();
    },
    begin(event) {
      if (phase === 'demo') clear();
      phase = 'draw';
      start = point(event);
      path.reset(start);
    },
    trace(event) {
      const current = point(event);
      const first = !!start;
      if (start) {
        const dx = current.x - start.x,
          dz = current.z - start.z;
        const len = Math.hypot(dx, dz);
        if (len < 0.023) return;
        drawOne({ ...start, ux: dx / len, uz: dz / len });
        start = undefined;
      }
      const contacts = path.move(current);
      for (const hit of contacts) drawOne(hit);
      if (contacts.length || first) paint();
    },
    finish() {
      if (start) {
        drawOne({ ...start, ux: 1, uz: 0 });
        start = undefined;
      }
      paint();
    },
    dispose() {
      epoch++;
      release();
      renderer.dispose();
    },
  };
}
