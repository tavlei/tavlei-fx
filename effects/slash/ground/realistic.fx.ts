// slash/ground, realistic: a downward cleave that strikes the ground. The blade is raised behind (a faint streak high on
// its arc), then chops straight down: a tall velocity-stretched streak standing on the strike point (hot core, element
// glow, a thin dark body so it reads on a light background, an air smear). At contact a short white-hot flash and
// uneven rays, then a fissure rips forward along the ground in three quick growths with a shock line racing ahead of
// it; rock chunks and grit are kicked up along the crack and fall back under gravity, skipping and settling; dust rolls
// along the line and lingers. A dark ground mark (crack and scuffed crater, render.order -1) stays under everything.
// Elements colour the blade and the crack's glow and add their own layer: fire flame licks out of the crack (generated
// torch flame flipbook) and embers, lightning arcs crawling along the crack, ice shards bursting up and a low frost
// mist. A layer that belongs to another element is fully transparent. All emitters sit on the target, so the rig plays
// it on the ground plane. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['physical', 'fire', 'lightning', 'ice'];
type V3 = [number, number, number];

/** Per element: blade (hot, light, mid, low), body (element dark), air smear, sparks, smoke/dust, crack glow. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; air: string; spark: [string, string, string, string]; smoke: [string, string]; crack: [string, string, string]; scorch: string }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps drive each entry; smoke is the desaturated version (style guide: smoke grey-brown)
  physical: { hot: '#fff6e4', light: '#f6dcb0', mid: '#e0a868', low: '#a86a38', dark: ['#3a3530', '#4a423a'], air: '#8a847c', spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#8c7e70', '#665c50'], crack: ['#f2c98a', '#c88a4a', '#6e5a4a'], scorch: '#1e1814' },
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', dark: ['#3a0a08', '#5a1a0c'], air: '#8a6a58', spark: ['#fff2c8', '#ffb23a', '#ee5a14', '#a3200c'], smoke: ['#5e524c', '#403834'], crack: ['#ffb23a', '#ee5a14', '#a3200c'], scorch: '#1e0e0a' },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dark: ['#1e1a44', '#2a2660'], air: '#7a809a', spark: ['#fbfcff', '#cfe0ff', '#8fa8ff', '#5148c8'], smoke: ['#767a8c', '#565a6c'], crack: ['#cfe0ff', '#8fa8ff', '#5148c8'], scorch: '#16142a' },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', low: '#2a6f9c', dark: ['#0c2438', '#1a3a52'], air: '#8ab0c4', spark: ['#f2fcff', '#b5ebf7', '#5ec4e6', '#2a6f9c'], smoke: ['#90a8b4', '#70889a'], crack: ['#f2fcff', '#b5ebf7', '#5ec4e6'], scorch: '#122836' },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
// white at zero alpha: hidden, and atlas layers keep the white tint the flipbook test requires
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  wind: (p) => g([0, p.light, 0], [0.4, p.light, 0.4], [1, p.mid, 0]),
  core: (p) => g([0, p.hot, 1], [0.3, p.light, 0.95], [0.65, p.mid, 0.5], [1, p.low, 0]),
  glow: (p) => g([0, p.light, 0.3], [0.3, p.mid, 0.18], [1, p.low, 0]),
  body: (p) => g([0, p.dark[0], 0.95], [0.5, p.dark[1], 0.85], [1, p.dark[1], 0]),
  smear: (p) => g([0, p.dark[1], 0], [0.08, p.dark[1], 0.55], [0.5, p.dark[1], 0.3], [1, p.dark[1], 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.85], [1, p.light, 0]),
  rays: (p) => g([0, p.hot, 1], [0.5, p.light, 0.6], [1, p.mid, 0]),
  shock: (p) => g([0, p.hot, 0.9], [0.5, p.light, 0.6], [1, p.mid, 0]),
  crack: (p) => g([0, p.crack[0], 0], [0.08, p.crack[0], 0.9], [0.4, p.crack[1], 0.55], [1, p.crack[2], 0]),
  mark: (p) => g([0, p.scorch, 0], [0.03, p.scorch, 0.95], [0.7, p.scorch, 0.8], [1, p.scorch, 0]),
  crater: (p) => g([0, p.scorch, 0], [0.02, p.scorch, 0.9], [0.7, p.scorch, 0.75], [1, p.scorch, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 0.9], [1, p.spark[3], 0]),
  rocks: () => g([0, '#76665a', 1], [0.85, '#5a4c40', 1], [1, '#5a4c40', 0]),
  dust: (p) => g([0, p.smoke[1], 0], [0.1, p.smoke[1], 0.36], [0.45, p.smoke[1], 0.16], [1, p.smoke[1], 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.45], [1, 0]),
  clip: () => white([0, 0], [0.1, 1], [0.6, 0.8], [1, 0]),
  embers: () => g([0, '#fff2c8', 1], [0.3, '#ffb23a', 1], [0.7, '#ee5a14', 0.8], [1, '#a3200c', 0]),
  crackle: () => g([0, '#fbfcff', 1], [0.4, '#cfe0ff', 1], [1, '#8fa8ff', 0]),
  shards: () => g([0, '#f2fcff', 0.95], [0.6, '#b5ebf7', 0.9], [1, '#5ec4e6', 0]),
  mist: () => g([0, '#d8eef6', 0], [0.2, '#c8e4ee', 0.14], [1, '#9cc4d4', 0]),
};

type Layer = Emitter & { look: string; only?: El };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

// --- crescent orientation (the raised blade): crescent in local XZ, centred on +X, head toward +Z ---
const norm = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const DEG = 180 / Math.PI;
function orient(c: V3, d: V3): V3 {
  const x = norm(c);
  const z = norm(d.map((v, i) => v - dot(d, x) * x[i]!) as V3);
  const y = cross(z, x);
  return [Math.atan2(-z[1], z[2]) * DEG, Math.asin(Math.max(-1, Math.min(1, z[0]))) * DEG, Math.atan2(-y[0], x[0]) * DEG].map((a) => Math.round(a * 10) / 10) as V3;
}
const dir = (deg: number, depth = 0): V3 => norm([Math.cos(deg / DEG), Math.sin(deg / DEG), depth]);

/** Held streaks drift this slowly (units/s) with a long stretch: FXIR length = size + speed x stretch. */
const CREEP = 0.06;
/** A streak standing on the strike point, trailing back along `away` (its head is the strike point). */
const held = (id: string, look: string, away: V3, len: number, size: number, life: number, t: number, tex: 'spark' | 'soft_circle', blend: 'additive' | 'alpha', intensity: number, extra: Partial<Emitter['render']> = {}): Layer => ({
  id, look, phase: 'impact', anchor: 'target', ...once(t), lifetime: life, size, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  velocity: [-away[0] * CREEP, -away[1] * CREEP, -away[2] * CREEP],
  render: { mode: 'stretched', stretch: (len - size) / CREEP, texture: tex, blend, intensity, ...extra },
});

/** The chop comes down from slightly behind the attacker's side: the streak leans up and to the left. */
const UP: V3 = norm([-0.22, 1, 0]);
/** The fissure runs forward along +x. */
const FWD: V3 = [1, 0, 0];

/** Ground direction at `deg` around +y from +x (positive turns away from the camera). */
const ground = (deg: number): V3 => [Math.cos(deg / DEG), 0, -Math.sin(deg / DEG)];
/** Cracks: [direction deg, length, start (impact s)]: the main run forward, two forward branches, a short one back. */
const CRACKS: [number, number, number][] = [[2, 2.0, 0.07], [24, 1.0, 0.09], [-20, 0.8, 0.12], [168, 0.55, 0.05]];

const TORCH = { file: 'textures/flipbooks/k6lite/fire_torch_s644.png' } as const;

const layers: Layer[] = [
  // ---- ground mark first: order -1 draws it under everything ----
  ...CRACKS.map(([deg, len, t], i) => held(`mark_${i}`, 'mark', ground(deg), len * 1.03, 0.2, 1.6, t + 0.04, 'soft_circle', 'alpha', 1, { order: -1, material: 'mark_erode' })),
  {
    id: 'crater', look: 'crater', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 1.6, size: 1.4, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.1, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // the bite in the ground right under the strike: smaller and darker
    id: 'crater_core', look: 'crater', phase: 'impact', anchor: 'target', ...once(0), lifetime: 1.6, size: 0.55, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.06, 1], [1, 1.02]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // anticipation: the blade raised high behind, a faint streak on its way over
    id: 'wind', look: 'wind', phase: 'anticipation', ...once(0.02), anchor: 'target', lifetime: 0.12, size: 1,
    rotation3d: orient(dir(128, 0.1), dir(38, 0)), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 1.9, width: 0.22, arc: 46, segments: 48 }, texture: 'streak', blend: 'additive', intensity: 1 },
  },
  // the chop: a tall streak standing on the strike point
  held('smear', 'smear', UP, 2.1, 0.5, 0.36, 0.0, 'soft_circle', 'alpha', 1, { material: 'smear' }),
  held('body', 'body', UP, 2.0, 0.28, 0.32, 0.0, 'soft_circle', 'alpha', 1),
  held('glow', 'glow', UP, 2.05, 0.42, 0.2, 0.0, 'spark', 'additive', 1.2),
  held('core', 'core', UP, 1.95, 0.14, 0.26, 0.0, 'spark', 'additive', 2.2),
  {
    id: 'flash', look: 'flash', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.09, size: 0.4,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  {
    // uneven rays fanning up off the ground (random length and angle, never a symmetric star)
    id: 'rays', look: 'rays', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    bursts: [{ time: 0, count: 5 }], lifetime: [0.05, 0.1], speed: 0, size: [0.2, 0.6], rotation: [-70, 70],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.4 },
  },
  // the fissure rips forward in three growths, its glow cooling; a shock line races ahead along the ground
  // (the main crack grows in two steps; branches split off it at uneven angles and times)
  held('crack_main', 'crack', FWD, 0.9, 0.1, 0.9, 0.02, 'spark', 'additive', 1.8, { material: 'crack_erode' }),
  ...CRACKS.map(([deg, len, t], i) => held(`crack_${i}`, 'crack', ground(deg), len, 0.09, 0.85, t, 'spark', 'additive', 1.5, { material: 'crack_erode' })),
  {
    id: 'shock', look: 'shock', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.24, size: 0.12,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [9, 0, 0],
    render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 1.6 },
  },
  {
    // sparks off the strike, flung up and forward, falling and skipping
    id: 'sparks', look: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22,
    bursts: [{ time: 0, count: 18 }], lifetime: [0.35, 0.7], speed: [2, 4], size: [0.018, 0.032],
    shape: { type: 'cone', angle: 50, radius: 0.05 }, space: 'world', colorOverLifetime: [], velocity: [1.0, 0.5, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
  {
    // rock chunks kicked up along the crack in three waves, tumbling down and settling
    id: 'rocks', look: 'rocks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0.02, count: 6 }, { time: 0.07, count: 5 }, { time: 0.12, count: 5 }], lifetime: [0.9, 1.3], speed: [1.2, 2.6],
    size: [0.08, 0.15], rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'cone', angle: 35, radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [1.8, 0.8, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // dust rolling along the crack, low and wide; outlives everything else
    id: 'dust', look: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.03, count: 4 }, { time: 0.08, count: 4 }, { time: 0.13, count: 4 }], lifetime: [1.0, 1.3], speed: [0.1, 0.4], size: [0.16, 0.3], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.7]],
    velocity: [0.9, 0.3, -0.15], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_soft' },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 0.6, size: 1.4,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0.2, 0.5, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // ---- element layers along the crack ----
  {
    // fire: flame licks out of the crack (generated torch flame, played over life), drifting along it
    id: 'flames', look: 'clip', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    bursts: [{ time: 0.05, count: 2 }, { time: 0.12, count: 2 }], lifetime: [0.5, 0.7], speed: [0.1, 0.3], size: [0.5, 0.75], rotation: [-10, 10],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [1.6, 0.5, 0],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.75]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', startFrame: [0, 24] },
    render: { mode: 'billboard', texture: TORCH, blend: 'alpha', intensity: 1.1, material: 'clip' },
  },
  {
    id: 'embers', look: 'embers', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.06, count: 18 }], lifetime: [0.8, 1.4], speed: [0.4, 1.2], size: [0.015, 0.028],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0.35, 1.0, 0], gravity: -0.4,
    noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // lightning: jagged arcs crawling forward along the crack
    id: 'crackle', look: 'crackle', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 44,
    bursts: [{ time: 0.02, count: 12 }, { time: 0.08, count: 12 }, { time: 0.15, count: 10 }, { time: 0.24, count: 8 }], lifetime: [0.12, 0.26], speed: [0.3, 1.0], size: [0.025, 0.045],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [4.5, 0.3, 0],
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // ice: shards burst up out of the crack, falling and skipping
    id: 'shards', look: 'shards', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22,
    bursts: [{ time: 0.03, count: 7 }, { time: 0.08, count: 7 }, { time: 0.13, count: 6 }], lifetime: [0.6, 1.0], speed: [2, 3.8], size: [0.035, 0.065],
    shape: { type: 'cone', angle: 25, radius: 0.1 }, space: 'world', colorOverLifetime: [], velocity: [1.7, 0.3, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.2 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'mist', look: 'mist', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0.08, count: 7 }], lifetime: [1.0, 1.4], speed: [0.2, 0.6], size: [0.3, 0.55], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0.9, 0.05, 0],
    sizeOverLifetime: [[0, 0.6], [1, 1.6]], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist' },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/ground',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'impact', start: 0.14, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 2, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#fff4e4' },
      ],
    },
    // the crack's glow breaks into a ragged broken line as it cools
    crack_erode: {
      nodes: [
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 2, seed: 5 },
        { node: 'dissolve', from: 0.05, to: 0.9, edge: 0.05, edgeColor: '#ffffff' },
      ],
    },
    // the ground mark: ragged, uneven, eaten away slowly at the end
    mark_erode: {
      nodes: [
        { node: 'distortion', strength: 0.25, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.3, edge: 0.02, edgeColor: '#2a2420' },
      ],
    },
    smear: { nodes: [{ node: 'distortion', strength: 0.18, scale: 2, scroll: [0, 0] }, { node: 'soft', distance: 0.3 }] },
    dust_soft: { nodes: [{ node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] }, { node: 'soft', distance: 0.5 }] },
    mist: { nodes: [{ node: 'distortion', strength: 0.3, scale: 1.5, scroll: [0.02, 0.05] }, { node: 'soft', distance: 0.5 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'strike', anchor: 'target', phase: 'impact', color: 'element', range: 1.5, intensity: [[0, 1.6], [0.15, 0.7], [0.5, 0.25], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.2 }], hitstop: { seconds: 0.05 } },
});
