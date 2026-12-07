// muzzle/sniper, realistic (basic, physical): the firing blast of a sniper rifle with a muzzle brake, pointing at `to`.
// The hero is the brake: the gas is vented SIDEWAYS. Layers:
// - core: a white-hot additive point at the brake, stretched along the bore, the brightest value, held over two frames;
// - vents: two big ragged flash jets thrown straight up and straight down out of the brake (a touch back toward the
//   shooter), each several noise-eroded tongues of different length, an alpha-blended saturated orange-yellow body that
//   reads on a light background, held for two frames, then cooling to dull amber;
// - spear: a thin, short flash tongue forward along the bore (smaller than the vents, so the cross is side-heavy);
// - sparks: fast hot flecks, most shot along the bore, a few flung out of the vents, falling, with darker warm tails;
// - shock: the dust kick: overlapping eroded tan dust lumps blown out and down from the brake, plus a lower layer
//   rolling toward the ground and settling;
// - smoke: two lateral sheets thrown up and down out of the brake ports and a thin forward wisp, each soft noise-eroded
//   wisps emitted over a short window (a lit band over a darker underside), keeping the brake's cross shape as they
//   spread, rise and thin out;
// - haze: a subtle heat-shimmer quad over the brake.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

const VENT: Gradient = g([[0, '#f8c060', 1], [0.45, '#f5b040', 1], [0.75, '#e88a2a', 0.9], [1, '#9a5e36', 0]]);

/** The jet window: smoke wisps are emitted at a steady rate over it. */
const JET = 0.12;
/** One smoke band: soft eroded wisps emitted over the jet window, stretched along their drift. */
const band = (id: string, vx: number, vy: number, size: [number, number], color: string, a: number, n: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: n / JET, bursts: [], maxParticles: n + 2,
  lifetime: [1.3, 1.7], speed: [0.05, 0.25], size, rotation: [-15, 15],
  shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [vx, vy, 0], gravity: -0.35,
  noise: { strength: 0.25, frequency: 0.9, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: g([[0, color, 0], [0.06, color, a], [0.4, color, a * 0.7], [0.75, color, a * 0.3], [1, color, 0]]),
  sizeOverLifetime: [[0, 0.4], [0.2, 0.9], [1, 2.0]],
  render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
});

/** One vent jet (up: dir 1, down: dir -1): ragged tongues out of the brake, the long ones first. */
const vent = (id: string, dir: 1 | -1, k: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
  lifetime: [0.24, 0.28], speed: [0.1, 0.5], size: [0.3 * k, 0.46 * k], rotation: [0, 360],
  bursts: [{ time: 0, count: 4 }, { time: 0.015, count: 3 }], shape: { type: 'sphere', radius: 0.04 }, space: 'local',
  velocity: [-0.3, 2.2 * dir * k, 0], colorOverLifetime: VENT,
  sizeOverLifetime: [[0, 0.6], [0.3, 1], [0.8, 0.9], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.32, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flash', order: 1 },
});

const emitters: Emitter[] = [
  // Smoke: two lateral sheets thrown up and down out of the brake ports, plus a forward wisp along the bore; each a band
  // of soft noise-eroded wisps emitted over a short window and stretched along its drift, a lighter lit band over a
  // darker underside band. The sheets keep the brake's cross shape, spread, slow (rising) and thin out.
  band('sheet_up', 0.15, 1.1, [0.32, 0.46], '#877c71', 0.5, 7),
  band('sheet_up_shade', 0.05, 0.8, [0.36, 0.5], '#544a42', 0.5, 6),
  band('sheet_down', 0.25, -0.75, [0.34, 0.48], '#544a42', 0.5, 6),
  band('sheet_down_lit', 0.35, -0.5, [0.28, 0.42], '#877c71', 0.42, 5),
  band('wisp', 1.4, 0.15, [0.26, 0.38], '#7a7066', 0.4, 6),
  {
    // Dust shock: eroded dust lumps blown out radially from the brake, outrunning the flash, then dragging and thinning.
    id: 'shock', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.6, 0.85], speed: [0.8, 1.8], size: [0.5, 0.75], rotation: [0, 360],
    bursts: [{ time: 0.012, count: 11 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: [0.6, -1.3, 0], gravity: 0.5, noise: { strength: 0.3, frequency: 1.2, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: g([[0, '#a48a6c', 0], [0.05, '#7e6854', 0.85], [0.35, '#6e5a4a', 0.62], [0.7, '#665646', 0.26], [1, '#665646', 0]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  },
  {
    // Dust lumps: low eroded dust kicked out sideways and down by the brake, rolling along and settling.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.9, 1.3], speed: [0.6, 1.4], size: [0.6, 0.9], rotation: [0, 360],
    bursts: [{ time: 0.03, count: 6 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [0.5, -1.6, 0], gravity: 1.2, collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0 },
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([[0, '#a48a6c', 0], [0.05, '#86705c', 0.45], [0.45, '#76624f', 0.3], [0.8, '#6c5a48', 0.1], [1, '#6c5a48', 0]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  },
  {
    // Heat haze over the brake.
    id: 'haze', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.5, size: 1.2, shape: { type: 'point' }, space: 'world', velocity: [0.2, 0.4, 0],
    colorOverLifetime: white([[0, 0], [0.15, 0.8], [1, 0]]), sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Sparks: fast hot flecks along the bore, mixed lengths, darker warm tails, falling.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 40,
    lifetime: [0.2, 0.36], speed: [0.2, 0.9], size: [0.02, 0.035], bursts: [{ time: 0, count: 22 }, { time: 0.02, count: 12 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [7.5, 0.2, 0], gravity: 5,
    colorOverLifetime: g([[0, P[4], 1], [0.2, P[3], 1], [0.55, P[2], 1], [0.85, '#8a4a20', 0.85], [1, '#5a3018', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.028, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, order: 1 },
  },
  ...([['vent_sparks_up', 3.6, 9], ['vent_sparks_down', -3.0, 6]] as const).map(([id, vy, n]): Emitter => ({
    // Vent sparks: grains flung up (more) and down out of the brake ports, falling back.
    id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.2, 0.4], speed: [0.4, 1.6], size: [0.02, 0.03], bursts: [{ time: 0, count: n }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [-0.4, vy, 0], gravity: 7,
    colorOverLifetime: g([[0, P[4], 1], [0.3, P[3], 1], [0.7, P[2], 0.9], [1, '#6a3a1c', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.025, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 1 },
  })),
  vent('vent_up', 1, 1),
  vent('vent_down', -1, 0.85),
  {
    // Spear: a thin flash tongue forward along the bore, shorter than the vents.
    id: 'spear', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.24, 0.27], speed: [0.1, 0.3], size: [0.18, 0.24], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [2.4, 0, 0], colorOverLifetime: VENT,
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flash', order: 1 },
  },
  {
    // Core: the white-hot point at the brake, brightest for one frame.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.26, size: 0.26, shape: { type: 'point' }, space: 'local', velocity: [0.8, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.7, P[4], 0.95], [0.88, P[3], 0.5], [1, P[2], 0]]), sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/sniper',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: JET },
    { name: 'dissipation', start: JET, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    flash: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.2, scroll: [0, 0.4] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.3], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0.05, to: 0.35, edge: 0.2, edgeColor: '#e88a2a' },
    ] },
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.8, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.05], octaves: 2, seed: 13 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.3, edgeColor: '#8a7e72' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Dust: soft and warped, no dissolve edge (an eroded edge drew dark cracks on the dark background).
    dust: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 0.8, scroll: [0, 0.1] },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.6], [0.5, 0.7], [1, 0]], range: 1.3 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 30, seconds: 0.08 }] },
});
