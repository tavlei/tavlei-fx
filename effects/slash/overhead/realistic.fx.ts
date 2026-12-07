// slash/overhead, realistic (physical, fire): one vertical top-down chop that ends in the ground. The blade falls from
// high above the strike point along the chop line (anticipation), then the cut stands as one dominant stroke: a
// tapered, slightly curved streak, thick and white-hot where it bites the ground and thinning to a hairline at the top
// (three overlapping held pieces of falling width and growing length, each bent a little further, with a thin dark body
// under it so it reads on a light background and a faint air smear). At contact a flash stretched flat along the ground
// (never a disc), a dust kick of soft ragged puffs thrown up and out,
// angular rock chips (procedural chip atlas) arcing out under gravity, bouncing once and settling, a dark bite in the
// ground (order -1) and slow dust that lingers. Physical adds metal sparks skidding low along the ground, mostly forward.
// Fire adds a blackbody burst at the bite (generated fire-burst flipbook on a blackbody ramp), embers that rise and
// drift, a glowing scorch that cools, grey-brown soot and heat haze. A layer that belongs to the other element is fully
// transparent. All emitters sit on the target, so the rig plays it on the ground plane. Numbers are art, tuned by eye
// on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'fire';
const ELS: El[] = ['physical', 'fire'];
type V3 = [number, number, number];

/** Per element: blade (hot, light, mid, low), body (element dark), dust/smoke, scorch. Ramps: taxonomy/element.yaml. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; spark: [string, string, string, string]; smoke: [string, string]; scorch: string }
const PAL: Record<El, Pal> = {
  physical: { hot: '#fff6e4', light: '#f2c98a', mid: '#c88a4a', low: '#6e5a4a', dark: ['#2a2420', '#3e3630'], spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#7a6c5e', '#4e443a'], scorch: '#1e1814' },
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', dark: ['#3a0a08', '#4a1a10'], spark: ['#fff2c8', '#ffb23a', '#ee5a14', '#a3200c'], smoke: ['#5e524c', '#403834'], scorch: '#1e0e0a' },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ramp = (...keys: [t: number, color: string][]): Gradient => keys.map(([t, color]) => ({ t, color, a: 1 }));
// white at zero alpha: hidden, and atlas layers keep the white tint the flipbook test requires
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  fall: (p) => g([0, p.light, 0.5], [0.5, p.hot, 0.85], [1, p.light, 0.7]),
  core: (p) => g([0, '#ffffff', 1], [0.2, p.hot, 1], [0.5, p.light, 0.75], [0.8, p.mid, 0.3], [1, p.low, 0]),
  glow: (p) => g([0, p.light, 0.35], [0.3, p.mid, 0.2], [1, p.low, 0]),
  body: (p) => g([0, p.dark[0], 1], [0.5, p.dark[1], 0.9], [1, p.dark[1], 0]),
  smear: (p) => g([0, p.smoke[1], 0], [0.08, p.smoke[1], 0.4], [0.5, p.smoke[0], 0.18], [1, p.smoke[0], 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.8], [1, p.light, 0]),
  ground_flash: (p) => g([0, p.hot, 0.9], [0.4, p.light, 0.5], [1, p.mid, 0]),
  bite: (p) => g([0, p.scorch, 0], [0.03, p.scorch, 0.85], [0.7, p.scorch, 0.7], [1, p.scorch, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
  chips: () => g([0, '#b8a898', 1], [0.85, '#8a7a6a', 1], [1, '#8a7a6a', 0]),
  clip: () => white([0, 0], [0.06, 1], [0.55, 0.75], [1, 0]),
  linger: () => white([0, 0], [0.2, 0.5], [0.5, 0.32], [1, 0]),
  kick: (p) => g([0, p.smoke[1], 0.75], [0.15, p.smoke[1], 0.7], [0.5, p.smoke[0], 0.35], [1, p.smoke[0], 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.45], [1, 0]),
  embers: () => g([0, '#fff6e0', 1], [0.2, '#ffd27a', 1], [0.5, '#e8742a', 1], [0.8, '#8a3014', 0.9], [1, '#4a1a0c', 0]),
  glow_scorch: () => g([0, '#ffe2a8', 0], [0.05, '#ffb050', 0.8], [0.35, '#d0561a', 0.5], [1, '#5a1c0e', 0]),
};

type Layer = Emitter & { look: string; only?: El };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const norm = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Held streaks drift this slowly (units/s) with a long stretch: FXIR length = size + speed x stretch. */
const CREEP = 0.06;
/** A streak standing on the strike point, trailing back along `away` (its head is the strike point). */
const held = (id: string, look: string, away: V3, len: number, size: number, life: number, t: number, tex: 'spark' | 'soft_circle', blend: 'additive' | 'alpha', intensity: number, extra: Partial<Emitter['render']> = {}): Layer => ({
  id, look, phase: 'impact', anchor: 'target', ...once(t), lifetime: life, size, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  velocity: [r3(-away[0] * CREEP), r3(-away[1] * CREEP), r3(-away[2] * CREEP)],
  render: { mode: 'stretched', stretch: r3((len - size) / CREEP), texture: tex, blend, intensity, ...extra },
});

/** The chop line: straight down from slightly behind the attacker's side (the top leans left). Each piece of the
 * stroke leans a little further (`lean` = x per unit up), so the stroke curves gently toward its thin top. */
const up = (lean: number): V3 => norm([-lean, 1, 0.04]);
/** Stroke pieces: [suffix, length, width, lean]: thick and short at the bite, thin and long to the top. */
const PIECES: [string, number, number, number][] = [['a', 0.9, 0.24, 0.19], ['b', 1.6, 0.14, 0.2], ['c', 2.3, 0.07, 0.212]];

/** The falling blade: the carrier climbs FALL_H along the chop line in FALL_UP s; the streak falls back in FALL_T s. */
const FALL_H = 2.1;
const FALL_UP = 0.05;
const FALL_T = 0.08;
const FALL_DIR = up(0.22);

const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const BURST = { file: 'textures/flipbooks/k6lite/fire_burst_r6_s801.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const GFLASH = { file: 'textures/procedural/ground_flash_a.png' } as const;
const ONCE_SHEET = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

const layers: Layer[] = [
  // ---- the bite in the ground: drawn under everything ----
  {
    id: 'bite', look: 'bite', phase: 'impact', anchor: 'target', ...once(0), lifetime: 1.9, size: 0.7, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.06, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'bite' },
  },
  {
    // fire: the scorch glows and cools from orange to dull red
    id: 'scorch_glow', look: 'glow_scorch', only: 'fire', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 1.3, size: 0.5, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: -1, material: 'bite' },
  },
  // ---- anticipation: the blade falls along the chop line ----
  {
    id: 'carrier', look: 'fall', phase: 'anticipation', anchor: 'target', ...once(0), lifetime: FALL_UP, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: FALL_DIR.map((v) => r3((v * FALL_H) / FALL_UP)) as V3,
    subEmitters: [{ trigger: 'death', emitter: 'fall_body' }, { trigger: 'death', emitter: 'fall' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  {
    sub: true, id: 'fall_body', look: 'body', anchor: 'target', loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: FALL_T, speed: 0, size: 0.13, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: FALL_DIR.map((v) => r3((-v * FALL_H) / FALL_T)) as V3,
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    sub: true, id: 'fall', look: 'fall', anchor: 'target', loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: FALL_T, speed: 0, size: 0.07, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: FALL_DIR.map((v) => r3((-v * FALL_H) / FALL_T)) as V3,
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 1.8 },
  },
  // ---- the stroke: one tapered, gently curved cut standing on the strike point ----
  held('smear', 'smear', up(0.21), 2.2, 0.55, 0.5, 0, 'soft_circle', 'alpha', 1, { material: 'smear' }),
  ...PIECES.map(([k, len, w, lean]) => held(`body_${k}`, 'body', up(lean), len, w * 2.3, 0.46, 0, 'soft_circle', 'alpha', 1, { material: 'body_erode' })),
  held('glow', 'glow', up(0.2), 1.9, 0.4, 0.3, 0, 'spark', 'additive', 1.2),
  ...PIECES.map(([k, len, w, lean]) => held(`core_${k}`, 'core', up(lean), len, w, 0.4, 0, 'spark', 'additive', 2.2, { material: 'blade_erode' })),
  // ---- contact: a flash stretched flat along the ground, longer forward than back ----
  held('flash_f', 'flash', [1, 0.02, 0], 0.95, 0.22, 0.08, 0, 'soft_circle', 'additive', 1.6),
  held('flash_b', 'flash', [-1, 0.03, 0], 0.6, 0.18, 0.07, 0, 'soft_circle', 'additive', 1.4),
  {
    id: 'ground_flash', look: 'ground_flash', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.12, size: 1.3, rotation: [-8, 8],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: GFLASH, blend: 'additive', intensity: 1.1, order: -1 },
  },
  // ---- the dust kick: soft ragged puffs thrown up and out at about 45 degrees, more forward than back ----
  ...([[1.3, 1.5, 0, 9, 'kick_f'], [-0.9, 1.2, 0.02, 6, 'kick_b']] as const).map(([vx, vy, t, n, id]): Layer => ({
    id, look: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n + 2, bursts: [{ time: t, count: n }],
    lifetime: [0.6, 1.0], speed: [0.2, 0.7], size: [0.18, 0.34], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: [vx, vy, 0], gravity: 2.4,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_soft' },
  })),
  // ---- angular chips arcing out under gravity, bouncing once and settling ----
  {
    id: 'chips_f', look: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], lifetime: [0.85, 1.15], speed: [0.5, 1.4], size: [0.07, 0.14], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: [1.5, 2.6, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  {
    id: 'chips_b', look: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    bursts: [{ time: 0.01, count: 6 }], lifetime: [0.7, 1.0], speed: [0.4, 1.0], size: [0.05, 0.1], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: [-1.1, 2.1, -0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  // ---- physical: metal sparks skidding low along the ground, dense forward, few back ----
  {
    id: 'sparks_f', look: 'sparks', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 34,
    bursts: [{ time: 0, count: 22 }, { time: 0.03, count: 8 }], lifetime: [0.25, 0.6], speed: [1.2, 3.2], size: [0.016, 0.032],
    shape: { type: 'cone', angle: 40, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [2.2, 1.5, 0.3], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    id: 'sparks_b', look: 'sparks', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: 0.01, count: 10 }], lifetime: [0.2, 0.45], speed: [1, 3], size: [0.014, 0.026],
    shape: { type: 'cone', angle: 35, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [-2.2, 1.9, -0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
  // ---- fire: a blackbody burst at the bite, embers, soot ----
  {
    id: 'burst', look: 'clip', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }, { time: 0.03, count: 1 }], lifetime: [0.5, 0.65], speed: 0, size: [0.75, 0.95], rotation: [-15, 15],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', colorOverLifetime: [], velocity: [0.25, 0.45, 0], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.15]],
    textureSheet: ONCE_SHEET, render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst' },
  },
  {
    id: 'embers', look: 'embers', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    bursts: [{ time: 0.01, count: 22 }, { time: 0.08, count: 12 }], lifetime: [0.7, 1.3], speed: [0.5, 1.6], size: [0.014, 0.03],
    shape: { type: 'cone', angle: 50, radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0.5, 1.2, 0], gravity: 1.2,
    noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    id: 'soot', look: 'linger', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    bursts: [{ time: 0.08, count: 2 }, { time: 0.2, count: 2 }], lifetime: [1.25, 1.4], speed: [0.05, 0.15], size: [0.8, 1.1], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [0.2, 0.45, 0], sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 1.25]],
    textureSheet: ONCE_SHEET, render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'soot' },
  },
  // ---- physical: slow dust that lingers over the bite ----
  {
    id: 'linger', look: 'linger', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    bursts: [{ time: 0.1, count: 2 }, { time: 0.22, count: 1 }], lifetime: [1.25, 1.4], speed: [0.05, 0.15], size: [0.8, 1.05], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [0.3, 0.25, 0], sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 1.25]],
    textureSheet: ONCE_SHEET, render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 0.7, size: 1.4,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0.1, 0.5, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

/** Atlas brightness -> dust: shadowed brown undersides, lit warm tan tops (darker and greyer than the cut). */
const DUST = ramp([0, '#2e261e'], [0.25, '#44382e'], [0.5, '#56483a'], [0.75, '#6e5e4c'], [1, '#8c7a64']);
/** Atlas brightness -> soot: grey-brown, no near-black. */
const SOOT = ramp([0, '#2e2824'], [0.3, '#3e3632'], [0.6, '#544a44'], [1, '#7a706a']);
/** Atlas brightness -> blackbody: dull red-brown edges, orange body, white-yellow core. */
const BLACKBODY = ramp([0, '#2e2018'], [0.15, '#5a2614'], [0.32, '#9a3e18'], [0.5, '#d8782e'], [0.68, '#f6bc68'], [0.85, '#ffe8bc'], [1, '#fff8ec']);

export default defineEffect({
  id: 'slash/overhead',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.13 },
    { name: 'impact', start: 0.13, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 2, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#fff4e4' },
      ],
    },
    body_erode: {
      nodes: [
        { node: 'noise', scale: 1.8, scroll: [0, 0], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.7, edge: 0.12, edgeColor: '#2a2420' },
      ],
    },
    bite: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0.02, edgeColor: '#2a2420' },
      ],
    },
    dust_soft: { nodes: [{ node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] }, { node: 'soft', distance: 0.5 }] },
    smear: { nodes: [{ node: 'distortion', strength: 0.18, scale: 2, scroll: [0, 0] }, { node: 'soft', distance: 0.3 }] },
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.6 }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.6 }] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'strike', anchor: 'target', phase: 'impact', color: 'element', range: 1.6, intensity: [[0, 1.8], [0.15, 0.8], [0.5, 0.25], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.18 }], hitstop: { seconds: 0.05 } },
});
