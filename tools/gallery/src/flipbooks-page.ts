import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface Flipbook {
  id: string;
  name: string;
  model: string;
  meta: { fps: number; frames: number; cols: number; rows: number; loop?: boolean };
}

/** One playing flipbook: a camera-facing sprite (or a small cloud of them) stepping through the atlas frames. */
interface Slot {
  fb: Flipbook;
  group: THREE.Group;
  sprites: { s: THREE.Sprite; tex: THREE.Texture; delay: number; scale: number }[];
  label: HTMLDivElement;
}

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.05, 200);
camera.position.set(0, 10, 19);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.0, -2.2);
controls.enableDamping = true;

const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x2a2e38, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2;
scene.add(ground);
const grid = new THREE.GridHelper(80, 80, 0x3a4050, 0x30343f);
(grid.material as THREE.Material).transparent = true;
(grid.material as THREE.Material).opacity = 0.5;
scene.add(grid);
scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x202020, 1.2));
const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(4, 8, 5);
scene.add(sun);

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const modelSel = $<HTMLSelectElement>('model');
const modeSel = $<HTMLSelectElement>('mode');
const bgSel = $<HTMLSelectElement>('bg');
const speedSel = $<HTMLSelectElement>('speed');
const labels = $<HTMLDivElement>('labels');

const loader = new THREE.TextureLoader();
const atlasCache = new Map<string, THREE.Texture>();
let all: Flipbook[] = [];
let slots: Slot[] = [];
let t0 = performance.now();

function atlas(id: string): THREE.Texture {
  let t = atlasCache.get(id);
  if (!t) {
    t = loader.load(`/api/flipbooks/${encodeURIComponent(id)}.png`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    atlasCache.set(id, t);
  }
  return t;
}

/** A deterministic pseudo-random sequence, so the cloud looks the same on every replay. */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function makeSprite(fb: Flipbook): { s: THREE.Sprite; tex: THREE.Texture } {
  const tex = atlas(fb.id).clone();
  tex.repeat.set(1 / fb.meta.cols, 1 / fb.meta.rows);
  // Straight (un-premultiplied) alpha atlases: normal blending.
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  return { s: new THREE.Sprite(mat), tex };
}

function build(): void {
  for (const s of slots) {
    scene.remove(s.group);
    s.sprites.forEach((p) => {
      p.tex.dispose();
      (p.s.material as THREE.Material).dispose();
    });
    s.label.remove();
  }
  slots = [];
  const list = all.filter((f) => !modelSel.value || f.model === modelSel.value);
  // One row per model (front: first model), effects side by side, so the two models compare at a glance.
  const gap = 3.0;
  const models = [...new Set(list.map((f) => f.model))];
  const rowIndex = new Map<Flipbook, [number, number, number]>();
  models.forEach((m, r) => {
    const row = list.filter((f) => f.model === m);
    row.forEach((f, c) => rowIndex.set(f, [r, c, row.length]));
  });
  list.forEach((fb, i) => {
    const [row, col, rowLen] = rowIndex.get(fb)!;
    const group = new THREE.Group();
    group.position.set((col - (rowLen - 1) / 2) * gap, 0, -row * 4.5);
    const sprites: Slot['sprites'] = [];
    if (modeSel.value === 'burst') {
      const r = rng(i * 7919 + 13);
      for (let k = 0; k < 7; k++) {
        const { s, tex } = makeSprite(fb);
        const a = r() * Math.PI * 2;
        const d = 0.15 + r() * 0.45;
        s.position.set(Math.cos(a) * d, 0.7 + r() * 0.5, Math.sin(a) * d);
        const scale = 1.0 + r() * 0.8;
        s.scale.setScalar(scale);
        s.material.rotation = r() * Math.PI * 2;
        group.add(s);
        sprites.push({ s, tex, delay: r() * 0.35, scale });
      }
    } else {
      const { s, tex } = makeSprite(fb);
      s.position.set(0, 1.1, 0);
      s.scale.setScalar(2.2);
      group.add(s);
      sprites.push({ s, tex, delay: 0, scale: 2.2 });
    }
    scene.add(group);
    const label = document.createElement('div');
    label.className = 'lbl';
    label.innerHTML = `<b>${fb.name.replace(/^(wan|lite|pro)_/, '')}</b><span>${fb.model}</span>`;
    labels.appendChild(label);
    slots.push({ fb, group, sprites, label });
  });
  t0 = performance.now();
}

const v = new THREE.Vector3();
function frame(now: number): void {
  const speed = Number(speedSel.value) || 1;
  const t = ((now - t0) / 1000) * speed;
  for (const slot of slots) {
    const { fps, frames, cols, rows, loop } = slot.fb.meta;
    const dur = frames / fps;
    for (const p of slot.sprites) {
      const local = t - p.delay;
      // One-shots hold the last frame for half a second, then replay; loops wrap.
      const cycle = loop ? dur : dur + 0.5;
      const tt = local < 0 ? -1 : local % cycle;
      const f = tt < 0 ? -1 : Math.min(frames - 1, Math.floor(tt * fps));
      p.s.visible = f >= 0 && (loop || tt < dur);
      if (f < 0) continue;
      const cx = f % cols;
      const cy = Math.floor(f / cols);
      p.tex.offset.set(cx / cols, 1 - (cy + 1) / rows);
    }
    v.set(0, 0, 0).applyMatrix4(slot.group.matrixWorld);
    v.y = -0.05;
    v.project(camera);
    const vis = v.z < 1;
    slot.label.style.display = vis ? '' : 'none';
    slot.label.style.left = `${((v.x + 1) / 2) * innerWidth}px`;
    slot.label.style.top = `${((1 - v.y) / 2) * innerHeight + 4}px`;
  }
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function setBg(): void {
  const light = bgSel.value === 'light';
  scene.background = new THREE.Color(light ? 0xd9dde4 : 0x111318);
  (ground.material as THREE.MeshStandardMaterial).color.set(light ? 0xb9bec8 : 0x2a2e38);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
modelSel.onchange = build;
modeSel.onchange = build;
bgSel.onchange = setBg;
$<HTMLButtonElement>('replay').onclick = () => (t0 = performance.now());

async function load(): Promise<void> {
  all = await (await fetch('/api/flipbooks')).json();
  const models = [...new Set(all.map((f) => f.model))];
  modelSel.innerHTML = '<option value="">все</option>' + models.map((m) => `<option>${m}</option>`).join('');
  build();
}

setBg();
await load();
requestAnimationFrame(frame);
