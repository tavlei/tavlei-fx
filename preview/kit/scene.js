import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { playFx, preloadMeshes, texturesReady, rig, cameraFor, placementFor, viewFor } from './runtime.js';

const ui = (id) => document.getElementById(id);
const human = (s) => s.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());

// Only the self-contained HTML player needs embedded PNGs. A Vite game
// serves the same files from public/assets, under its configured base URL.
export async function mount(fx, embedded) {
  const pretty = human(fx.id.split('/')[1]);
  ui('name').textContent = pretty;
  document.title = pretty + ' · Tavlei FX';
  ui('label').textContent = 'Tavlei FX / ' + human(fx.style) + ' study';
  const canvas = ui('scene');
  if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) {
    ui('status').textContent = 'Open this file in a browser with WebGL 2 enabled.';
    return;
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(rig.fovDegrees, 1, 0.01, 100);
  const view = cameraFor(rig, viewFor(fx));
  const controls = new OrbitControls(camera, canvas);
  camera.position.set(...view.position);
  controls.target.set(...view.lookAt);
  controls.minDistance = 1;
  controls.maxDistance = 22;
  controls.update();
  const missing = new Set();
  THREE.DefaultLoadingManager.setURLModifier((url) => {
    const path = new URL(url, document.baseURI).pathname.split('/assets/').at(-1);
    if (!path?.startsWith('textures/') && !path?.startsWith('meshes/')) return url;
    return embedded?.[path] ?? new URL('assets/' + path, document.baseURI).href;
  });
  THREE.DefaultLoadingManager.onError = (url) => missing.add(url.slice(0, 90));
  const { from, to } = placementFor(fx, rig);
  const element = ui('element');
  for (const name of Object.keys(fx.elements)) element.add(new Option(human(name), name));
  const preferred = document.documentElement.dataset.element;
  element.value = preferred && Object.hasOwn(fx.elements, preferred) ? preferred : fx.defaultElement;
  element.hidden = element.length < 2;
  ui('hit').hidden = fx.taxonomy.lifecycle !== 'compound';
  const create = () => {
    const instance = playFx(fx, { element: element.value, seed: fx.seed, from, to });
    scene.add(instance.object);
    return instance;
  };
  await preloadMeshes(fx);
  let instance = create();
  await texturesReady();
  if (missing.size) throw Error('Missing texture. Extract the full ZIP and try again.');
  const step = 1 / 60;
  let playing = false,
    last = 0,
    accumulator = 0,
    age = 0,
    redraw = true;
  const resize = () => {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(rig.fovDegrees / 2)) / Math.min(camera.aspect, 1)),
    );
    camera.updateProjectionMatrix();
    redraw = true;
  };
  const resume = (value) => {
    playing = value;
    last = 0;
    ui('play').textContent = value ? 'Pause' : 'Play';
  };
  const reset = () => {
    instance.reset(from, to);
    age = accumulator = 0;
    redraw = true;
  };
  function advance() {
    if (instance.done || (fx.taxonomy.lifecycle === 'one_shot' && age >= fx.duration)) {
      instance.reset(from, to);
      age = 0;
    }
    instance.step(step);
    age += step;
    redraw = true;
  }
  function frame(now) {
    if (playing && !document.hidden) {
      accumulator += last ? Math.min(0.1, (now - last) / 1000) : step;
      last = now;
      while (accumulator >= step) {
        advance();
        accumulator -= step;
      }
    }
    if (redraw && !document.hidden) {
      renderer.render(scene, camera);
      redraw = false;
    }
    requestAnimationFrame(frame);
  }
  ui('status').hidden = true;
  canvas.hidden = false;
  for (const id of ['play', 'restart', 'hit', 'element']) ui(id).disabled = false;
  window.addEventListener('resize', resize);
  new ResizeObserver(resize).observe(canvas);
  controls.addEventListener('change', () => {
    redraw = true;
  });
  document.addEventListener('visibilitychange', () => {
    last = 0;
  });
  ui('play').onclick = () => resume(!playing);
  ui('restart').onclick = () => {
    reset();
    resume(true);
  };
  ui('hit').onclick = () => {
    instance.proc();
    resume(true);
  };
  element.onchange = () => {
    scene.remove(instance.object);
    instance.dispose();
    instance = create();
    age = accumulator = 0;
    resize();
    if (!playing) showStill();
  };
  function showStill() {
    const stop = Math.min(fx.duration * 0.4, 1.1);
    for (let i = 0; i < Math.ceil(stop / step); i++) advance();
  }
  resize();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  resume(!reduced.matches);
  if (reduced.matches) showStill();
  reduced.addEventListener('change', (e) => {
    if (e.matches) resume(false);
  });
  requestAnimationFrame(frame);
}
export function report(error) {
  ui('scene').hidden = true;
  ui('status').hidden = false;
  ui('status').textContent = 'Unable to play this effect. ' + error.message;
}
