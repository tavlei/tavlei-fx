// slash/wave, realistic: a cutting wave thrown off the blade. A quick steel swipe at the attacker, then a wide crescent
// of cutting air leaves the blade and flies forward along the aim: a body that is thick in the middle and tapers to a
// point at both tips (procedural crescent mesh), drawn as a ragged air smear, a thin dark body (it reads on a light
// background), an element glow and a hot leading edge. Behind it the air it tore through stays visible: dust (physical)
// or pale gusts with torn leaves (wind) are left along its path and drift and settle. Where the front meets the target
// the crescent erodes away, a soft flare stretched along the crescent's height blooms (the brightest frame), and the
// hit throws metal sparks and grit chips (physical) or a gust of leaves and swirl streaks (wind) on past the target,
// with dust carried after them. A layer that belongs to the other element is fully transparent.
// Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'wind';
const ELS: El[] = ['physical', 'wind'];

/** Per element: edge (hot, light, mid, low), body dark, smear, sparks, dust. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; smear: string; spark: [string, string, string, string]; dust: [string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps drive each entry; dust is the desaturated version
  physical: { hot: '#fff6e4', light: '#f6dcb0', mid: '#e0a868', low: '#a86a38', dark: ['#3a3530', '#4a423a'], smear: '#5a544c', spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], dust: ['#8c7e70', '#665c50'] },
  wind: { hot: '#f6fffd', light: '#cdf1ee', mid: '#8fd3d4', low: '#4a8f94', dark: ['#1a3a3c', '#24484a'], smear: '#4a6a6c', spark: ['#f6fffd', '#cdf1ee', '#8fd3d4', '#4a8f94'], dust: ['#9aa8a2', '#6e7c78'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

/** Phase times (s). The crescent is thrown at T_FLY; its front reaches the target at T_HIT, when the impact starts. */
const T_FLY = 0.07;
const T_HIT = 0.27;
/** Crescent: radius (its front leads its particle by this much), angular span, flight speed so the front lands at T_HIT. */
const R = 0.62;
const ARC = 140;
const SPEED = (2 - R) / (T_HIT - T_FLY);
/** The crescent outlives the hit by this long, eroding as it cuts into the target. */
const OVER = 0.05;
const FLY_LIFE = T_HIT - T_FLY + OVER;
/** Share of its life the crescent is whole: after this it erodes and fades. */
const WHOLE = (T_HIT - T_FLY - 0.03) / FLY_LIFE;
const LEAN = 88;

/** Looks per element; an emitter picks one by `look`. */
const LOOKS: Record<string, (p: Pal) => Gradient> = {
  swipe: (p) => g([0, p.light, 0.75], [0.5, p.mid, 0.45], [1, p.low, 0]),
  swipe_body: (p) => g([0, p.dark[0], 1], [0.5, p.dark[1], 0.8], [1, p.dark[1], 0]),
  swipe_rim: (p) => g([0, p.dark[0], 1], [0.6, p.dark[0], 0.85], [1, p.dark[1], 0]),
  // a dark rim just ahead of the hot edge, so the crescent keeps its shape on a light background
  rim: (p) => g([0, p.dark[0], 0], [0.1, p.dark[0], 0.85], [WHOLE, p.dark[1], 0.75], [1, p.dark[1], 0]),
  smear: (p) => g([0, p.smear, 0], [0.12, p.smear, 0.75], [WHOLE, p.smear, 0.65], [1, p.smear, 0]),
  body: (p) => g([0, p.dark[0], 0], [0.1, p.dark[0], 1], [WHOLE, p.dark[1], 0.9], [1, p.dark[1], 0]),
  glow: (p) => g([0, p.light, 0], [0.1, p.light, 0.55], [WHOLE, p.mid, 0.5], [1, p.low, 0]),
  edge: (p) => g([0, p.hot, 0], [0.08, p.hot, 0.95], [WHOLE, p.light, 0.9], [1, p.mid, 0]),
  flare: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.7, p.light, 0.35], [1, p.mid, 0]),
  flare_core: (p) => g([0, p.hot, 0.85], [0.4, p.light, 0.5], [1, p.mid, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 0.9], [1, p.spark[3], 0]),
  spark_tails: (p) => g([0, p.dark[1], 0], [0.15, p.dark[1], 0.55], [0.7, p.dark[1], 0.35], [1, p.dark[1], 0]),
  // the wake: dust or gust torn up behind the crescent, darker and less saturated than the crescent, fading slowly
  wake: (p) => g([0, p.dust[1], 0], [0.1, p.dust[1], 0.55], [0.5, p.dust[0], 0.3], [1, p.dust[0], 0]),
  // wind: the pale gust needs more body than dust to read on a light background (its noise contrast is low)
  gust: (p) => g([0, p.dust[1], 0], [0.08, p.dust[1], 0.85], [0.45, p.dust[0], 0.55], [1, p.dust[0], 0]),
  wake_gust: (p) => g([0, p.dust[1], 0], [0.1, p.dust[1], 0.8], [0.5, p.dust[0], 0.45], [1, p.dust[0], 0]),
  dust: (p) => g([0, p.dust[1], 0], [0.08, p.dust[1], 0.62], [0.45, p.dust[0], 0.36], [1, p.dust[0], 0]),
  streaks: (p) => g([0, p.mid, 0], [0.15, p.low, 0.75], [0.6, p.low, 0.5], [1, p.dark[1], 0]),
  air: () => white([0, 0], [0.1, 0.9], [0.8, 0.7], [1, 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.45], [1, 0]),
  chips: () => g([0, '#9a8874', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
  leaves: () => g([0, '#7a8a3a', 1], [0.6, '#5e6e2c', 1], [0.85, '#6a5a30', 0.9], [1, '#6a5a30', 0]),
};

type Layer = Emitter & { look: string; only?: El };
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const crescent = (radius: number, width: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width, arc, segments: 96 });
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const LEAF = { file: 'textures/procedural/leaf_torn.png' } as const;

/** The flying crescent, back to front: ragged air smear, dark body, element glow, hot leading edge. Each one particle
 * thrown from the attacker along the aim; the mesh's own taper gives the pointed tips. */
const FLY: [id: string, dr: number, width: number, arc: number, tex: 'soft_circle' | 'spark', blend: 'alpha' | 'additive', intensity: number, material?: string][] = [
  // air bent behind the crescent: a wide refraction band (the distortion wake)
  ['air', -0.12, 0.62, ARC + 16, 'soft_circle', 'alpha', 1, 'air_bend'],
  ['smear', -0.05, 0.44, ARC + 10, 'soft_circle', 'alpha', 1, 'smear_streaks'],
  // the dark body sits a little behind the glowing edge: turbulent air trailing it (reads on a light background)
  ['body', -0.07, 0.34, ARC + 4, 'soft_circle', 'alpha', 1, 'body_erode'],
  ['rim', 0.07, 0.09, ARC - 12, 'soft_circle', 'alpha', 1],
  ['glow', 0.01, 0.3, ARC - 4, 'soft_circle', 'additive', 1.3],
  // the hot leading edge: a thin band on the outer (front) curve
  ['edge', 0.02, 0.11, ARC - 16, 'soft_circle', 'additive', 2.2],
];
const flight: Layer[] = FLY.map(([id, dr, width, arc, tex, blend, intensity, material]) => ({
  id, look: id, phase: 'travel', anchor: 'source', aim: true, ...once(0), lifetime: FLY_LIFE, size: 1,
  rotation3d: [LEAN, 0, 0], shape: { type: 'point' }, space: 'local', velocity: [SPEED, 0, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.6], [0.12, 1], [WHOLE, 1.01], [1, 1.03]],
  render: { mode: 'mesh', mesh: crescent(R + dr, width, arc), texture: tex, blend, intensity, cull: 'none', ...(material ? { material } : {}) },
}));

/** Rides the travel path (the `projectile` anchor runs from the attacker to the target over the travel phase, a little
 * behind the crescent's front): the wake left in the air behind the crescent. */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, bursts: [], space: 'world' as const, colorOverLifetime: [] };

const layers: Layer[] = [
  // ---- anticipation: the blade's swipe at the attacker ----
  // dark body, a dark rim just outside the hot stroke (frame 1 reads on a light background), then the hot stroke
  ...([['swipe_body', 0.6, 0.34, 100, 'streak'], ['swipe_rim', 0.665, 0.1, 92, 'soft_circle'], ['swipe', 0.61, 0.11, 100, 'streak']] as const).map(([id, r, w, a, tex]): Layer => ({
    id, look: id, phase: 'anticipation', anchor: 'source', aim: true, ...once(0), lifetime: 0.075, size: 1,
    rotation3d: [LEAN, 24, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [1, 1.04]],
    render: { mode: 'mesh', mesh: crescent(r, w, a), texture: tex, blend: id === 'swipe' ? 'additive' : 'alpha', intensity: id === 'swipe' ? 0.9 : 1, cull: 'none' },
  })),
  // ---- the wake: torn air left along the path ----
  {
    // dust or gust puffs left behind the crescent, spread over its height, drifting and settling
    // stretched along the path (wisps, not round puffs) and overlapping into one band of torn air
    // many long velocity-aligned wisps of mixed size, overlapping into one continuous band that slows, spreads and thins
    id: 'wake', look: 'wake', only: 'physical', ...ride, rate: 200, maxParticles: 120, lifetime: [0.55, 0.95], speed: [0.02, 0.09], size: [0.09, 0.3],
    shape: { type: 'sphere', radius: 0.42 }, velocity: [0.55, 0.05, 0], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.7]],
    noise: { strength: 0.25, frequency: 1.4, scrollSpeed: 0.4, octaves: 2 },
    render: { mode: 'stretched', stretch: 1.1, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wake_breakup' },
  },
  {
    // wind: the same torn air as a pale, cool gust instead of dust
    id: 'wake_gust', look: 'wake_gust', only: 'wind', ...ride, rate: 200, maxParticles: 120, lifetime: [0.5, 0.85], speed: [0.02, 0.09], size: [0.09, 0.3],
    shape: { type: 'sphere', radius: 0.42 }, velocity: [0.7, 0.06, 0], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.7]],
    noise: { strength: 0.4, frequency: 1.2, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 1.1, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'gust_breakup' },
  },
  {
    // physical: grit specks shed from the cut air, falling out
    id: 'wake_grit', look: 'chips', only: 'physical', ...ride, rate: 40, maxParticles: 14, lifetime: [0.45, 0.7], speed: [0.2, 0.7], size: [0.035, 0.06], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, velocity: [1.0, 0.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.1 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  {
    // wind: curved streaks of moving air trailing the crescent (noise bends them)
    id: 'wake_streaks', look: 'streaks', only: 'wind', ...ride, rate: 80, maxParticles: 30, lifetime: [0.18, 0.32], speed: [0.2, 0.6], size: [0.035, 0.05],
    shape: { type: 'sphere', radius: 0.4 }, velocity: [1.2, 0, 0], noise: { strength: 0.8, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // wind: torn leaves dragged along behind it, tumbling
    id: 'wake_leaves', look: 'leaves', only: 'wind', ...ride, rate: 18, maxParticles: 10, lifetime: [0.7, 1.0], speed: [0.3, 0.8], size: [0.1, 0.15], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, velocity: [0.4, 0.3, 0], gravity: 1.8, noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
  },
  ...flight,
  // ---- the hit ----
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.6, size: 1.4,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0.3, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // dust (or a pale gust) carried on past the target by the wave, outliving everything
    // stretched along its drift and noise-eroded, many overlapping sizes: one rolling sheet, never round puffs
    id: 'dust', look: 'dust', only: 'physical', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: 0.01, count: 14 }, { time: 0.06, count: 10 }], lifetime: [0.8, 1.2], speed: [0.05, 0.3], size: [0.16, 0.46],
    shape: { type: 'sphere', radius: 0.36 }, space: 'world', colorOverLifetime: [], velocity: [0.26, 0.14, 0],
    noise: { strength: 0.2, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 }, sizeOverLifetime: [[0, 0.5], [0.3, 1.05], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.7, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  {
    // wind: a pale gust rolls on past the target
    id: 'gust', look: 'gust', only: 'wind', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: 0.01, count: 14 }, { time: 0.06, count: 10 }], lifetime: [0.7, 1.0], speed: [0.05, 0.3], size: [0.16, 0.46],
    shape: { type: 'sphere', radius: 0.36 }, space: 'world', colorOverLifetime: [], velocity: [0.3, 0.16, 0],
    noise: { strength: 0.35, frequency: 1, scrollSpeed: 0.5, octaves: 2 }, sizeOverLifetime: [[0, 0.5], [0.3, 1.05], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.7, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'gust_soft' },
  },
  {
    // a small hot core where the front bites, under the flare
    id: 'flare_core', look: 'flare_core', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.1, size: 0.6,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3 },
  },
  {
    // the flare along the crescent's height (never a disc): a soft quad turned nearly edge-on to the camera, so it
    // reads as a tall narrow glow centred on the bite; 1-2 frames, the brightest moment
    id: 'flare', look: 'flare', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.11, size: 1.9,
    rotation3d: [0, 74, 6], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1], [1, 1.08]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'soft_circle', blend: 'additive', intensity: 2, cull: 'none' },
  },
  ...(['spark_tails', 'sparks'] as const).map((id): Layer => ({
    // physical: metal sparks sprayed forward out of the hit, arcing down and skipping
    id, look: id, only: 'physical', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 44,
    bursts: [{ time: 0, count: 30 }, { time: 0.03, count: 12 }], lifetime: [0.3, 0.5], speed: [0.7, 1.8],
    size: id === 'sparks' ? [0.016, 0.03] : [0.03, 0.045],
    shape: { type: 'cone', angle: 50, radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0.85, 0.9, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
    render: id === 'sparks'
      ? { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.6 }
      : { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 },
  })),
  {
    // physical: grit chips knocked loose, angular, arcing over, bouncing once and settling
    id: 'chips', look: 'chips', only: 'physical', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.01, count: 9 }], lifetime: [0.7, 1.0], speed: [0.4, 1.3], size: [0.06, 0.11], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [], velocity: [0.5, 1.6, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  {
    // wind: the gust bursts on past the target in curved streaks
    id: 'gust_streaks', look: 'streaks', only: 'wind', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 30,
    bursts: [{ time: 0, count: 18 }, { time: 0.04, count: 10 }], lifetime: [0.2, 0.34], speed: [0.3, 0.9], size: [0.035, 0.05],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [], velocity: [0.7, 0.15, 0],
    noise: { strength: 0.9, frequency: 1.2, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // wind: leaves flung out of the hit, fluttering down
    id: 'gust_leaves', look: 'leaves', only: 'wind', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: 0.01, count: 9 }], lifetime: [0.75, 1.0], speed: [0.3, 0.8], size: [0.1, 0.15], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0.1, 0.7, 0], gravity: 2.2,
    noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 0.8, octaves: 2 },
    collision: { plane: 'ground', bounce: 0, dampen: 0.8, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/wave',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_FLY },
    { name: 'travel', start: T_FLY, end: T_HIT },
    { name: 'impact', start: T_HIT, end: 0.75 },
    { name: 'dissipation', start: 0.75, end: 1.5 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // ragged motion streaks: crescent uvs run along the arc, so the noise stretches along the crescent
    smear_streaks: {
      nodes: [
        { node: 'distortion', strength: 0.14, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#3e3832', a: 1 }, { t: 0.5, color: '#5a544c', a: 1 }, { t: 1, color: '#7e766c', a: 1 },
        ] },
      ],
    },
    body_erode: {
      nodes: [
        { node: 'noise', scale: 2, scroll: [0, 0], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.55, edge: 0.1, edgeColor: '#2a2420' },
      ],
    },
    // the wake: darker, flatter grit-brown than the hit dust, so it reads on a light background and never outshines the crescent
    wake_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 1, scroll: [0.04, 0.02] },
        { node: 'noise', scale: 0.9, scroll: [0.05, 0], octaves: 3, seed: 6 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#2e2824', a: 1 }, { t: 0.5, color: '#4e463e', a: 1 }, { t: 1, color: '#6e6458', a: 1 },
        ] },
        { node: 'dissolve', from: 0.1, to: 0.7, edge: 0, edgeColor: '#5a5048' },
        { node: 'soft', distance: 0.4 },
      ],
    },
    // wind: a pale, cool gust (lit tops, teal-grey shade); still darker than the light background
    gust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 1, scroll: [0.05, 0.02] },
        { node: 'noise', scale: 0.9, scroll: [0.06, 0], octaves: 3, seed: 9 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#4a6260', a: 1 }, { t: 0.5, color: '#56706e', a: 1 }, { t: 1, color: '#668280', a: 1 },
        ] },
        { node: 'soft', distance: 0.4 },
      ],
    },
    // the gust rolling on past the target: soft, low-contrast air-blown dust that thins from the edges (no blotches)
    gust_soft: {
      nodes: [
        { node: 'distortion', strength: 0.16, scale: 1, scroll: [0.05, 0.03] },
        { node: 'noise', scale: 0.4, scroll: [0.04, 0], octaves: 2, seed: 9 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#4e6664', a: 1 }, { t: 1, color: '#6a8482', a: 1 },
        ] },
        { node: 'soft', distance: 0.5 },
      ],
    },
    air_bend: { nodes: [{ node: 'refraction', strength: 0.014, scale: 5, scroll: [0.3, 0], source: 'noise' }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.16, scale: 1, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 0.45, scroll: [0, 0.04], octaves: 3, seed: 3 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#4e4438', a: 1 }, { t: 0.5, color: '#665a4e', a: 1 }, { t: 1, color: '#847666', a: 1 },
        ] },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0, edgeColor: '#5a5048' },
        { node: 'soft', distance: 0.5 },
      ],
    },
  },
  lights: [
    { id: 'contact', anchor: 'target', phase: 'impact', color: 'element', range: 1.3,
      intensity: [[0, 2.2], [0.15, 0.8], [0.4, 0.2], [1, 0]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 25, seconds: 0.15 }], hitstop: { seconds: 0.04 } },
});
