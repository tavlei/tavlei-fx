// slash/flurry, realistic (physical, wind): many tiny fast cuts around the target for about half a second. Each cut is a
// short tapered streak (texture `spark`, velocity-stretched) that zips through the space around the target; they come
// in uneven volleys, each volley from its own drift so the lines cross the target off-centre at scattered angles and
// depths (never a radial crown, never mirror-symmetric), with random length and width. A value ramp on the texture's
// alpha gives every cut a dark rim and a hot white core, so they read on a light and a dark background. The cuts quicken
// and a last, longer cut closes the flurry (the brightest frame), then everything settles.
// Physical: hot metal sparks flung off each volley that fall under gravity and skip on the ground, and grey-brown grit
// dust that drifts and lingers. Wind: thin swirl lines (soft bands on tilted circles, procedural lash_band texture) whip
// round the target, and dust streaks and torn leaves (procedural leaf_torn sprite) are carried off in the swirl by curl
// noise. A layer that belongs to the other element is fully transparent. Numbers are art, tuned by eye on the rig
// sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'wind';
const ELS: El[] = ['physical', 'wind'];
type V3 = [number, number, number];

/** Per element: sparks or streaks, dust. Ramps: taxonomy/element.yaml. */
interface Pal { spark: [string, string, string, string]; dust: [string, string] }
const PAL: Record<El, Pal> = {
  physical: { spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], dust: ['#7a6c5e', '#4e443a'] },
  wind: { spark: ['#f6fffd', '#cdf1ee', '#8fd3d4', '#4a8f94'], dust: ['#a8b8b2', '#7a8c88'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ramp = (...keys: [t: number, color: string][]): Gradient => keys.map(([t, color]) => ({ t, color, a: 1 }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  // alpha only: the cut material's ramp gives the colour; a bright frame, then a fading afterimage
  cut: () => white([0, 1], [0.3, 0.95], [0.6, 0.45], [1, 0]),
  final: () => white([0, 1], [0.4, 1], [0.7, 0.5], [1, 0]),
  swirl: () => white([0, 0], [0.15, 0.9], [0.5, 0.6], [1, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.2, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
  dust: (p) => g([0, p.dust[1], 0], [0.12, p.dust[1], 0.45], [0.5, p.dust[0], 0.22], [1, p.dust[0], 0]),
  streaks: (p) => g([0, p.dust[0], 0], [0.1, p.dust[1], 0.85], [0.6, p.dust[1], 0.55], [1, p.dust[0], 0]),
  leaves: () => g([0, '#8a8a5a', 0], [0.08, '#7a7a4c', 1], [0.8, '#6a6440', 0.9], [1, '#6a6440', 0]),
  glint: (p) => g([0, '#ffffff', 1], [0.5, p.spark[1], 0.7], [1, p.spark[2], 0]),
};

type Layer = Emitter & { look: string; only?: El };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Volleys of cuts (impact-phase seconds): [time, count, drift]. They quicken toward the end; each volley's drift bends
 * its lines off the centre in its own direction, so no two volleys share a pattern. */
const VOLLEYS: [number, number, V3][] = [
  [0.0, 4, [3.6, 1.4, 0.6]],
  [0.06, 5, [-2.4, 3.0, -0.8]],
  [0.11, 4, [0.9, -3.8, 1.2]],
  [0.17, 6, [-3.8, -1.1, 0.4]],
  [0.21, 5, [2.7, 3.3, -1.0]],
  [0.25, 6, [2.0, -2.6, -1.4]],
  [0.29, 5, [-1.3, 4.0, 1.0]],
  [0.33, 7, [-3.1, -2.7, -0.4]],
  [0.37, 6, [4.0, -0.5, 0.8]],
];
/** The last, longer cut that closes the flurry (impact-phase seconds) and its direction (up-left to down-right). */
const FINAL_T = 0.43;
const FINAL_DIR: V3 = [0.86, -0.5, 0.1];

const cutsFor = (el: El): Layer[] => VOLLEYS.map(([t, n, drift], i) => ({
  id: `cuts_${el[0]}${i}`, look: 'cut', only: el, phase: 'impact', anchor: 'target', ...(i === 0 ? { aim: true } : {}),
  loop: false, rate: 0, maxParticles: n + 2, bursts: [{ time: t, count: n }],
  lifetime: [0.1, 0.16], speed: [-5.5, -2.5], size: [0.1, 0.17], shape: { type: 'sphere', radius: 0.6 }, space: 'world', colorOverLifetime: [],
  velocity: drift, render: { mode: 'stretched', stretch: 0.07, texture: 'spark', blend: 'alpha', intensity: 1.3, material: `cut_${el[0]}` },
}));

const finalFor = (el: El): Layer => ({
  id: `final_${el[0]}`, look: 'final', only: el, phase: 'impact', anchor: 'target', ...once(FINAL_T), lifetime: 0.17, size: 0.22,
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: FINAL_DIR.map((v) => r3(v * 7)) as V3,
  render: { mode: 'stretched', stretch: 0.17, texture: 'spark', blend: 'alpha', intensity: 1.3, material: `cut_${el[0]}` },
});

const LASH = { file: 'textures/procedural/lash_band.png' } as const;
const LEAF = { file: 'textures/procedural/leaf_torn.png' } as const;

/** Wind swirl lines: soft bands on tilted circles round the target, [time, radius, arc, Euler XYZ]. Tilts all differ. */
const SWIRLS: [number, number, number, V3][] = [
  [0.02, 0.62, 80, [78, 40, 12]],
  [0.14, 0.5, 65, [102, 200, -24]],
  [0.24, 0.7, 95, [70, 300, 30]],
  [0.34, 0.56, 70, [95, 110, -8]],
];

const layers: Layer[] = [
  {
    // anticipation: a glint where the first cut will land, the blade catching light
    id: 'glint', look: 'glint', phase: 'anticipation', anchor: 'target', ...once(0.01), lifetime: 0.08, size: 0.05,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [-0.4, 0.25, 0],
    render: { mode: 'stretched', stretch: 1.3, texture: 'spark', blend: 'additive', intensity: 1.6 },
  },
  // ---- dust under everything ----
  {
    id: 'dust', look: 'dust', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: 0.08, count: 2 }, { time: 0.22, count: 2 }, { time: 0.33, count: 2 }, { time: FINAL_T + 0.02, count: 3 }],
    lifetime: [0.8, 1.0], speed: [0.1, 0.35], size: [0.16, 0.28], rotation: [0, 360], shape: { type: 'sphere', radius: 0.35 }, space: 'world',
    colorOverLifetime: [], velocity: [0.15, 0.1, 0], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_soft' },
  },
  // ---- wind: swirl lines whipping round the target ----
  ...SWIRLS.map(([t, r, arc, rot], i): Layer => ({
    id: `swirl_${i}`, look: 'swirl', only: 'wind', phase: 'impact', anchor: 'target', ...once(t), lifetime: 0.22, size: 1,
    rotation3d: rot, shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [1, 1.08]],
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r, width: 0.26, arc, segments: 32 }, texture: LASH, blend: 'alpha', intensity: 1, cull: 'none', material: 'cut_w' },
  })),
  // ---- the cuts ----
  ...cutsFor('physical'),
  ...cutsFor('wind'),
  finalFor('physical'),
  finalFor('wind'),
  // ---- physical: hot sparks off the contacts, falling and skipping ----
  {
    id: 'sparks', look: 'sparks', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 60,
    bursts: [{ time: 0.0, count: 5 }, { time: 0.11, count: 6 }, { time: 0.21, count: 7 }, { time: 0.29, count: 7 }, { time: 0.37, count: 8 }, { time: FINAL_T, count: 14 }],
    lifetime: [0.25, 0.55], speed: [1.2, 3.2], size: [0.016, 0.03], shape: { type: 'sphere', radius: 0.25 }, space: 'world',
    colorOverLifetime: [], velocity: [0.5, 1.0, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  // ---- wind: dust streaks and torn leaves carried off in the swirl ----
  {
    id: 'streaks', look: 'streaks', only: 'wind', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    bursts: [{ time: 0.02, count: 8 }, { time: 0.14, count: 8 }, { time: 0.26, count: 8 }, { time: FINAL_T, count: 12 }],
    lifetime: [0.45, 0.7], speed: [0.4, 1.0], size: [0.016, 0.028], shape: { type: 'sphere', radius: 0.5 }, space: 'world',
    colorOverLifetime: [], velocity: [-0.35, 0.3, 0], noise: { strength: 1.0, frequency: 1.4, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.09, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  {
    id: 'leaves', look: 'leaves', only: 'wind', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.08, count: 3 }, { time: 0.24, count: 3 }, { time: FINAL_T, count: 3 }], lifetime: [0.6, 0.8], speed: [0.2, 0.6],
    size: [0.08, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 }, space: 'world', colorOverLifetime: [],
    velocity: [-0.5, 0.2, 0], gravity: 0.8, noise: { strength: 0.8, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

/** Texture alpha -> value: dark rim, mid body, white-hot centre, per element (taxonomy/element.yaml ramps). */
const CUT_RAMP: Record<El, Gradient> = {
  physical: ramp([0, '#2a2420'], [0.25, '#6e5a4a'], [0.5, '#c88a4a'], [0.75, '#f2d8a8'], [1, '#fffaf0']),
  wind: ramp([0, '#1a3a3c'], [0.25, '#3a7a80'], [0.5, '#6cbcbe'], [0.75, '#cdf1ee'], [1, '#f8fffe']),
};

export default defineEffect({
  id: 'slash/flurry',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    cut_p: { nodes: [{ node: 'ramp', input: 'alpha', gradient: CUT_RAMP.physical }] },
    cut_w: { nodes: [{ node: 'ramp', input: 'alpha', gradient: CUT_RAMP.wind }] },
    dust_soft: { nodes: [{ node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] }, { node: 'soft', distance: 0.5 }] },
  },
  lights: [{ id: 'contacts', anchor: 'target', phase: 'impact', color: 'element', range: 1.2,
    intensity: [[0, 0.3], [0.2, 0.5], [0.4, 0.4], [0.6, 0.7], [0.78, 1.2], [0.9, 0.4], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 30, seconds: 0.5 }], hitstop: { seconds: 0.02 } },
});
