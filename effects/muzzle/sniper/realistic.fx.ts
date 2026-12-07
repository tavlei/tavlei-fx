// muzzle/sniper, realistic (basic, physical): the firing blast of a sniper rifle with a muzzle brake, pointing at `to`.
// The hero is the brake: the gas is vented SIDEWAYS. Layers:
// - core: a white-hot point at the brake, stretched along the bore, the brightest value for one frame;
// - vents: two big ragged flash jets thrown straight up and straight down out of the brake (a touch back toward the
//   shooter), each several noise-eroded tongues of different length, white-yellow cooling to dull amber in 2-3 frames;
// - spear: a thin, short flash tongue forward along the bore (smaller than the vents, so the cross is side-heavy);
// - sparks: fast hot flecks, most shot along the bore, a few flung out of the vents, falling, with darker warm tails;
// - shock: the dust kick: overlapping eroded tan dust lumps blown out and down from the brake, plus a lower layer
//   rolling toward the ground and settling;
// - smoke: a soft darker shade over the brake, then a lingering cloud of overlapping plume flipbooks
//   (textures/procedural/smoke_plume.png on a grey luma ramp) fading in over it, drifting forward and up and thinning
//   over about two and a half seconds;
// - haze: a subtle heat-shimmer quad over the brake.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const SHEET = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

const VENT: Gradient = g([[0, P[4], 1], [0.4, '#ffe0a0', 1], [0.62, '#cf8c48', 0.8], [0.85, '#7e6450', 0.35], [1, '#5a4c40', 0]]);

/** One vent jet (up: dir 1, down: dir -1): ragged tongues out of the brake, the long ones first. */
const vent = (id: string, dir: 1 | -1, k: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
  lifetime: [0.15, 0.2], speed: [0.3, 1.4], size: [0.32 * k, 0.52 * k], rotation: [0, 360],
  bursts: [{ time: 0, count: 4 }, { time: 0.015, count: 3 }], shape: { type: 'sphere', radius: 0.04 }, space: 'local',
  velocity: [-0.6, 7.5 * dir * k, 0], colorOverLifetime: VENT,
  sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 0.75]],
  render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, material: 'flash', order: 1 },
});

const emitters: Emitter[] = [
  {
    // Lingering smoke: many overlapping plume flipbooks left along the bore and over the brake, fading in over the first
    // frames, slow, rising and thinning over about two and a half seconds.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 11,
    lifetime: [2.0, 2.5], speed: [0.05, 0.35], size: [0.95, 1.35], rotation: [0, 360],
    bursts: [{ time: 0.02, count: 5 }, { time: 0.05, count: 4 }, { time: 0.1, count: 2 }],
    shape: { type: 'sphere', radius: 0.32 }, space: 'world', velocity: [0.5, 0.2, 0], gravity: -0.2,
    noise: { strength: 0.18, frequency: 0.6, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: white([[0, 0], [0.16, 0], [0.32, 0.66], [0.55, 0.56], [0.85, 0.28], [1, 0]]),
    sizeOverLifetime: [[0, 0.75], [0.3, 1], [1, 1.4]],
    textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // Smoke shade: the darker soft body binding the cloud over the brake into one mass.
    id: 'vent_smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [1.8, 2.3], speed: [0.1, 0.4], size: [0.75, 1.05], rotation: [0, 360],
    bursts: [{ time: 0.01, count: 5 }, { time: 0.03, count: 4 }], shape: { type: 'sphere', radius: 0.22 }, space: 'world',
    velocity: [0.1, 0.35, 0], gravity: -0.25, noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([[0, '#6a5e52', 0], [0.03, '#5c5249', 0.6], [0.4, '#544a42', 0.38], [0.75, '#4e453e', 0.14], [1, '#4e453e', 0]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 0.9], [1, 1.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Dust shock: eroded dust lumps blown out radially from the brake, outrunning the flash, then dragging and thinning.
    id: 'shock', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.6, 0.85], speed: [0.8, 1.8], size: [0.5, 0.75], rotation: [0, 360],
    bursts: [{ time: 0.012, count: 11 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: [0.6, -1.3, 0], gravity: 0.5, noise: { strength: 0.3, frequency: 1.2, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: g([[0, '#a48a6c', 0], [0.05, '#7e6854', 0.85], [0.35, '#6e5a4a', 0.62], [0.7, '#665646', 0.26], [1, '#665646', 0]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Dust lumps: low eroded dust kicked out sideways and down by the brake, rolling along and settling.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.9, 1.3], speed: [0.4, 1.0], size: [0.5, 0.75], rotation: [0, 360],
    bursts: [{ time: 0.03, count: 6 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [0.5, -1.6, 0], gravity: 1.2, collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0 },
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([[0, '#a48a6c', 0], [0.05, '#7c6754', 0.8], [0.45, '#6c5a4a', 0.55], [0.8, '#645444', 0.2], [1, '#645444', 0]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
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
    lifetime: [0.2, 0.45], speed: [0.2, 0.9], size: [0.02, 0.035], bursts: [{ time: 0, count: 22 }, { time: 0.02, count: 12 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [9, 0.2, 0], gravity: 5,
    colorOverLifetime: g([[0, P[4], 1], [0.2, P[3], 1], [0.55, P[2], 1], [0.85, '#8a4a20', 0.85], [1, '#5a3018', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.028, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, order: 1 },
  },
  ...([['vent_sparks_up', 5.5, 9], ['vent_sparks_down', -4.5, 6]] as const).map(([id, vy, n]): Emitter => ({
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
    lifetime: [0.13, 0.16], speed: [0.2, 0.6], size: [0.2, 0.26], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [9, 0, 0], colorOverLifetime: VENT,
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flash', order: 1 },
  },
  {
    // Glow: a low additive bloom over the brake, one beat.
    id: 'glow', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.17, size: 1.6, shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([[0, P[3], 0.45], [1, P[2], 0]]), sizeOverLifetime: [[0, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 1 },
  },
  {
    // Core: the white-hot point at the brake, brightest for one frame.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.16, size: 0.3, shape: { type: 'point' }, space: 'local', velocity: [2.5, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.55, P[4], 0.95], [0.8, P[3], 0.6], [1, P[2], 0]]), sizeOverLifetime: [[0, 1], [0.3, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/sniper',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 2.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    flash: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.2, scroll: [0, 0.4] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.3], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0.05, to: 0.35, edge: 0.2, edgeColor: '#c8874a' },
    ] },
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.8, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.05], octaves: 2, seed: 13 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.25, edgeColor: '#5a5048' },
      { node: 'soft', distance: 0.3 },
    ] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([[0, '#2c2826', 1], [0.4, '#48423d', 1], [0.75, '#6c655f', 1], [1, '#918a83', 1]]) }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.6], [0.5, 0.7], [1, 0]], range: 1.3 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 30, seconds: 0.08 }] },
});
