// muzzle/gun, realistic (basic, physical): the firing flash at a gun barrel, pointing at `to`. For two or three frames
// a white-hot core sits at the barrel and two or three irregular flame petals (velocity-stretched, splayed) open
// forward, with a few hot flecks thrown ahead; one wisp of grey smoke (procedural flipbook,
// textures/procedural/smoke_wisp.png) is pushed out of the barrel, stretches, curls and lifts, thinning out last; a small heat-haze quad wobbles over the barrel. Very short, so it hands over to the projectile. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Flame: blackbody steps between the ramp's stops (white -> yellow -> orange -> dark warm edge). */
const FLAME = { yellow: '#ffd77a', orange: '#e8892e', dark: '#7a3a14' } as const;
/** Wisp brightness -> warm gun-smoke greys: a dark shaded underside to a pale lit top. */
const SMOKE_RAMP = [
  { t: 0, color: '#2e2a26', a: 1 },
  { t: 0.4, color: '#5e5852', a: 1 },
  { t: 0.75, color: '#948c84', a: 1 },
  { t: 1, color: '#bdb6ae', a: 1 },
];
const WISP = { file: 'textures/procedural/smoke_wisp.png' } as const;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

const emitters: Emitter[] = [
  {
    // Smoke carrier: an invisible point that runs 0.53 m forward in 0.03 s and drops the wisp there, so the wisp
    // atlas's muzzle end (at -0.33 of the quad) sits on the barrel.
    id: 'smoke_carrier', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, lifetime: 0.03, speed: 0, size: 0.01,
    bursts: [{ time: 0.005, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [17.6, 0, 0],
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0 }, { t: 1, color: '#ffffff', a: 0 }],
    subEmitters: [{ trigger: 'death', emitter: 'smoke' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke: one continuous wisp (procedural textures/procedural/smoke_wisp.png) pushed out of the barrel along the
    // firing line: it stretches forward, curls, lifts at the far end and thins out as one ragged trail, lit from the
    // top. Rotation 0 keeps the jet on +x and the light on top.
    id: 'smoke', sub: true, ...at, loop: false, rate: 0, maxParticles: 1, lifetime: 1.4, speed: 0, size: 1.6,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0.08, 0.06, 0],
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0.9 }, { t: 0.6, color: '#ffffff', a: 0.85 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.9], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: WISP, blend: 'alpha', intensity: 1, material: 'wisp' },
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
    // Petal body: an opaque yellow-orange alpha lobe the petals grow from, so the flash has a solid silhouette on light.
    id: 'petal_body', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.1, 0.11], speed: 0, size: 0.36, bursts: [{ time: 0, count: 1 }, { time: 0.125, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [4.2, 0, 0],
    colorOverLifetime: [{ t: 0, color: FLAME.orange, a: 1 }, { t: 0.5, color: FLAME.orange, a: 1 }, { t: 1, color: FLAME.dark, a: 0 }],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Petals: 2-3 irregular orange flame petals (alpha, velocity-stretched) splayed at different angles and lengths
    // ahead of the barrel, over two frames; they keep the flash's colour and shape on light ground.
    id: 'petals', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.1, 0.12], speed: [1.5, 3.2], size: [0.34, 0.5], bursts: [{ time: 0, count: 3 }, { time: 0.125, count: 2 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [7.5, 0, 0],
    colorOverLifetime: [{ t: 0, color: FLAME.orange, a: 1 }, { t: 0.4, color: FLAME.orange, a: 1 }, { t: 0.75, color: FLAME.dark, a: 0.7 }, { t: 1, color: FLAME.dark, a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.55]],
    render: { mode: 'stretched', stretch: 0.02, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Flame body: a yellow-orange glow just ahead of the barrel, below the core in value.
    id: 'body', phase: 'impact', ...at, ...once, space: 'local',
    lifetime: 0.2, size: 0.3, velocity: [1.2, 0, 0],
    colorOverLifetime: [{ t: 0, color: FLAME.yellow, a: 0.9 }, { t: 0.4, color: FLAME.orange, a: 0.6 }, { t: 1, color: FLAME.orange, a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3 },
  },
  {
    // Flame tongues: hot cores inside the petals (velocity-stretched), white to yellow to orange, over two frames.
    id: 'cone', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.09, 0.11], speed: [1.2, 2.6], size: [0.09, 0.13], bursts: [{ time: 0, count: 3 }, { time: 0.125, count: 2 }],
    shape: { type: 'sphere', radius: 0.01 }, space: 'local', velocity: [8.5, 0, 0],
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.35, color: FLAME.yellow, a: 0.95 }, { t: 0.7, color: FLAME.orange, a: 0.6 }, { t: 1, color: FLAME.orange, a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.025, texture: 'spark', blend: 'additive', intensity: 1.8, order: 1 },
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
    lifetime: 0.19, size: 0.3,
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
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'dissipation', start: 0.2, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: {} },
    // neutral (the tint fallback): the petals go to the neutral ramp's dark greys so the flash holds on light ground.
    neutral: { gradients: {
      petal_body: [{ t: 0, color: '#8a8a92', a: 1 }, { t: 0.4, color: '#6b6b73', a: 1 }, { t: 1, color: '#3a3a40', a: 0 }],
      petals: [{ t: 0, color: '#6b6b73', a: 1 }, { t: 0.4, color: '#6b6b73', a: 0.85 }, { t: 0.75, color: '#3a3a40', a: 0.5 }, { t: 1, color: '#3a3a40', a: 0 }],
    } },
  },
  emitters,
  materials: {
    // The wisp stays white; its brightness picks the warm gun-smoke greys (lit top, shaded underside).
    wisp: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SMOKE_RAMP }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c890', intensity: [[0, 3], [1, 0]], range: 0.9 }],
});
