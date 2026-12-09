// muzzle/bow, realistic (basic): the release of a bow at the hand, pointing at `to`. No fire, no flash: the signature
// is the string and the air. Layers:
// - string: the released string as a vibration blur at the hand, a tall thin translucent spindle bowed forward,
//   with a faint lit core, damping out over a few frames (a second, narrower blur bowed back follows it);
// - ripple: the air wake pushed off the string along the bore, a short pale-grey smear with a ragged, noise-eroded
//   edge, plus one subtle refraction quad travelling with it;
// - fibres: a few dark, lit strands of string fibre and grit flicked forward off the bow, arcing down slowly, fading
//   and shrinking smoothly (physical);
// - dust: a small low puff of dust shaken off the bow hand (pre-lit smoke column flipbooks a/b on a dark dust ramp),
//   lifting, shearing forward and thinning over a second and a half: smaller than the release, never a cloud;
// - wind: the same blur and wake in cool teal-grey, thin curved swirl lines carried off by curl noise, and a torn leaf
//   or two tumbling away; its dust is cold grey-teal.
// A layer that belongs to the other element is fully transparent. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'wind';
const ELS: El[] = ['physical', 'wind'];

/** Per element: string blur (body, lit), air wake tint, fibre/streak body and lit tone. */
interface Pal { blur: string; lit: string; air: string; fibre: [string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps, desaturated for air and string: physical #2a2420 #6e5a4a #c88a4a #f2c98a #fff4e0,
  // wind #1a3a3c #4a8f94 #8fd3d4 #cdf1ee #f6fffd
  physical: { blur: '#6e6458', lit: '#d8cbb8', air: '#736a5e', fibre: ['#3a3028', '#8a7058'] },
  wind: { blur: '#4e6e70', lit: '#c4e4e2', air: '#5a8284', fibre: ['#24484a', '#6a9a9c'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = white([0, 0], [1, 0]);

/** Dust brightness -> warm earth dust (physical) or cold grey-teal (wind); dark, never pale. */
const DUST: Gradient = g([0, '#1c1713', 1], [0.45, '#352d25', 1], [1, '#665848', 1]);
const COLD_DUST: Gradient = g([0, '#141c1e', 1], [0.45, '#2a3a3c', 1], [1, '#567072', 1]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  blur: (p) => g([0, p.blur, 0], [0.08, p.blur, 0.8], [0.5, p.blur, 0.55], [1, p.blur, 0]),
  blur_lit: (p) => g([0, p.lit, 0], [0.1, p.lit, 0.5], [0.5, p.lit, 0.25], [1, p.lit, 0]),
  ripple: (p) => g([0, p.air, 0], [0.1, p.air, 0.72], [0.5, p.air, 0.4], [1, p.air, 0]),
  haze: () => white([0, 0], [0.12, 0.85], [0.6, 0.4], [1, 0]),
  fibres: (p) => g([0, p.fibre[1], 0], [0.06, p.fibre[1], 1], [0.5, p.fibre[0], 0.95], [1, p.fibre[0], 0]),
  swirl: (p) => g([0, p.air, 0], [0.1, p.air, 0.75], [0.5, p.blur, 0.55], [1, p.blur, 0]),
  leaves: () => g([0, '#6e6c44', 0], [0.08, '#62603e', 1], [0.8, '#545034', 0.9], [1, '#545034', 0]),
  dust: () => white([0, 0], [0.18, 0.62], [0.6, 0.45], [1, 0]),
};

type Layer = Emitter & { look: string; only?: El };
const at = { anchor: 'source' as const, aim: true };

const COL_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COL_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
const LEAF = { file: 'textures/procedural/leaf_torn.png' } as const;
const SHEET = { cols: 8, rows: 8, frames: 64, mode: 'lifetime' as const, cycles: 1 };

/** One half of a string blur: a thin spindle along the string from the hand up (`dir` 1) or down (`dir` -1). A
 * stretched sprite trails behind its velocity, so a half aimed down draws upward from the hand and vice versa. */
const blur = (id: string, look: string, dir: 1 | -1, time: number, life: number, size: number, tilt: number, stretch: number, texture: 'spark' | 'soft_circle', blend: 'alpha' | 'additive', intensity: number): Layer => ({
  id, look, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time, count: 1 }], speed: 0,
  lifetime: life, size, shape: { type: 'point' }, space: 'local', velocity: [tilt, -0.6 * dir, 0],
  sizeOverLifetime: [[0, 1], [0.4, 0.75], [1, 0.35]], colorOverLifetime: [],
  render: { mode: 'stretched', stretch, texture, blend, intensity, material: 'string' },
});

/** A small dust column off the bow hand (flipbook a or b), lifting and shearing forward. */
const dust = (id: string, only: El, tex: typeof COL_A | typeof COL_B, time: number, vx: number, material: string): Layer => ({
  id, look: 'dust', only, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time, count: 1 }],
  lifetime: [1.55, 1.7], speed: [0.02, 0.06], size: [0.5, 0.56], rotation: [-8, 8], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: [vx, 0.26, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 0.9], [1, 1.25]],
  textureSheet: SHEET,
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material, order: -1 },
});

const layers: Layer[] = [
  // ---- dust under everything ----
  dust('dust_a', 'physical', COL_A, 0.0, 0.3, 'dust'),
  dust('dust_b', 'physical', COL_B, 0.07, 0.14, 'dust'),
  dust('wdust_a', 'wind', COL_A, 0.0, 0.42, 'cold_dust'),
  dust('wdust_b', 'wind', COL_B, 0.07, 0.26, 'cold_dust'),
  // ---- the air wake off the string ----
  {
    id: 'ripple', look: 'ripple', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2, speed: 0,
    bursts: [{ time: 0.02, count: 1 }, { time: 0.05, count: 1 }], lifetime: [0.36, 0.44], size: [0.12, 0.17],
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [2.2, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.13, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wake', order: -1 },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, speed: 0, bursts: [{ time: 0.03, count: 1 }],
    lifetime: 0.45, size: 0.35, shape: { type: 'point' }, space: 'local', velocity: [1.4, 0.12, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.4]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze' },
  },
  // ---- the string snapping forward and damping out ----
  blur('string_up', 'blur', 1, 0, 0.2, 0.09, 0.16, 0.72, 'soft_circle', 'alpha', 1),
  blur('string_dn', 'blur', -1, 0, 0.2, 0.09, 0.14, 0.62, 'soft_circle', 'alpha', 1),
  blur('string_up_b', 'blur', 1, 0.1, 0.18, 0.06, -0.08, 0.6, 'soft_circle', 'alpha', 1),
  blur('string_dn_b', 'blur', -1, 0.11, 0.18, 0.06, -0.07, 0.52, 'soft_circle', 'alpha', 1),
  blur('string_lit', 'blur_lit', 1, 0, 0.14, 0.025, 0.16, 0.72, 'spark', 'additive', 1.2),
  blur('string_lit_dn', 'blur_lit', -1, 0, 0.14, 0.025, 0.14, 0.6, 'spark', 'additive', 1.2),
  // ---- fibres and grit flicked forward off the bow ----
  {
    id: 'fibres', look: 'fibres', only: 'physical', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 7,
    bursts: [{ time: 0.01, count: 5 }, { time: 0.05, count: 2 }], lifetime: [0.6, 0.9], speed: [0.2, 0.6], size: [0.012, 0.02],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [1.1, 0.7, 0], gravity: 2.5,
    noise: { strength: 0.25, frequency: 2, scrollSpeed: 0.6, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- wind: curved swirl lines and a torn leaf carried off ----
  {
    // curved swirl lines: a few ribbons drawn by particles that curl through curl noise, so each line bends
    id: 'swirl', look: 'swirl', only: 'wind', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    bursts: [{ time: 0.01, count: 3 }, { time: 0.05, count: 2 }], lifetime: [0.5, 0.65], speed: [0.05, 0.15], size: [0.03, 0.04],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0.8, 0.22, 0],
    noise: { strength: 0.22, frequency: 1.4, scrollSpeed: 0.5, octaves: 1 }, colorOverLifetime: [],
    trail: { lifetime: 0.35, width: [[0, 0.2], [0.5, 1], [1, 0.3]], colorOverTrail: white([0, 0], [0.4, 0.8], [1, 1]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'leaves', look: 'leaves', only: 'wind', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    bursts: [{ time: 0.02, count: 2 }], lifetime: [1.0, 1.3], speed: [0.1, 0.3], size: [0.06, 0.08], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0.8, 0.35, 0], gravity: 0.7,
    noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1, order: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'muzzle/bow',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // the string blur: a soft spindle broken up along its length so the vibration reads uneven
    string: { nodes: [
      { node: 'distortion', strength: 0.12, scale: 2.5, scroll: [0, 1.5] },
      { node: 'soft', distance: 0.2 },
    ] },
    wake: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 1.2, scroll: [0.3, 0.1] },
      { node: 'noise', scale: 0.8, scroll: [0.2, 0.05], octaves: 3, seed: 13 },
      { node: 'dissolve', from: 0, to: 0.5, edge: 0.25, edgeColor: '#8a8478' },
      { node: 'soft', distance: 0.3 },
    ] },
    haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.012, scale: 4, scroll: [0.6, 0.2], source: 'noise' }] },
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    cold_dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD_DUST }, { node: 'soft', distance: 0.3 }] },
  },
});
