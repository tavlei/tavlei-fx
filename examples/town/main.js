// Town files also run from a local folder. Load exactly one indexed district
// at a time. Every downloadable file is the same GLB the loader has opened.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const el = (id) => document.getElementById(id);
const menu = Array.from(document.querySelectorAll('[data-region]'));
const query = new URL(location.href).searchParams,
  canvas = el('world');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
window.tavleiTown = Object.create(null);
const loader = new GLTFLoader(),
  scene = new T.Scene();
const camera = new T.OrthographicCamera(-12, 12, 8, -8, 0.1, 134);
let controls,
  renderer,
  region,
  active = -1,
  models = [],
  focus = false,
  playing = !reduced.matches,
  changed = true,
  request = 0;
const pointer = new T.Vector2(),
  ray = new T.Raycaster(),
  ground = new T.Plane(new T.Vector3(0, 1, 0), -0.12);
const position = (index) => new T.Vector3(((index % 6) - 2.5) * 3.73, 0, (Math.floor(index / 6) - 1.5) * 2.954);
const district = new T.Group(),
  roads = new T.Group();
scene.add(district, roads);
const box = new T.BoxGeometry(1, 1, 1);
const tile = new T.MeshStandardMaterial({ color: 0x485d73, roughness: 1 });
const street = new T.MeshStandardMaterial({ color: 0x233147 });
const gold = new T.MeshBasicMaterial({ color: 0xffcb71 });
const line = new T.MeshBasicMaterial({ color: 0x7286a3 });
const pale = new T.MeshStandardMaterial({ color: 0x567378 });
const tree = new T.ConeGeometry(0.155, 0.53, 6);
function slab(parent, material, x, y, z, w, h, d) {
  const object = new T.Mesh(box, material);
  object.position.set(x, y, z);
  object.scale.set(w, h, d);
  parent.add(object);
  return object;
}
function layout() {
  slab(roads, street, 0, -0.279, 0, 22.96, 0.352, 12.464);
  for (let i = 0; i < 24; i++) {
    const { x, z } = position(i);
    slab(roads, tile, x, -0.066, z, 3.356, 0.157, 2.387);
    for (const s of [-1, 1]) {
      slab(roads, line, x + s * 1.68, -0.031, z, 0.044, 0.114, 2.397);
      for (let j = -2; j <= 2; j++) slab(roads, line, x + j * 0.64, -0.092, z + s * 1.478, 0.318, 0.024, 0.038);
    }
  }
  for (let i = 0; i <= 6; i++) {
    const x = (i - 3) * 3.73;
    for (let j = -2; j <= 2; j++) {
      const z = j * 2.954;
      for (let k = 0; k < 3; k++) slab(roads, line, x + (k - 1) * 0.125, -0.087, z, 0.066, 0.031, 0.294);
      for (let s of [-1, 1]) {
        const pine = new T.Mesh(tree, pale);
        pine.position.set(x + 0.284 * s, 0.156, z + 0.222);
        roads.add(pine);
      }
    }
  }
  scene.add(new T.HemisphereLight(0xfff9fa, 0xbbc1fb, 1.994));
  const sun = new T.DirectionalLight(0xffedd1, 2.051);
  sun.position.set(3, 7, 4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x8acfff, 1.116);
  rim.position.set(-2, 2, -3);
  scene.add(rim);
}
const outline = new T.Group();
for (const s of [-1, 1]) {
  slab(outline, gold, 0, 0.023, 1.175 * s, 3.356, 0.086, 0.067);
  slab(outline, gold, 1.649 * s, 0.023, 0, 0.068, 0.085, 2.396);
}
scene.add(outline);
function fit() {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!renderer || !w || !h) return;
  const aspect = w / h;
  const height = focus ? Math.max(5.88, 5.117 / aspect) : Math.max(17.92, 26.92 / aspect);
  renderer.setSize(w, h, false);
  camera.left = (-height * aspect) / 2;
  camera.right = -camera.left;
  camera.top = height / 2;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  changed = true;
}
function aim() {
  if (!controls || active < 0) return;
  controls.target.copy(focus ? position(active) : new T.Vector3());
  controls.target.y = focus ? 1.031 : 0.514;
  camera.position
    .copy(controls.target)
    .add(focus ? new T.Vector3(7.41, 7.935, 22) : new T.Vector3(6.128, 23, 18.49));
  camera.zoom = 1;
  controls.update();
  fit();
}
function update() {
  const s = models[active];
  if (!s) return;
  const row = s.row;
  outline.position.copy(position(active));
  outline.visible = roads.visible = !focus;
  models.forEach((m, i) => {
    if (m.node) m.node.visible = !focus || i === active;
  });
  el('counter').textContent =
    region + '  ·  ' + String(active + 1).padStart(2, '0') + ' / 24   ·   ' + row.duration + ' s loop';
  el('name').textContent = row.variant.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
  el('focus').textContent = focus ? 'Map' : 'Inspect';
  el('motion').textContent = playing ? 'Pause' : 'Play';
  const fx = new URL('https://tavlei.github.io/tavlei-fx/preview/');
  fx.searchParams.set('set', region);
  fx.searchParams.set('fx', row.slug);
  el('full').href = fx.href;
  el('full').hidden = false;
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.set('set', region);
    url.searchParams.set('model', row.variant);
    if (focus) url.searchParams.set('view', 'close');
    else url.searchParams.delete('view');
    history.replaceState(null, '', url);
  }
  changed = true;
}
function choose(i, inspect = focus) {
  if (!models.length) return;
  const reframe = focus !== inspect || inspect;
  focus = inspect;
  active = (i + models.length) % models.length;
  update();
  if (reframe) aim();
}
function readRegion(name) {
  if (window.tavleiTown[name]) return Promise.resolve(window.tavleiTown[name]);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.onload = () => {
      script.remove();
      resolve(window.tavleiTown[name]);
    };
    script.onerror = () => {
      script.remove();
      reject(Error('Missing district'));
    };
    script.src = 'districts/' + name + '.js';
    document.head.append(script);
  });
}
function dispose(rows) {
  for (const { node, mixer } of rows) {
    if (!node) continue;
    mixer.stopAllAction();
    mixer.uncacheRoot(node);
    node.traverse((m) => {
      if (m.isMesh) {
        m.geometry.dispose();
        m.material.map?.dispose();
        m.material.dispose();
      }
    });
    node.removeFromParent();
  }
}
function lock(busy) {
  for (const id of ['save', 'prev', 'next']) el(id).disabled = busy;
  for (const id of ['motion', 'focus', 'reset']) el(id).disabled = busy || !renderer;
}
function fileBytes(row) {
  return Uint8Array.from(atob(row.data), (c) => c.charCodeAt(0));
}
async function enter(name, initial = false) {
  if (!menu.some((b) => b.dataset.region === name)) name = 'Wonders';
  const id = ++request;
  lock(true);
  const note = el('message');
  note.hidden = false;
  note.textContent = 'Loading ' + name + '…';
  const batch = [];
  try {
    const rows = await readRegion(name);
    if (id !== request) return;
    if (!rows || rows.length !== 24) throw Error('Incomplete district');
    for (const row of rows) {
      if (!renderer) {
        batch.push({ row });
        continue;
      }
      const { scene: node, animations } = await loader.parseAsync(fileBytes(row).buffer, '');
      node.position.copy(position(batch.length));
      node.position.y = 0.013;
      const mixer = new T.AnimationMixer(node);
      mixer.clipAction(animations[0]).play();
      mixer.setTime(0.18);
      batch.push({ row, node, mixer });
      if (id !== request) {
        dispose(batch);
        return;
      }
    }
    dispose(models);
    models = batch;
    region = name;
    for (const item of batch) if (item.node) district.add(item.node);
    for (const button of menu) button.setAttribute('aria-pressed', String(button.dataset.region === region));
    const target = initial ? rows.findIndex((r) => r.variant === query.get('model')) : -1;
    active = Math.max(0, target);
    focus = initial
      ? query.get('view') === 'close' || (innerWidth < 620 && query.get('view') !== 'map')
      : innerWidth < 620;
    update();
    aim();
    lock(false);
    note.hidden = !!renderer;
    if (!renderer) note.textContent = 'WebGL is unavailable. Use the arrows below to choose and download a model.';
  } catch (error) {
    if (models !== batch) dispose(batch);
    if (id === request) {
      note.textContent = 'Could not load ' + name + '. Check that the district files are present.';
      if (models.length) lock(false);
      console.warn(error);
    }
  }
}
el('prev').onclick = () => choose(active - 1);
el('next').onclick = () => choose(active + 1);
el('motion').onclick = () => {
  playing = !playing;
  update();
};
el('focus').onclick = () => choose(active, !focus);
el('reset').onclick = aim;
el('save').onclick = () => {
  const row = models[active].row;
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([fileBytes(row)], { type: 'model/gltf-binary' }));
  a.href = url;
  a.download = row.file.split('/').at(-1);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
for (const b of menu) b.onclick = () => enter(b.dataset.region);
let down;
canvas.addEventListener('pointerdown', (e) => {
  down = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null;
});
canvas.addEventListener('pointerup', (e) => {
  if (!renderer || !down || el('save').disabled || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5)
    return;
  down = null;
  if (focus) return;
  const rect = canvas.getBoundingClientRect();
  pointer.set((2 * (e.clientX - rect.x)) / rect.width - 1, 1 - (2 * (e.clientY - rect.y)) / rect.height);
  ray.setFromCamera(pointer, camera);
  const picked = ray.intersectObject(district, true)[0];
  if (picked) {
    let node = picked.object;
    while (node.parent !== district) node = node.parent;
    const ix = models.findIndex((it) => it.node === node);
    if (ix >= 0) {
      choose(ix, true);
      return;
    }
  }
  const groundPoint = ray.ray.intersectPlane(ground, new T.Vector3());
  if (!groundPoint) return;
  const k = models.findIndex(
    (_, i) => Math.abs(groundPoint.x - position(i).x) < 1.73 && Math.abs(groundPoint.z - position(i).z) < 1.25,
  );
  if (k >= 0) choose(k, true);
});
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || el('save').disabled) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    choose(active + (e.key === 'ArrowRight' ? 1 : -1));
  }
  if (e.key === 'Escape' && focus) choose(active, false);
});
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    playing = false;
    update();
  }
});
let previous = 0;
function render(now) {
  requestAnimationFrame(render);
  const dt = Math.min(0.08, (now - previous) / 1000);
  if (document.hidden || !renderer || !models.length || (!changed && (!playing || dt < 1 / 36))) return;
  previous = now;
  if (playing) for (const model of models) if (model.node.visible) model.mixer.update(dt);
  renderer.render(scene, camera);
  changed = false;
}
if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minZoom = 0.65;
  controls.maxZoom = 3.7;
  controls.minPolarAngle = 0.014;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.addEventListener('change', () => {
    changed = true;
  });
  layout();
  new ResizeObserver(fit).observe(canvas);
  requestAnimationFrame(render);
}
enter(query.get('set'), true);
