// nova/ring, toon, ice: a frost nova. Frost gathers at the caster, a crown of ice crystals bursts out of it and a
// jagged ring of frost races outward and shatters. Numbers are art, tuned by eye on the render sheets (T17).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of ice, dark to light. */
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];

/** Hard-stop ramp: one flat band per entry, equal widths, no blending between bands (toon). */
function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

/** Banded fill driven by the noise mask: dark band, mid band, light band (low to high mask). */
const iceBands = (p: Palette): Gradient => bands([[p[1], 1], [p[2], 1], [p[3], 1], [p[4], 1]]);

const materials = (p: Palette): Record<string, MaterialStack> => ({
  // Shock ring: wobbly icy edge, banded, shatters from the inside out over its life. Noise scale is a whole number: the
  // ring's u runs around it, so the noise tiles across the u = 0/1 seam.
  frost_ring: {
    nodes: [
      { node: 'distortion', strength: 0.08, scale: 2, scroll: [0.4, 0] },
      { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 3 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[2], 1], [p[3], 1]]) },
      { node: 'dissolve', from: 0.1, to: 1, edge: 0, edgeColor: p[4] },
      { node: 'emissive', intensity: 1.1 },
    ],
  },
  // Ring shadow: a dark band under the shock ring (alpha blend), the ring's outline on light backgrounds.
  ring_shadow: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 3 },
      { node: 'dissolve', from: 0.1, to: 1, edge: 0, edgeColor: p[0] },
    ],
  },
  // Crown shards flaring up off the ring: same bands, break up faster.
  frost_wall: {
    nodes: [
      { node: 'distortion', strength: 0.12, scale: 3, scroll: [0, -0.6] },
      { node: 'noise', scale: 0.7, scroll: [0, 0], octaves: 2, seed: 7 },
      { node: 'ramp', input: 'mask', gradient: iceBands(p) },
      { node: 'dissolve', from: 0.1, to: 1, edge: 0.05, edgeColor: p[4] },
      { node: 'emissive', intensity: 1.6 },
    ],
  },
  // Crystals: flat light bands (no smooth shading), a hard stepped dissolve; they shrink away at the end.
  crystal: {
    nodes: [
      { node: 'noise', scale: 0.35, scroll: [0, 0], octaves: 1, seed: 11 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[2], 1], [p[3], 1], [p[4], 1]]) },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0, edgeColor: p[3] },
      { node: 'emissive', intensity: 1.8 },
    ],
  },
  // Crystal bodies: darker alpha-blended crystals among the bright ones (value depth, reads on a light background).
  crystal_body: {
    nodes: [
      { node: 'noise', scale: 0.35, scroll: [0, 0], octaves: 1, seed: 13 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[0], 1], [p[1], 1], [p[2], 1]]) },
      { node: 'dissolve', from: 0, to: 0.4, edge: 0, edgeColor: p[1] },
    ],
  },
  // Charge orb: concentric hard bands from the soft circle's alpha.
  charge: {
    nodes: [{ node: 'ramp', input: 'alpha', gradient: bands([['#000000', 1], [p[2], 1], [p[3], 1], [p[4], 1]]) }],
  },
  // Ground frost decal under the ring.
  frost_decal: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 5 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[1], 1], [p[2], 1]]) },
      { node: 'dissolve', from: 0.1, to: 1, edge: 0, edgeColor: p[2] },
    ],
  },
});

const gradients = (p: Palette): Record<string, Gradient> => ({
  charge: bands([[p[3], 0.9], [p[3], 1], [p[4], 1]]),
  charge_motes: bands([[p[4], 1], [p[3], 1], [p[2], 0.8]]),
  flash: bands([[p[4], 0.9], [p[3], 0.6]]),
  shock_ring: bands([[p[3], 1], [p[2], 1], [p[2], 0.8], [p[1], 0.6]]),
  ring_shadow: bands([[p[0], 0.9], [p[0], 0.9], [p[1], 0.6]]),
  crown: bands([[p[4], 1], [p[3], 0.9], [p[2], 0.6]]),
  crystal_body: bands([[p[2], 1], [p[2], 1], [p[2], 0.9], [p[1], 0.6]]),
  crystals: bands([[p[4], 1], [p[3], 1], [p[3], 1], [p[2], 0.7]]),
  shards: bands([[p[3], 1], [p[3], 0.9], [p[2], 0.7]]),
  shock_line: bands([[p[3], 0.85], [p[2], 0.6], [p[2], 0.3]]),
  frost_decal: bands([[p[2], 0.5], [p[1], 0.35], [p[1], 0.2]]),
  glints: bands([[p[3], 0.8], [p[3], 0.7], [p[2], 0.5]]),
});

const emitters: Emitter[] = [
  // Anticipation: frost gathers into a small banded orb, motes are sucked in.
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.3, speed: 0, size: 0.55, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.75, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'charge' },
  },
  {
    id: 'charge_motes', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 24,
    lifetime: 0.28, speed: -3, size: [0.05, 0.08], rate: 0, bursts: [{ time: 0, count: 18 }],
    shape: { type: 'sphere', radius: 0.9 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  // Impact: 2-frame flash, crystal crown, shock ring + frost wall, flying shards, ground frost, mist.
  {
    id: 'flash', phase: 'impact', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.1, speed: 0, size: 1.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1.1], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'additive', intensity: 1.2 },
  },
  {
    id: 'crystals', phase: 'impact', anchor: 'source', loop: false, maxParticles: 12,
    lifetime: [0.45, 0.55], speed: 0, size: [0.55, 0.8], rate: 0, bursts: [{ time: 0, count: 9 }],
    rotation3d: [0, [0, 360], [6, 32]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.06, 1.3], [0.16, 1], [0.6, 0.95], [1, 0]],
    render: {
      mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.16, radiusTop: 0, height: 1, segments: 4 },
      texture: 'noise', blend: 'additive', intensity: 1, material: 'crystal',
    },
  },
  {
    id: 'crystal_body', phase: 'impact', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.5, 0.6], speed: 0, size: [0.6, 0.85], rate: 0, bursts: [{ time: 0, count: 6 }],
    rotation3d: [0, [0, 360], [4, 26]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.06, 1.25], [0.16, 1], [0.6, 0.95], [1, 0]],
    render: {
      mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.2, radiusTop: 0, height: 1.05, segments: 4 },
      texture: 'noise', blend: 'alpha', intensity: 1, material: 'crystal_body',
    },
  },
  {
    id: 'shock_ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.9, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.1, 0.76], [0.2, 0.68], [0.7, 0.76], [1, 0.78]],
    render: {
      mode: 'mesh', mesh: { procedural: 'ring', inner: 0.5, outer: 1, segments: 64 },
      texture: 'noise', blend: 'additive', intensity: 1, material: 'frost_ring',
    },
  },
  {
    id: 'ring_shadow', phase: 'impact', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.9, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.1, 0.76], [0.2, 0.68], [0.7, 0.76], [1, 0.78]],
    render: {
      mode: 'mesh', mesh: { procedural: 'ring', inner: 0.42, outer: 1.06, segments: 64 },
      texture: 'noise', blend: 'alpha', intensity: 1, material: 'ring_shadow',
    },
  },
  {
    id: 'crown', phase: 'impact', anchor: 'source', loop: false, maxParticles: 14,
    lifetime: [0.35, 0.45], speed: 0, size: [0.8, 0.9], rate: 0, bursts: [{ time: 0, count: 11 }],
    rotation3d: [0, [0, 360], [25, 50]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.3, 0.72], [0.7, 0.84], [1, 0.88]],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: 1, width: 0.5, arc: 40, segments: 8 },
      texture: 'noise', blend: 'additive', intensity: 1, material: 'frost_wall',
    },
  },
  {
    id: 'shards', phase: 'impact', anchor: 'source', loop: false, maxParticles: 40,
    lifetime: [0.3, 0.45], speed: [2.5, 4.5], size: [0.07, 0.11], rate: 0, bursts: [{ time: 0, count: 26 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    gravity: 5,
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.6 },
  },
  {
    id: 'shock_line', phase: 'impact', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.2, speed: 0, size: 1.55, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.5, 0.9], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'additive', intensity: 1.1 },
  },
  {
    id: 'frost_decal', phase: 'impact', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 1.3, speed: 0, size: 1.45, rate: 0, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.2, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'additive', intensity: 1, material: 'frost_decal' },
  },
  // Linger: snow glints drift up around the ring and twinkle out last.
  {
    id: 'glints', phase: 'linger', anchor: 'source', loop: false, maxParticles: 24,
    lifetime: [0.6, 1], speed: [0.1, 0.3], size: [0.08, 0.13], rate: 0, bursts: [{ time: 0, count: 18 }],
    shape: { type: 'sphere', radius: 1 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [1, 0]],
    velocity: [0, 0.35, 0],
    render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 1.1 },
  },
];

const ice = gradients(ICE);
export default defineEffect({
  id: 'nova/ring',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'impact', start: 0.3, end: 0.55 },
    { name: 'linger', start: 0.55, end: 1.6 },
  ],
  motion: { kind: 'none' },
  // Elevated camera: the ground ring is the effect's hitbox, so it must read as a ring, not a thin ellipse.
  rigView: 'elevated',
  defaultElement: 'ice',
  elements: { ice: { gradients: ice } },
  materials: materials(ICE),
  lights: [{ id: 'flash_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 0.6], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 22, seconds: 0.25 }], hitstop: { seconds: 0.05 } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ice[e.id]! })),
});
