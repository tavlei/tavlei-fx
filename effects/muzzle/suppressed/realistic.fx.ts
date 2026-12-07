// muzzle/suppressed, realistic (basic, physical): the firing of a suppressed gun at the can, pointing at `to`. Almost
// no flash; the signature is the gas. Layers:
// - slit: a tiny sharp star-like flash at the can's tip: a short forward slit with two shorter side spikes, an
//   alpha-blended saturated orange body that reads on a light background, held over two frames, with a pinpoint
//   additive white core (the brightest value);
// - flecks: three or four tiny hot grains spat forward, arcing down;
// - gas cone: a short, pale cone of gas jetting out of the can along the bore for a frame or two, slowing and spreading;
// - shimmer: a heat-shimmer streak along the bore in front of the can (refraction) with a faint warm tint so it reads;
// - wisp: a thin thread of smoke leaking from the can, emitted over a short window, curling and rising slowly, a lit
//   strand over a darker one, thinning out last.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
/** The leak window: the wisp is emitted at a steady rate over it. */
const LEAK = 0.45;
const SLIT: Gradient = g([[0, '#f8c060', 1], [0.5, '#f5b040', 1], [0.8, '#e88a2a', 0.85], [1, '#9a5e36', 0]]);

/** One spike of the star-like slit: a short stretched tongue drifting slowly out along `dir`. */
const spike = (id: string, vx: number, vy: number, size: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
  lifetime: 0.24, speed: 0, size, shape: { type: 'point' }, space: 'local', velocity: [vx, vy, 0],
  colorOverLifetime: SLIT, sizeOverLifetime: [[0, 0.8], [0.2, 1], [0.75, 0.9], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.32, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flash', order: 1 },
});

/** One wisp strand: small soft wisps leaking over the window, stretched along their drift, curling up. */
const strand = (id: string, vx: number, vy: number, color: string, a: number): Emitter => ({
  id, phase: 'linger', ...at, loop: false, rate: 14, bursts: [], maxParticles: 9,
  lifetime: [0.8, 1.0], speed: [0.02, 0.08], size: [0.1, 0.16], rotation: [-10, 10],
  shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [vx, vy, 0], gravity: -0.4,
  noise: { strength: 0.18, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
  colorOverLifetime: g([[0, color, 0], [0.1, color, a], [0.5, color, a * 0.65], [0.8, color, a * 0.25], [1, color, 0]]),
  sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 2.2]],
  render: { mode: 'stretched', stretch: 0.35, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
});

const emitters: Emitter[] = [
  // Wisp: a darker strand under a lighter, lit one, leaking and curling up from the can.
  strand('wisp_shade', 0.18, 0.4, '#3e352e', 0.8),
  strand('wisp', 0.22, 0.5, '#5e554c', 0.75),
  {
    // Gas cone: a short pale cone of gas jetting out of the can, slowing and spreading.
    id: 'gas', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.45, 0.6], speed: [0.1, 0.35], size: [0.14, 0.22], rotation: [-10, 10],
    bursts: [{ time: 0, count: 4 }, { time: 0.02, count: 3 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: [1.3, 0.1, 0], gravity: -0.3, noise: { strength: 0.15, frequency: 1.2, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: g([[0, '#b49a7c', 0], [0.05, '#6e6458', 0.8], [0.4, '#5e554c', 0.58], [0.8, '#645a52', 0.16], [1, '#645a52', 0]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 2.4]],
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Shimmer tint: a faint warm streak of hot gas along the bore so the shimmer reads in a still frame.
    id: 'shimmer_tint', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.6, size: 0.22, shape: { type: 'point' }, space: 'world', velocity: [0.9, 0.12, 0],
    colorOverLifetime: g([[0, '#c8a47a', 0], [0.1, '#c8a47a', 0.22], [0.6, '#b09a82', 0.12], [1, '#b09a82', 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.6, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Shimmer: a heat-haze streak along the bore in front of the can.
    id: 'shimmer', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.8, size: 0.4, shape: { type: 'point' }, space: 'world', velocity: [0.9, 0.15, 0],
    colorOverLifetime: white([[0, 0], [0.1, 0.9], [0.6, 0.5], [1, 0]]), sizeOverLifetime: [[0, 0.6], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.6, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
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
  // Slit: a short forward tongue and two shorter, uneven side spikes (a small sharp star at the tip).
  spike('slit', 0.9, 0, 0.11),
  spike('spike_up', 0.15, 0.4, 0.06),
  spike('spike_down', 0.2, -0.32, 0.05),
  {
    // Core: a pinpoint white-hot core at the tip, the brightest value, held over two frames.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.24, size: 0.06, shape: { type: 'point' }, space: 'local', velocity: [0.4, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.7, P[4], 0.9], [0.9, P[3], 0.5], [1, P[2], 0]]), sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/suppressed',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.05 },
    { name: 'linger', start: 0.05, end: 0.05 + LEAK },
    { name: 'dissipation', start: 0.05 + LEAK, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    flash: { nodes: [
      { node: 'distortion', strength: 0.15, scale: 1.2, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.6, scroll: [0.3, 0], octaves: 2, seed: 3 },
      { node: 'dissolve', from: 0.02, to: 0.2, edge: 0.15, edgeColor: '#e88a2a' },
    ] },
    // Soft, warped, noise-eroded wisps; the edge colour matches the smoke so no dark specks appear.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 0.9, scroll: [0, 0.12] },
      { node: 'noise', scale: 0.45, scroll: [0, 0.06], octaves: 2, seed: 17 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#5e554c' },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.014, scale: 4, scroll: [0.6, 0.3], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 0.8], [0.5, 0.4], [1, 0]], range: 0.6 }],
});
