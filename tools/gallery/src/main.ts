// Live gallery: one WebGLRenderer draws every effect cell into its own scissor rectangle of a full-window canvas.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { Fxir } from '@tavlei-fx/spec';
import { playFx, type FxInstance } from '../../../runtimes/web/src/effect';
import { cameraFor, viewFor } from '../../render/src/view';
import rigJson from '../../../spec/render-rig.json';
import type { EffectEntry } from './listing';
import { applyFilter, hasFilter, parseFilter } from './filter';
import { TIER_NAMES, applyTierFilter, parseTierFilter, tierParam, type TierName } from './tier-filter';
import type { TierMap } from './tiers-api';

const FILTER = parseFilter(location.search);
if (FILTER.embed) document.body.classList.add('embed');

THREE.ColorManagement.enabled = true;
type Vec3 = [number, number, number];
const rig = rigJson as unknown as { fovDegrees: number; camera: { position: Vec3; lookAt: Vec3 }; views?: Record<string, unknown>; from: Vec3; to: Vec3; point?: Vec3; ground: { y: number; radius: number; color: string } };


const CARD_W = 360;
const CARD_H = 270;
const DARK = '#101014';
const LIGHT = '#d8d9de';
const SPEEDS = [1, 0.25];
const MAX_STEP = 1 / 30;
const POINT: Vec3 = rig.point ?? [0, 1, 0];
const FROM = rig.from;
const TO = rig.to;

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.setClearColor(0x000000, 0);
renderer.autoClear = true;
// Linear half-float target, encoded once by the output pass (FXIR blends in linear light, as in tools/render).
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(CARD_W, CARD_H, { type: THREE.HalfFloatType }));
composer.setPixelRatio(1);
const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
composer.addPass(renderPass);
composer.addPass(new OutputPass());
let composerSize = '';

function resizeCanvas(): void {
  renderer.setSize(innerWidth, innerHeight, false);
}
addEventListener('resize', resizeCanvas);
resizeCanvas();

class Cell {
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  inst: FxInstance | null = null;
  fx: Fxir;
  element: string;
  bg = DARK;
  speed = 1;
  paused = false;
  visible = true;
  error = '';
  idle = 0;
  stopped = false;
  steps = 0;
  private ground: THREE.Mesh | null = null;

  constructor(
    readonly entry: EffectEntry,
    fx: Fxir,
    readonly view: HTMLElement,
  ) {
    this.fx = fx;
    this.element = fx.defaultElement;
    const cam = cameraFor(rig, viewFor(fx));
    this.camera = new THREE.PerspectiveCamera(rig.fovDegrees, CARD_W / CARD_H, 0.1, 100);
    this.camera.position.fromArray(cam.position);
    this.camera.lookAt(new THREE.Vector3().fromArray(cam.lookAt));
    this.camera.updateMatrixWorld(true);
    if ((fx.lights ?? []).length > 0) {
      const g = rig.ground;
      const disc = new THREE.Mesh(new THREE.CircleGeometry(g.radius, 48), new THREE.MeshStandardMaterial({ color: g.color }));
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = g.y - 0.001;
      this.ground = disc;
      this.scene.add(disc);
    }
    this.setBackground(DARK);
    this.build();
  }

  get oneShot(): boolean {
    return this.fx.taxonomy.lifecycle === 'one_shot';
  }

  setBackground(c: string): void {
    this.bg = c;
    this.scene.background = new THREE.Color(c);
  }

  /** (Re)creates the effect instance, e.g. after an element change. */
  build(): void {
    this.drop();
    this.error = '';
    try {
      const one = this.oneShot;
      this.inst = playFx(this.fx, { element: this.element, from: one ? FROM : POINT, to: one ? TO : POINT, seed: this.fx.seed });
      this.scene.add(this.inst.object);
    } catch (e) {
      this.inst = null;
      this.error = String((e as Error).message ?? e).split('\n')[0]!;
    }
    this.idle = 0;
    this.stopped = false;
  }

  private drop(): void {
    this.inst?.dispose();
    this.inst = null;
  }

  dispose(): void {
    this.drop();
    this.ground?.geometry.dispose();
  }

  /** Plays the effect from the start again (the same instance, reused). */
  replay(): void {
    if (!this.inst) return this.build();
    const one = this.oneShot;
    this.inst.reset(one ? FROM : POINT, one ? TO : POINT);
    this.idle = 0;
    this.stopped = false;
  }

  /** Advances by `dt` seconds of real time (scaled by speed), looping the effect by its lifecycle. */
  tick(dt: number): void {
    if (this.paused) return;
    this.advance(dt * this.speed);
  }

  advance(sim: number): void {
    const inst = this.inst;
    if (!inst) return;
    let left = sim;
    while (left > 1e-9) {
      const d = Math.min(left, MAX_STEP);
      left -= d;
      if (inst.done) {
        this.idle += d;
        if (this.idle > 0.5) this.replay();
        continue;
      }
      inst.step(d);
      this.steps++;
      const life = this.fx.taxonomy.lifecycle;
      if (life === 'compound' && !this.stopped) {
        const loop = this.fx.phases.find((p) => p.name === 'loop');
        if (!loop || inst.time >= loop.end) {
          inst.stop();
          this.stopped = true;
        }
      }
    }
  }
}

// ---------- state ----------
// Quality tiers of main's effects (/api/tiers); pending effects have none yet (shown as unrated).
let tiers: TierMap = {};
let wantTiers = parseTierFilter(location.search);
const tierOf = (e: EffectEntry): TierName | undefined => (e.pending ? undefined : tiers[e.key]?.tier);
type Card = { cell: Cell; el: HTMLElement; sig: string };
const cards = new Map<string, Card>();
let big: Card | null = null;
const grid = $('grid');
const sig = (e: EffectEntry): string => `${e.source}|${e.key}|${e.mtime}`;
const idOf = (e: EffectEntry): string => `${e.source}/${e.key}`;
const fileUrl = (e: EffectEntry): string => `/api/file/${encodeURIComponent(e.source)}/${e.rel.split('/').map(encodeURIComponent).join('/')}`;

const io = new IntersectionObserver((list) => {
  for (const it of list) {
    const c = [...cards.values()].find((k) => k.cell.view === it.target);
    if (c) c.cell.visible = it.isIntersecting;
  }
});

function elementsOf(fx: Fxir): string[] {
  return [...new Set([...Object.keys(fx.elements), 'neutral'])];
}

function makeCard(e: EffectEntry, fx: Fxir): Card {
  const el = document.createElement('div');
  el.className = 'card' + (e.pending ? ' pending' : '');
  el.innerHTML = `<div class="view"></div><div class="meta"><span class="id"></span><select title="Элемент"></select><button title="Играть сначала">Повтор</button></div><div class="err" hidden></div>`;
  const view = el.querySelector<HTMLElement>('.view')!;
  const cell = new Cell(e, fx, view);
  const id = el.querySelector<HTMLElement>('.id')!;
  id.innerHTML = '';
  id.append(e.id);
  const small = document.createElement('small');
  small.textContent = e.style;
  id.append(small);
  const select = el.querySelector('select')!;
  for (const name of elementsOf(fx)) select.add(new Option(name, name));
  select.value = cell.element;
  select.onchange = () => {
    cell.element = select.value;
    cell.build();
    showError(card);
  };
  el.querySelector('button')!.onclick = () => cell.replay();
  if (e.pending) {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = e.source;
    tag.title = 'Ветка: ещё не в main';
    id.after(tag);
  }
  const badge = document.createElement('span');
  badge.className = 'tier';
  id.before(badge);
  view.onclick = () => openBig(card);
  const card: Card = { cell, el, sig: sig(e) };
  setBadge(card);
  showError(card);
  io.observe(view);
  return card;
}

/** Tier badge of a card: S/A/B/C, or "?" for unrated (and pending) effects. */
function setBadge(c: Card): void {
  const b = c.el.querySelector<HTMLElement>('.tier');
  if (!b) return;
  const t = tierOf(c.cell.entry) ?? 'unrated';
  const info = c.cell.entry.pending ? undefined : tiers[c.cell.entry.key];
  b.textContent = t === 'unrated' ? '?' : t;
  b.dataset.tier = t;
  b.title = t === 'unrated' ? 'Без оценки критика' : `Уровень ${t}: среднее ${info?.mean ?? '?'}${info?.escalated ? ', застрял у критика' : ''} (пороги угаданные)`;
}

function showError(c: Card): void {
  const box = c.el.querySelector<HTMLElement>('.err')!;
  box.hidden = !c.cell.error;
  box.textContent = c.cell.error;
}

async function load(e: EffectEntry): Promise<Fxir | null> {
  try {
    const r = await fetch(fileUrl(e), { cache: 'no-store' });
    if (!r.ok) throw new Error(`${r.status}`);
    return (await r.json()) as Fxir;
  } catch (err) {
    console.error(`cannot load ${e.source}/${e.rel}: ${String(err)}`);
    return null;
  }
}

let syncing = false;
async function sync(): Promise<void> {
  if (syncing) return;
  syncing = true;
  try {
    tiers = (await (await fetch('/api/tiers', { cache: 'no-store' })).json()) as TierMap;
    const all = applyFilter((await (await fetch('/api/effects', { cache: 'no-store' })).json()) as EffectEntry[], FILTER);
    const list = applyTierFilter(all, wantTiers, tierOf);
    const ids = new Set(list.map(idOf));
    for (const [id, c] of cards) {
      if (!ids.has(id)) {
        if (big === c) closeBig();
        io.unobserve(c.cell.view);
        c.cell.dispose();
        c.el.remove();
        cards.delete(id);
      }
    }
    for (const e of list) {
      const id = idOf(e);
      const old = cards.get(id);
      if (old && old.sig === sig(e)) continue;
      const fx = await load(e);
      if (!fx) continue;
      const card = makeCard(e, fx);
      if (old) {
        // File changed: replace the card in place.
        if (big === old) closeBig();
        io.unobserve(old.cell.view);
        old.cell.dispose();
        old.el.replaceWith(card.el);
      }
      cards.set(id, card);
      if (!old) card.el.dataset.new = '1';
    }
    for (const c of cards.values()) setBadge(c);
    layout(list);
    $('count').textContent = `${list.filter((e) => !e.pending).length} в main, ${list.filter((e) => e.pending).length} на проверке`;
    $('status').textContent = '';
    $('all').hidden = !hasFilter(FILTER);
    openRequested(list);
  } catch (err) {
    $('status').textContent = 'нет связи с сервером';
    console.error(String(err));
  } finally {
    syncing = false;
  }
}

/** `?id=` opens the large view once, for the main card of that effect (else its pending one). */
let requestedDone = false;
function openRequested(list: EffectEntry[]): void {
  if (requestedDone || FILTER.id === null) return;
  const e = list.find((x) => x.id === FILTER.id && !x.pending) ?? list.find((x) => x.id === FILTER.id);
  const c = e ? cards.get(idOf(e)) : undefined;
  if (c) {
    requestedDone = true;
    openBig(c);
  }
}

/** Two sections in list order: main, then pending. Moves existing nodes, keeps the canvas rects in sync. */
function layout(list: EffectEntry[]): void {
  const sections: [string, EffectEntry[]][] = [
    ['Эффекты', list.filter((e) => !e.pending)],
    ['На проверке', list.filter((e) => e.pending)],
  ];
  const frag = document.createDocumentFragment();
  if (list.length === 0 && hasFilter(FILTER)) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = 'Нет эффектов для этого фильтра';
    frag.append(p);
  }
  for (const [title, items] of sections) {
    if (items.length === 0 && title !== 'Эффекты') continue;
    const h = document.createElement('h2');
    h.textContent = `${title} (${items.length})`;
    const g = document.createElement('div');
    g.className = 'grid';
    for (const e of items) {
      const c = cards.get(idOf(e));
      if (c) g.append(c.el);
    }
    frag.append(h, g);
  }
  grid.replaceChildren(frag);
}

// ---------- tier filter ----------
const tierSelect = $<HTMLSelectElement>('tier-filter');
const TIER_OPTIONS: [string, TierName[]][] = [
  ['Уровни: S, A, B (без C)', ['S', 'A', 'B', 'unrated']],
  ['Только S', ['S']],
  ['S и A', ['S', 'A']],
  ['Только B', ['B']],
  ['Только C', ['C']],
  ['Без оценки', ['unrated']],
  ['Все уровни', [...TIER_NAMES]],
];
for (const [label, want] of TIER_OPTIONS) tierSelect.add(new Option(label, tierParam(want)));
tierSelect.value = tierParam(wantTiers);
if (tierSelect.selectedIndex < 0) tierSelect.add(new Option(`Уровни: ${wantTiers.join(', ')}`, tierParam(wantTiers), true, true));
tierSelect.onchange = () => {
  wantTiers = parseTierFilter(`?tier=${tierSelect.value}`);
  const u = new URL(location.href);
  if (tierSelect.value) u.searchParams.set('tier', tierSelect.value);
  else u.searchParams.delete('tier');
  history.replaceState(null, '', u);
  void sync();
};

// ---------- big view ----------
const bigEl = $('big');
const bigView = $('big-view');
const bigElement = $<HTMLSelectElement>('big-element');
const bigPause = $('big-pause');
const bigSpeed = $('big-speed');
const bigBg = $('big-bg');

function openBig(c: Card): void {
  big = c;
  $('big-title').textContent = `${c.cell.entry.id} · ${c.cell.entry.style}${c.cell.entry.pending ? ' · ' + c.cell.entry.source : ''}`;
  bigElement.replaceChildren(...elementsOf(c.cell.fx).map((n) => new Option(n, n)));
  bigElement.value = c.cell.element;
  bigEl.hidden = false;
  syncBigButtons();
}
function closeBig(): void {
  big = null;
  bigEl.hidden = true;
}
function syncBigButtons(): void {
  if (!big) return;
  bigPause.textContent = big.cell.paused ? 'Играть' : 'Пауза';
  bigSpeed.textContent = `${big.cell.speed}×`;
  bigBg.textContent = `Фон: ${big.cell.bg === DARK ? 'тёмный' : 'светлый'}`;
}
$('big-close').onclick = closeBig;
addEventListener('keydown', (e) => e.key === 'Escape' && closeBig());
$('big-replay').onclick = () => big?.cell.replay();
bigPause.onclick = () => {
  if (big) big.cell.paused = !big.cell.paused;
  syncBigButtons();
};
$('big-step').onclick = () => {
  if (!big) return;
  big.cell.paused = true;
  big.cell.advance(1 / 60);
  syncBigButtons();
};
bigSpeed.onclick = () => {
  if (!big) return;
  big.cell.speed = SPEEDS[(SPEEDS.indexOf(big.cell.speed) + 1) % SPEEDS.length]!;
  syncBigButtons();
};
bigBg.onclick = () => {
  if (!big) return;
  big.cell.setBackground(big.cell.bg === DARK ? LIGHT : DARK);
  syncBigButtons();
};
bigElement.onchange = () => {
  if (!big) return;
  big.cell.element = bigElement.value;
  big.cell.build();
  const sel = big.el.querySelector('select');
  if (sel) sel.value = big.cell.element;
  showError(big);
};

// ---------- render loop ----------
function drawCell(cell: Cell, rect: DOMRect, w: number, h: number): void {
  const vw = innerWidth;
  const vh = innerHeight;
  if (rect.bottom < 0 || rect.top > vh || rect.right < 0 || rect.left > vw || rect.width < 2) return;
  const key = `${w}x${h}`;
  if (key !== composerSize) {
    composer.setSize(w, h);
    composerSize = key;
  }
  cell.camera.aspect = rect.width / rect.height;
  cell.camera.updateProjectionMatrix();
  renderPass.scene = cell.scene;
  renderPass.camera = cell.camera;
  renderer.setScissorTest(true);
  renderer.setViewport(rect.left, vh - rect.bottom, rect.width, rect.height);
  renderer.setScissor(rect.left, vh - rect.bottom, rect.width, rect.height);
  composer.render();
}

let last = performance.now();
const stats = { frames: 0 };
function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  renderer.setRenderTarget(null);
  renderer.clear();
  if (big) {
    big.cell.tick(dt);
    const r = bigView.getBoundingClientRect();
    const dpr = renderer.getPixelRatio();
    drawCell(big.cell, r, Math.round(r.width * dpr), Math.round(r.height * dpr));
  } else {
    const dpr = renderer.getPixelRatio();
    for (const c of cards.values()) {
      if (!c.cell.visible) continue;
      c.cell.tick(dt);
      drawCell(c.cell, c.cell.view.getBoundingClientRect(), Math.round(CARD_W * dpr), Math.round(CARD_H * dpr));
    }
  }
  stats.frames++;
  requestAnimationFrame(frame);
}

// Hot reload: the dev server pushes after any .fx.json changes; a slow poll catches new worktrees.
if (import.meta.hot) import.meta.hot.on('gallery:changed', () => void sync());
setInterval(() => void sync(), 5000);

declare global {
  interface Window {
    __gallery: { cards: () => { id: string; steps: number; error: string; pending: boolean }[]; frames: () => number; ready: boolean };
  }
}
window.__gallery = {
  cards: () => [...cards.entries()].map(([id, c]) => ({ id, steps: c.cell.steps, error: c.cell.error, pending: c.cell.entry.pending })),
  frames: () => stats.frames,
  ready: false,
};
void sync().then(() => {
  window.__gallery.ready = true;
  requestAnimationFrame(frame);
});
