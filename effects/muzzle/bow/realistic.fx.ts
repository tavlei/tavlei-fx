// muzzle/bow, realistic (basic): the release of a bow at the hand, pointing at `to`. No fire, no flash: the signature
// is the string and the air. Layers:
// - burst: the focal point, a dense air smear and a small hot snap shoved forward from the nock along the shot for
//   two frames, with a forward air-shock wedge (two uneven pressure lines) and a ragged wake smear behind it;
// - string: the released string for one frame only, a short, tilted, noise-broken blur at the hand (no clean arc);
// - fibres: a few dust-coloured strands of fibre and grit in a tight forward jet along the shot, slowing and dropping,
//   fading and shrinking smoothly;
// - dust: a small low puff of dust shaken off the bow hand (pre-lit smoke column flipbooks a/b on a dark dust ramp),
//   lifting, shearing forward and thinning over a second and a half: smaller than the release, never a cloud;
// - wind: the same burst in cool teal-grey, plus curved streak ribbons peeling off the string and carried forward; its
//   dust is cold grey-teal.
// A layer that belongs to the other element is fully transparent. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'wind';
const ELS: El[] = ['physical', 'wind'];

/** Per element: string blur (body, lit), air wake tint, fibre/streak body and lit tone. */
interface Pal { blur: string; lit: string; hot: string; air: string; fibre: [string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps, desaturated for air and string: physical #2a2420 #6e5a4a #c88a4a #f2c98a #fff4e0,
  // wind #1a3a3c #4a8f94 #8fd3d4 #cdf1ee #f6fffd
  physical: { blur: '#50483f', lit: '#e6d6bc', hot: '#fff4e0', air: '#736a5e', fibre: ['#3a332c', '#7a6e62'] },
  wind: { blur: '#3a5658', lit: '#cdeeea', hot: '#f6fffd', air: '#5a8284', fibre: ['#24484a', '#6a9a9c'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = white([0, 0], [1, 0]);

/** Dust brightness -> warm earth dust (physical) or cold grey-teal (wind); dark, never pale. */
const DUST: Gradient = g([0, '#1a1511', 1], [0.45, '#30281f', 1], [1, '#5a4c3e', 1]);
const COLD_DUST: Gradient = g([0, '#131a1c', 1], [0.45, '#263436', 1], [1, '#4a6062', 1]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  blur: (p) => g([0, p.blur, 0.95], [0.5, p.blur, 0.7], [1, p.blur, 0]),
  burst: (p) => g([0, p.air, 0.95], [0.35, p.air, 0.7], [1, p.blur, 0]),
  burst_core: (p) => g([0, p.hot, 1], [0.3, p.lit, 0.85], [1, p.lit, 0]),
  none: () => HIDDEN,
  ripple: (p) => g([0, p.air, 0], [0.1, p.air, 0.72], [0.5, p.air, 0.4], [1, p.air, 0]),
  wedge: (p) => g([0, p.air, 0.9], [0.5, p.air, 0.6], [1, p.air, 0]),
  fibres: (p) => g([0, p.fibre[1], 1], [0.3, p.fibre[1], 1], [0.75, p.fibre[0], 0.9], [1, p.fibre[0], 0]),
  swirl: (p) => g([0, p.air, 0.9], [0.5, p.air, 0.7], [1, p.blur, 0]),
  dust: () => white([0, 0], [0.2, 0.55], [0.6, 0.38], [1, 0]),
};

type Layer = Emitter & { look: string; only?: El };
const at = { anchor: 'source' as const, aim: true };

const COL_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COL_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
const SHEET = { cols: 8, rows: 8, frames: 64, mode: 'lifetime' as const, cycles: 1 };

/** The string arc: a procedural crescent (in XZ, centred on +X at `radius`) turned up into the view plane, so it is a
 * tall thin arc of string bowed forward. An unseen carrier first runs `radius` back from the hand and drops the arc on
 * death, so the string's belly sits on the nock. `roll` tilts it off vertical (no symmetric cross). */
const R1 = 1.5;
/** Carrier flight (s): long enough that the carrier really travels before it drops its sub layers. */
const CARRY = 0.02;
const carrier = (id: string, time: number, dx: number, subs: string[]): Layer => ({
  id, look: 'none', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time, count: 1 }], speed: 0,
  lifetime: CARRY, size: 0.01, shape: { type: 'point' }, space: 'local', velocity: [dx / CARRY, 0, 0],
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});
const arc = (id: string, look: string, radius: number, width: number, deg: number, roll: number, life: number, texture: 'spark' | 'soft_circle', blend: 'alpha' | 'additive', intensity: number): Layer => ({
  id, look, sub: true, ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], speed: 0,
  lifetime: life, size: 1, shape: { type: 'point' }, space: 'world', rotation3d: [90, 0, roll], colorOverLifetime: [],
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius, width, arc: deg, segments: 32 }, texture, blend, intensity, cull: 'none', material: 'string' },
});

/** A small dust column off the bow hand (flipbook a or b), lifting and shearing forward. */
const dust = (id: string, only: El, tex: typeof COL_A | typeof COL_B, time: number, vx: number, material: string): Layer => ({
  id, look: 'dust', only, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time, count: 1 }],
  lifetime: [1.55, 1.7], speed: [0.02, 0.06], size: [0.36, 0.42], rotation: [-8, 8], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: [vx, 0.26, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 0.9], [1, 1.25]],
  textureSheet: SHEET,
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material, order: -1 },
});

const layers: Layer[] = [
  // ---- dust under everything ----
  dust('dust_a', 'physical', COL_A, 0.0, 0.26, 'dust'),
  dust('dust_b', 'physical', COL_B, 0.05, 0.2, 'dust'),
  dust('wdust_a', 'wind', COL_A, 0.0, 0.34, 'cold_dust'),
  dust('wdust_b', 'wind', COL_B, 0.05, 0.28, 'cold_dust'),
  // ---- the air wake off the string ----
  // a forward air-shock wedge: two uneven pressure lines opening forward from the string's belly (no ring), over a
  // ragged air smear pushed along the bore
  carrier('shock', 0.0, 0.5, ['wedge_0', 'wedge_1', 'ripple', 'burst', 'burst_core']),
  ...([[8, 0.85, 0.22], [-4, 0.6, 0.15]] as const).map(([deg, len, size], i): Layer => ({
    id: `wedge_${i}`, look: 'wedge', sub: true, ...at, loop: false, rate: 0, maxParticles: 1, speed: 0,
    bursts: [{ time: 0, count: 1 }], lifetime: 0.28 - i * 0.04, size,
    shape: { type: 'point' }, space: 'local', velocity: [3.4 * Math.cos((deg * Math.PI) / 180), 3.4 * Math.sin((deg * Math.PI) / 180), 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 1.3]],
    render: { mode: 'stretched', stretch: len / 3.4, texture: 'spark', blend: 'alpha', intensity: 1, material: 'wake', order: -1 },
  })),
  {
    id: 'ripple', look: 'ripple', sub: true, ...at, loop: false, rate: 0, maxParticles: 2, speed: 0,
    bursts: [{ time: 0, count: 1 }, { time: 0.04, count: 1 }], lifetime: [0.4, 0.5], size: [0.32, 0.4],
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [2.0, 0.15, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wake', order: -1 },
  },
  {
    // the focal air-burst at the nock: a dense, asymmetric smear shoved forward along the shot over two frames
    id: 'burst', look: 'burst', sub: true, ...at, loop: false, rate: 0, maxParticles: 2, speed: 0,
    bursts: [{ time: 0, count: 1 }, { time: 0.03, count: 1 }], lifetime: [0.2, 0.26], size: [0.3, 0.36],
    shape: { type: 'point' }, space: 'local', velocity: [2.6, 0.18, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.25]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wake' },
  },
  {
    // the hot snap: a small bright core at the nock, offset forward and stretched along the shot (the focal point)
    id: 'burst_core', look: 'burst_core', sub: true, ...at, loop: false, rate: 0, maxParticles: 1, speed: 0,
    bursts: [{ time: 0, count: 1 }], lifetime: 0.2, size: 0.16, shape: { type: 'point' }, space: 'local', velocity: [2.0, 0.1, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  // ---- the string snapping forward, then a dimmer, shorter re-snap as it damps ----
  carrier('snap', 0, -R1, ['string']),
  arc('string', 'blur', R1, 0.1, 26, 11, 0.13, 'soft_circle', 'alpha', 1),
  // ---- fibres and grit flicked forward off the bow ----
  {
    // fibres and grit: thin lit strands flicked forward in a narrow cone, arcing down, shrinking and fading
    id: 'fibres', look: 'fibres', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.01, count: 6 }, { time: 0.05, count: 3 }], lifetime: [0.4, 0.6], speed: [0, 0.3], size: [0.022, 0.032],
    shape: { type: 'cone', angle: 6, radius: 0.04 }, space: 'local', velocity: [2.6, 0.45, 0], gravity: 2.2,
    noise: { strength: 0.2, frequency: 2, scrollSpeed: 0.6, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- wind: curved streaks peeling off the string and carried forward ----
  {
    id: 'swirl', look: 'swirl', only: 'wind', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0.0, count: 5 }, { time: 0.04, count: 3 }], lifetime: [0.45, 0.6], speed: [0.1, 0.3], size: [0.035, 0.05],
    shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [2.0, 0.3, 0],
    noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 }, colorOverLifetime: [],
    trail: { lifetime: 0.4, width: [[0, 0.15], [0.6, 1], [1, 0.5]], colorOverTrail: white([0, 0], [0.4, 0.7], [1, 1]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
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
    // the string: warped and noise-eroded along its length, so the vibrating string is broken and uneven
    string: { nodes: [
      { node: 'distortion', strength: 0.3, scale: 3, scroll: [1.5, 0] },
      { node: 'noise', scale: 2.2, scroll: [2, 0], octaves: 2, seed: 7 },
      { node: 'dissolve', from: 0.15, to: 0.6, edge: 0.15, edgeColor: '#8a8070' },
      { node: 'soft', distance: 0.2 },
    ] },
    wake: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 1.2, scroll: [0.3, 0.1] },
      { node: 'noise', scale: 0.8, scroll: [0.2, 0.05], octaves: 3, seed: 13 },
      { node: 'dissolve', from: 0, to: 0.32, edge: 0.3, edgeColor: '#8a8478' },
      { node: 'soft', distance: 0.3 },
    ] },
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    cold_dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD_DUST }, { node: 'soft', distance: 0.3 }] },
  },
});
