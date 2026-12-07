// muzzle/suppressed, realistic (basic, physical): the firing of a suppressed gun at the can, pointing at `to`. Almost
// no flash; the hero is the gas. Layers:
// - slit: a tiny dim forward slit of flame at the can's mouth (velocity-stretched, noise-eroded), pale amber, with a
//   pinpoint hot core; the brightest value of the effect but small and gone in two frames;
// - flecks: three or four tiny hot grains spat forward, arcing down;
// - gas: a quick puff of grey-brown gas blown out of the can along the bore (overlapping eroded lumps,
//   a darker shade under a lighter body) that slows, swells, rises and thins out;
// - plume: three small procedural plume flipbooks (textures/procedural/smoke_plume.png on a warm-grey luma ramp) inside
//   the puff, so it has real volume and a ragged edge;
// - wisp: a thin thread of smoke leaking from the can after the shot, rising slowly and thinning out last;
// - haze: a heat-shimmer quad over the can, the most visible layer after the gas.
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

const emitters: Emitter[] = [
  {
    // Wisp: a thin thread of smoke leaking from the can after the shot, rising slowly, thinning out last.
    id: 'wisp', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [1.0, 1.3], speed: [0.02, 0.08], size: [0.12, 0.2], rotation: [0, 360],
    bursts: [0.08, 0.16, 0.26, 0.38, 0.52, 0.68].map((time) => ({ time, count: 1 })),
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [0.12, 0.45, 0],
    noise: { strength: 0.12, frequency: 1.4, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: g([[0, '#6e655c', 0], [0.1, '#6a6159', 0.5], [0.5, '#655d56', 0.32], [0.8, '#625a53', 0.12], [1, '#625a53', 0]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 2.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Gas shade: the darker lower body of the puff.
    id: 'gas_shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 7,
    lifetime: [1.1, 1.4], speed: [0.1, 0.35], size: [0.3, 0.42], rotation: [0, 360],
    bursts: [{ time: 0, count: 3 }, { time: 0.02, count: 2 }, { time: 0.045, count: 2 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [1.1, 0.05, 0], gravity: -0.2,
    noise: { strength: 0.15, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([[0, '#5a5048', 0], [0.04, '#554b43', 0.6], [0.35, '#51483f', 0.42], [0.75, '#4e453e', 0.15], [1, '#4e453e', 0]]),
    sizeOverLifetime: [[0, 0.35], [0.2, 1], [1, 2.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // Plume: three small volumetric flipbooks inside the puff, one per speed, fading in under the gas, so the puff
  // stretches along the bore as one mass.
  ...([[0.5, 0.2, 0.005, 0.7], [0.72, 0.14, 0.025, 0.8], [0.95, 0.08, 0.05, 0.65]] as const).map(([vx, vy, t, sz], i): Emitter => ({
    id: `plume${i}`, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1,
    lifetime: [1.3, 1.5], speed: [0.05, 0.15], size: [sz, sz * 1.2], rotation: [0, 360],
    bursts: [{ time: t, count: 1 }], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [vx, vy, 0], gravity: -0.2,
    colorOverLifetime: white([[0, 0], [0.12, 0], [0.26, 0.7], [0.55, 0.56], [0.85, 0.26], [1, 0]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 1.4]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  })),
  {
    // Gas: the lighter lit body of the puff, blown out a little faster and higher.
    id: 'gas', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.9, 1.2], speed: [0.1, 0.4], size: [0.2, 0.32], rotation: [0, 360],
    bursts: [{ time: 0.005, count: 3 }, { time: 0.03, count: 3 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [1.4, 0.2, 0], gravity: -0.25,
    noise: { strength: 0.15, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([[0, '#c8a47a', 0], [0.03, '#8e8276', 0.55], [0.35, '#7e746a', 0.38], [0.75, '#766c63', 0.12], [1, '#766c63', 0]]),
    sizeOverLifetime: [[0, 0.35], [0.2, 1], [1, 2.0]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Heat haze: a shimmer over the can that outlasts the flash.
    id: 'haze', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.9, size: 0.9, shape: { type: 'point' }, space: 'world', velocity: [0.35, 0.25, 0],
    colorOverLifetime: white([[0, 0], [0.1, 0.9], [0.6, 0.5], [1, 0]]), sizeOverLifetime: [[0, 0.6], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Flecks: a few tiny hot grains spat out of the can, arcing down.
    id: 'flecks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.2, 0.35], speed: [0.2, 0.9], size: [0.016, 0.024], bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [5, 0.6, 0], gravity: 8,
    colorOverLifetime: g([[0, P[4], 1], [0.3, P[3], 1], [0.7, P[2], 0.9], [1, '#6a3a1c', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.025, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Slit: a tiny dim forward slit of flame at the mouth, two frames.
    id: 'slit', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.09, 0.11], speed: [0.1, 0.3], size: [0.1, 0.13], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local', velocity: [4.5, 0, 0],
    colorOverLifetime: g([[0, P[3], 0.9], [0.5, '#e0a060', 0.75], [0.8, '#a0704a', 0.35], [1, '#6e5a4a', 0]]),
    sizeOverLifetime: [[0, 0.7], [0.35, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flash', order: 1 },
  },
  {
    // Core: a pinpoint hot core at the mouth, the brightest value for one frame.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.09, size: 0.09, shape: { type: 'point' }, space: 'local', velocity: [1.8, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.5, P[3], 0.8], [1, P[2], 0]]), sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/suppressed',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    flash: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.2, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.6, scroll: [0.3, 0], octaves: 2, seed: 3 },
      { node: 'dissolve', from: 0.05, to: 0.3, edge: 0.2, edgeColor: '#c8874a' },
    ] },
    cloud: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 0.9, scroll: [0, 0.12] },
      { node: 'noise', scale: 0.45, scroll: [0, 0.06], octaves: 2, seed: 17 },
      { node: 'dissolve', from: 0, to: 0.32, edge: 0.25, edgeColor: '#5a5048' },
      { node: 'soft', distance: 0.3 },
    ] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([[0, '#302b27', 1], [0.4, '#4c4540', 1], [0.75, '#716962', 1], [1, '#968e86', 1]]) }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.012, scale: 4, scroll: [0, 0.7], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 0.8], [0.5, 0.2], [1, 0]], range: 0.6 }],
});
