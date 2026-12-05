// muzzle/gun, realistic (basic, physical): the firing flash at a gun barrel, pointing at `to`. For two or three frames
// a white-hot core sits at the barrel and a short narrow cone of flame tongues (velocity-stretched hot sprites) stabs
// forward, with a few hot flecks thrown ahead; a wisp of grey smoke from a generated puff (Kandinsky 6 Lite video -> 4x4
// flipbook, textures/flipbooks/k6lite/smoke_puff_s21.png) is pushed out of the barrel, slows and drifts up, thinning out
// last; a small heat-haze quad wobbles over the barrel. Very short, so it hands over to the projectile. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Flame: blackbody steps between the ramp's stops (white -> yellow -> orange -> dark warm edge). */
const FLAME = { yellow: '#ffd77a', orange: '#e8892e', edge: '#2e1a0e' } as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

const emitters: Emitter[] = [
  {
    // Shade: the smoke's darker body under the flipbook (same launch), so it reads on light ground.
    id: 'smoke_shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [1.25, 1.45], speed: [0.05, 0.35], size: [0.36, 0.66], rotation: [0, 360],
    bursts: [{ time: 0.005, count: 2 }, { time: 0.025, count: 2 }, { time: 0.045, count: 1 }],
    shape: { type: 'sphere', radius: 0.07 }, space: 'world', velocity: [0.55, 0.1, 0], gravity: -0.25,
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0 }, { t: 0.05, color: '#ffffff', a: 1 }, { t: 0.35, color: '#ffffff', a: 0.75 }, { t: 0.7, color: '#ffffff', a: 0.375 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 0.85], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke_shade' },
  },
  {
    // Smoke: a wisp of grey gas pushed out of the barrel along the firing line, the first puffs furthest, drifting up,
    // slowly thinning out last. Puffs of different size, speed and turn so it reads as one ragged wisp.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [1.25, 1.45], speed: [0.05, 0.35], size: [0.3, 0.55], rotation: [0, 360],
    bursts: [{ time: 0.005, count: 2 }, { time: 0.025, count: 2 }, { time: 0.045, count: 1 }],
    shape: { type: 'sphere', radius: 0.07 }, space: 'world', velocity: [0.55, 0.1, 0], gravity: -0.25,
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0 }, { t: 0.05, color: '#ffffff', a: 0.121 }, { t: 0.35, color: '#ffffff', a: 0.083 }, { t: 0.7, color: '#ffffff', a: 0.039 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 0.85], [1, 1.5]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Heat haze: one small subtle quad over the barrel.
    id: 'haze', phase: 'impact', ...at, ...once, space: 'world',
    lifetime: 0.4, size: 0.6, velocity: [0.3, 0.3, 0],
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0 }, { t: 0.15, color: '#ffffff', a: 0.8 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Edge: a dark warm smudge around the flash (alpha), so its silhouette holds on light ground.
    id: 'edge', phase: 'impact', ...at, ...once, space: 'local',
    lifetime: 0.14, size: 1.15, velocity: [3.4, 0, 0],
    colorOverLifetime: [{ t: 0, color: FLAME.edge, a: 1 }, { t: 0.5, color: FLAME.edge, a: 0.55 }, { t: 1, color: FLAME.edge, a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Flame shell: an orange cone (alpha) under the hot tongues, so the flash keeps its colour on light ground.
    id: 'shell', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.11, 0.13], speed: [0.3, 1.2], size: [0.42, 0.52], bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.01 }, space: 'local', velocity: [10, 0, 0],
    colorOverLifetime: [{ t: 0, color: FLAME.orange, a: 1 }, { t: 0.5, color: FLAME.orange, a: 0.8 }, { t: 1, color: FLAME.edge, a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.02, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Flame body: a yellow-orange glow just ahead of the barrel, below the core in value.
    id: 'body', phase: 'impact', ...at, ...once, space: 'local',
    lifetime: 0.13, size: 0.46, velocity: [3.4, 0, 0],
    colorOverLifetime: [{ t: 0, color: FLAME.yellow, a: 0.9 }, { t: 0.4, color: FLAME.orange, a: 0.6 }, { t: 1, color: FLAME.orange, a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3 },
  },
  {
    // Flame tongues: a short cone of hot velocity-stretched sprites stabbing forward, white to yellow to orange.
    id: 'cone', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.1, 0.13], speed: [0.3, 1.6], size: [0.11, 0.16], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.01 }, space: 'local', velocity: [12, 0, 0],
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.35, color: FLAME.yellow, a: 0.95 }, { t: 0.7, color: FLAME.orange, a: 0.6 }, { t: 1, color: FLAME.orange, a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 1.8, order: 1 },
  },
  {
    // Flecks: a few hot grains thrown ahead in a narrow fan, falling.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.14, 0.24], speed: [0.3, 0.9], size: [0.016, 0.024], bursts: [{ time: 0.005, count: 5 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [4.5, 0.3, 0], gravity: 4,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.5, color: P[3], a: 1 }, { t: 1, color: P[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // Core: the white-hot point at the barrel, brightest for one frame, gone over three.
    id: 'core', phase: 'impact', ...at, ...once, space: 'local',
    lifetime: 0.12, size: 0.32,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.4, color: FLAME.yellow, a: 0.8 }, { t: 1, color: FLAME.orange, a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/gun',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: {} },
    // neutral (the tint fallback): the edge and shell go to the neutral ramp's dark greys so the flash holds on light ground.
    neutral: { gradients: {
      edge: [{ t: 0, color: '#26262b', a: 1 }, { t: 0.5, color: '#26262b', a: 0.55 }, { t: 1, color: '#26262b', a: 0 }],
      shell: [{ t: 0, color: '#6b6b73', a: 1 }, { t: 0.5, color: '#6b6b73', a: 0.8 }, { t: 1, color: '#26262b', a: 0 }],
    } },
  },
  emitters,
  materials: {
    // smoke body under a flipbook: warped soft sprite, noise-shaded warm greys (the flipbook on top adds the lit detail)
    smoke_shade: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 1.4, scroll: [0.02, 0.05] },
        { node: 'noise', scale: 1.6, scroll: [0, 0.04], octaves: 3, seed: 9 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#2e2a26', a: 1 }, { t: 0.5, color: '#46403a', a: 1 }, { t: 1, color: '#625a52', a: 1 },
        ] },
        { node: 'soft', distance: 0.4 },
      ],
    },
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c890', intensity: [[0, 3], [1, 0]], range: 0.9 }],
});
