// status/poison, realistic (poison, basic): a poisoned unit. A sickly green gas clings to the body and creeps up off it
// (soft noise-eroded cloud sprites, warped and depth-faded:
// a dull olive-green, darker and less saturated than the bubbles), with a denser dark olive haze low on the
// body so the cloud keeps its shape on a light ground. Gas bubbles swell on the skin and pop (code-drawn film sprite,
// tools/textures/procedural/poison_bubble.py), and heavy drops of venom run off, fall under gravity and splat on the
// ground. Proc (applied): a green puff bursts off the body with a short pale-lime flash and a spray of droplets, the
// brightest moment. Outro: no new gas; what is there thins and drifts off, a last few drops fall. The loop layers emit through the seam
// and are prewarmed, so the loop has no start or pop. The cloud drifts and wisps peel off and sink; its lit top is
// a paler yellow-green layer riding over the gas; drops leave flat splats on the ground; bubbles have dark film rims. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** taxonomy/element.yaml poison ramp, dark to light: #142408 #3f7a14 #8cd41f #d2f060 #fafde0. */
const P = ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'] as const;
const BUBBLE = { file: 'textures/procedural/poison_bubble.png' } as const;

const LOOP_END = 4.4;
const END = 5;

/** Gas tones: desaturated olive greens, never as bright or saturated as the bubbles and drops. */
const GAS = '#5a8a30';
const GAS_DARK = '#2c6612';

/** Slow uneven breathing of the green light; equal ends, so the loop has no seam. */
const breath: [number, number][] = [[0, 0.3], [0.2, 0.42], [0.45, 0.28], [0.7, 0.45], [1, 0.3]];

const gas: Emitter = {
  // Gas clinging to the body and creeping up off it.
  id: 'gas', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, rate: 11, bursts: [],
  lifetime: [1.0, 1.3], speed: [0.03, 0.1], size: [0.6, 0.8], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0.1, 0.16, 0],
  noise: { strength: 0.18, frequency: 0.7, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: g([0, GAS, 0], [0.12, GAS, 0.62], [0.6, GAS, 0.45], [1, GAS, 0]),
  sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 1.35]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'gas', order: -1 },
};
const top: Emitter = {
  // The lit top of the cloud: a paler yellow-green layer riding up over the gas.
  id: 'top', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, rate: 5, bursts: [],
  lifetime: [0.9, 1.2], speed: [0.03, 0.08], size: [0.4, 0.55], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.22 }, space: 'world', velocity: [0.12, 0.5, 0],
  noise: { strength: 0.3, frequency: 0.7, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: g([0, '#b4d84a', 0], [0.25, '#b4d84a', 0.55], [0.7, '#a2c846', 0.32], [1, '#a2c846', 0]),
  sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 1.3]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'gas' },
};
const wisps: Emitter = {
  // Wisps peel off the cloud, drift out and sink toward the ground, stretched along their path.
  id: 'wisps', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, rate: 3, bursts: [],
  lifetime: [1.3, 1.7], speed: [0.1, 0.2], size: [0.22, 0.3], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
  velocity: [0.3, -0.12, 0.05], gravity: 0.35, noise: { strength: 0.2, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: g([0, GAS, 0], [0.2, GAS, 0.3], [0.7, GAS, 0.16], [1, GAS, 0]),
  sizeOverLifetime: [[0, 0.6], [1, 1.4]],
  render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze', order: -1 },
};
const haze: Emitter = {
  // The dense low haze: dark olive, close on the body, the cloud's silhouette on a light ground.
  id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, rate: 3, bursts: [],
  lifetime: [1.2, 1.5], speed: [0.02, 0.06], size: [0.55, 0.7], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.26 }, space: 'world', velocity: [0, -0.06, 0],
  colorOverLifetime: g([0, GAS_DARK, 0], [0.2, GAS_DARK, 0.72], [0.7, GAS_DARK, 0.52], [1, GAS_DARK, 0]),
  sizeOverLifetime: [[0, 0.7], [1, 1.15]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze', order: -2 },
};
const bubbles: Emitter = {
  // Bubbles swell on the skin, drift up a little and pop.
  id: 'bubbles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, rate: 7, bursts: [],
  lifetime: [0.6, 1.1], speed: [0.02, 0.08], size: [0.07, 0.12], shape: { type: 'sphere', radius: 0.36 }, space: 'world',
  velocity: [0, 0.12, 0],
  colorOverLifetime: g([0, P[2], 0], [0.1, P[2], 0.9], [0.85, P[2], 1], [0.9, P[3], 1], [1, P[3], 0]),
  sizeOverLifetime: [[0, 0.2], [0.85, 1], [0.9, 1.2], [1, 1.3]],
  render: { mode: 'billboard', texture: BUBBLE, blend: 'alpha', intensity: 1.1 },
};
const drops: Emitter = {
  // Venom runs off the body: drops fall, splat on the ground and are gone.
  id: 'drops', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, rate: 5, bursts: [],
  lifetime: [0.75, 0.9], speed: [0.02, 0.1], size: [0.034, 0.048], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
  velocity: [0.12, -0.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
  subEmitters: [{ trigger: 'death', emitter: 'splat' }],
  colorOverLifetime: g([0, P[1], 0], [0.1, '#6aa81c', 1], [0.8, P[1], 1], [1, P[1], 0]),
  render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1.15 },
};
const splat: Emitter = {
  // Where a drop lands: a small dark-green splat that spreads flat on the ground and soaks away.
  id: 'splat', sub: true, anchor: 'source', loop: false, maxParticles: 24, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: [0.5, 0.7], speed: 0, size: [0.24, 0.32], rotation: [0, 360], shape: { type: 'point' }, space: 'world',
  colorOverLifetime: g([0, '#4a8a1c', 0.9], [0.4, P[1], 0.7], [1, P[1], 0]),
  sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.15]],
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze' },
};
const glow: Emitter = {
  // A faint sickly glow under the gas.
  id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, rate: 1.4, bursts: [],
  lifetime: 1.4, speed: 0, size: [1.2, 1.4], shape: { type: 'point' }, space: 'local',
  colorOverLifetime: g([0, P[1], 0], [0.5, P[1], 0.06], [1, P[1], 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -3 },
};

/** Prewarm copies: born at t = 0 with mixed ages, so the first frame already shows the steady loop. */
const pre = (e: Emitter, count: number, lifetime: Emitter['lifetime']): Emitter => ({
  ...e, id: `${e.id}_pre`, loop: false, rate: 0, bursts: [{ time: 0, count }], lifetime,
});
/** The outro keeps the loop layers running at a lower rate while the gas lifts away. */
const out = (e: Emitter, rate: number): Emitter => ({ ...e, id: `${e.id}_out`, phase: 'outro', loop: false, rate });

const emitters: Emitter[] = [
  glow, pre(glow, 2, [0.5, 1.4]),
  haze, pre(haze, 5, [0.4, 1.4]),
  wisps, pre(wisps, 3, [0.4, 1.4]),
  gas, pre(gas, 13, [0.3, 1.25]),
  top, pre(top, 5, [0.3, 1.1]),
  {
    // Proc: the dense dark-green heart of the puff behind it, so the burst keeps its shape on a light ground.
    id: 'puff_back', phase: 'proc', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 5 }], maxParticles: 6,
    lifetime: [0.9, 1.2], speed: [0.2, 0.35], size: [0.4, 0.55], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.15, 0],
    colorOverLifetime: g([0, GAS_DARK, 0.75], [0.3, GAS_DARK, 0.5], [1, GAS_DARK, 0]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze', order: -2 },
  },
  {
    // Proc: the green puff bursting off the body. Lime at its heart, then the same dull gas as the loop.
    id: 'puff', phase: 'proc', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 6 }], maxParticles: 8,
    lifetime: [1.2, 1.6], speed: [0.25, 0.45], size: [0.45, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: g([0, '#a6c85a', 0.8], [0.15, '#86a64c', 0.65], [0.5, GAS, 0.32], [1, GAS, 0]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'gas' },
  },
  bubbles, pre(bubbles, 5, [0.2, 1]),
  drops, pre(drops, 2, [0.3, 0.6]), out(drops, 1.5), splat,
  {
    // Proc: a few heavy droplets flung off to one side with the puff, arcing down to the ground and splatting.
    id: 'spray', phase: 'proc', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0.02, count: 6 }, { time: 0.07, count: 4 }], maxParticles: 12,
    lifetime: [0.6, 0.9], speed: [0.3, 0.9], size: [0.03, 0.045], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [0.9, 0.9, 0.25], gravity: 9.8, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    subEmitters: [{ trigger: 'death', emitter: 'splat' }],
    colorOverLifetime: g([0, P[3], 1], [0.2, P[2], 1], [0.8, P[1], 1], [1, P[1], 0]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.15 },
  },
  {
    // Proc: a short pale-lime flash at the heart of the puff, torn by noise (never a clean disc).
    id: 'flash', phase: 'proc', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 0.75, rotation: [0, 360], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([0, P[4], 0.9], [0.3, P[3], 0.6], [1, P[2], 0]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'torn', order: 1 },
  },
];

export default defineEffect({
  id: 'status/poison',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  materials: {
    // Gas: the atlas puff, softly warped, depth-faded.
    gas: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 1.4, scroll: [0.02, 0.1] },
      { node: 'noise', scale: 1.3, scroll: [0, 0.06], octaves: 3, seed: 4 },
      { node: 'soft', distance: 0.3 },
    ] },
    // The low haze: smooth and depth-faded, no erosion, so its dark tone never breaks into specks.
    haze: { nodes: [{ node: 'distortion', strength: 0.1, scale: 0.7, scroll: [0.02, 0.05] }, { node: 'soft', distance: 0.5 }] },
    // A flash torn by noise, so it never reads as a disc.
    torn: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.2, scroll: [0, 0.4] },
      { node: 'noise', scale: 1.1, scroll: [0, 0.3], octaves: 3, seed: 7 },
      { node: 'dissolve', from: 0.1, to: 0.6, edge: 0.25, edgeColor: '#8cd41f' },
    ] },
  },
  emitters,
  lights: [
    { id: 'proc', anchor: 'source', phase: 'proc', color: '#b8e07a', intensity: [[0, 1.2], [1, 0.5]], range: 2 },
    { id: 'breath', anchor: 'source', phase: 'loop', color: '#9cc464', intensity: breath, range: 2 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: '#9cc464', intensity: [[0, 0.3], [1, 0]], range: 2 },
  ],
});
