// muzzle/sniper, realistic (basic, physical): the firing blast of a sniper rifle with a muzzle brake, pointing at `to`.
// The hero is the brake: the gas is vented SIDEWAYS. Layers:
// - core: a white-hot additive point at the brake, stretched along the bore, the brightest value, shrinking and
//   cooling by the second frame;
// - vents: two big ragged flash jets thrown straight up and straight down out of the brake (a touch back toward the
//   shooter), each several noise-eroded tongues of different length, an alpha-blended saturated orange-yellow body that
//   reads on a light background, with a white-yellow additive streak inside so each jet grades hot core -> orange ->
//   dark rim; a frame later a shrunk, cooler, broken remnant replaces it (the two flash frames differ);
// - spear: a thin, short flash tongue forward along the bore (smaller than the vents, so the cross is side-heavy);
// - sparks: fast hot flecks, most shot along the bore, a few flung out of the vents, falling, with darker warm tails;
// - shock: the dust kick: overlapping eroded tan dust lumps blown out and down from the brake, plus a lower layer
//   rolling toward the ground and settling;
// - smoke: two lateral sheets thrown up and down out of the brake ports and a thin forward wisp, each soft noise-eroded
//   wisps emitted over a short window, keeping the brake's cross shape: the upper sheet light and rising, the lower one
//   dark and sinking (top light); they spread, rise and thin out together, inside the frame;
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
/** The cooler, broken remnant of the vent a frame later. */
const EMBER: Gradient = g([[0, '#f0a040', 0.95], [0.4, '#e08030', 0.85], [0.75, '#b8602c', 0.6], [1, '#7a4a30', 0]]);
/** The hot inner streak inside a vent jet: white-yellow, so each jet grades white-yellow -> orange -> dark at its rim. */
const HOT: Gradient = g([[0, '#fff4e0', 1], [0.5, '#fbe0a0', 0.95], [0.8, '#f5b040', 0.6], [1, '#e88a2a', 0]]);

/** The jet window: smoke wisps are emitted at a steady rate over it. */
const JET = 0.2;
/** One smoke band: soft eroded wisps emitted over the jet window, stretched along their drift. */
const band = (id: string, vx: number, vy: number, size: [number, number], color: string, a: number, n: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: n / JET, bursts: [], maxParticles: n + 2,
  lifetime: [1.4, 1.6], speed: [0.05, 0.2], size, rotation: [-15, 15],
  shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [vx, vy, 0], gravity: -0.3,
  noise: { strength: 0.15, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: g([[0, color, 0], [0.06, color, a], [0.4, color, a * 0.72], [0.75, color, a * 0.32], [1, color, 0]]),
  sizeOverLifetime: [[0, 0.45], [0.2, 0.9], [1, 1.7]],
  render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
});

/**
 * One vent jet (up: dir 1, down: dir -1): ragged tongues out of the brake. `t0` and `k` place a pulse: the full jet at
 * 0, then a shrunk, cooler, broken remnant a frame later (so the two flash frames differ).
 */
const vent = (id: string, dir: 1 | -1, k: number, t0: number, n: number, grad: Gradient): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: n + 1,
  lifetime: [0.11, 0.13], speed: [0.1, 0.5], size: [0.3 * k, 0.46 * k], rotation: [0, 360],
  bursts: [{ time: t0, count: n }], shape: { type: 'sphere', radius: 0.05 }, space: 'local',
  velocity: [-0.3, 3.2 * dir * k, 0], colorOverLifetime: grad,
  sizeOverLifetime: [[0, 0.6], [0.3, 1], [0.8, 0.85], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flash', order: 1 },
});
/** The hot inner streak of a vent jet (additive), thinner and shorter than the jet around it. */
const ventCore = (id: string, dir: 1 | -1, k: number, t0: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
  lifetime: 0.11, speed: 0, size: 0.14 * k, bursts: [{ time: t0, count: 1 }], shape: { type: 'point' }, space: 'local',
  velocity: [-0.2, 2.4 * dir * k, 0], colorOverLifetime: HOT, sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 2 },
});

const emitters: Emitter[] = [
  // Smoke: two lateral sheets thrown up and down out of the brake ports, plus a forward wisp along the bore; each a band
  // of soft noise-eroded wisps emitted over a short window and stretched along its drift, a lighter lit band over a
  // darker underside band. The sheets keep the brake's cross shape, spread, slow (rising) and thin out.
  band('sheet_up', 0.15, 1.0, [0.3, 0.42], '#8a827a', 0.66, 9),
  band('sheet_up_shade', 0.08, 0.75, [0.32, 0.44], '#6e665e', 0.55, 8),
  band('sheet_down', 0.2, -0.5, [0.3, 0.42], '#4a443e', 0.5, 8),
  band('sheet_down_lit', 0.28, -0.32, [0.26, 0.38], '#625a52', 0.45, 7),
  band('wisp', 1.1, 0.2, [0.24, 0.34], '#766e66', 0.52, 7),
  // Stem: slow mid-grey wisps at the brake that join the two sheets, so the smoke fades as one shape.
  band('stem', 0.3, 0.15, [0.3, 0.4], '#625b54', 0.5, 7),
  {
    // Dust shock: eroded dust lumps blown out radially from the brake, outrunning the flash, then dragging and thinning.
    id: 'shock', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.6, 0.85], speed: [0.6, 1.3], size: [0.4, 0.6], rotation: [0, 360],
    bursts: [{ time: 0.012, count: 11 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world',
    velocity: [0.6, -0.9, 0], gravity: 0.5, noise: { strength: 0.3, frequency: 1.2, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: g([[0, '#a48a6c', 0], [0.05, '#6e5a48', 0.9], [0.35, '#5e4e40', 0.7], [0.7, '#58493c', 0.3], [1, '#665646', 0]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  },
  {
    // Dust lumps: low eroded dust kicked out sideways and down by the brake, rolling along and settling.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.9, 1.2], speed: [0.4, 0.9], size: [0.45, 0.65], rotation: [0, 360],
    bursts: [{ time: 0.03, count: 6 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: [0.5, -1.0, 0], gravity: 1.2, collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0 },
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([[0, '#a48a6c', 0], [0.05, '#6e5c4a', 0.55], [0.45, '#625242', 0.38], [0.8, '#5a4a3c', 0.12], [1, '#6c5a48', 0]]),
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
  // Vents: the full jets at 0, then a shrunk, cooler, broken remnant a frame later; each with a hot inner streak.
  vent('vent_up', 1, 1, 0, 6, VENT),
  vent('vent_down', -1, 0.85, 0, 5, VENT),
  vent('vent_up_ember', 1, 0.6, 0.15, 3, EMBER),
  vent('vent_down_ember', -1, 0.5, 0.15, 2, EMBER),
  ventCore('vent_up_hot', 1, 1, 0),
  ventCore('vent_down_hot', -1, 0.85, 0),
  {
    // Spear: a thin flash tongue forward along the bore, shorter than the vents.
    id: 'spear', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.11, 0.13], speed: [0.1, 0.3], size: [0.18, 0.24], bursts: [{ time: 0, count: 2 }, { time: 0.15, count: 1 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [3.2, 0, 0], colorOverLifetime: VENT,
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flash', order: 1 },
  },
  {
    // Core: the white-hot point at the brake, brightest for one frame.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.26, size: 0.26, shape: { type: 'point' }, space: 'local', velocity: [0.8, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.35, P[4], 0.95], [0.8, P[3], 0.6], [1, P[2], 0]]), sizeOverLifetime: [[0, 1], [0.35, 0.9], [0.8, 0.45], [1, 0.3]],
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
      { node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.3, scroll: [0, 0.05], octaves: 2, seed: 13 },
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
