// beam/pillar, toon, holy: a pillar of holy light slams down on the target. The caster's hand charges, a thin guide
// ray drops from the sky, then a banded column of light hits with a flash and halos, holds while light streaks rise
// along it, and breaks up into rays. Numbers are art, tuned by eye on the render sheets (T17).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of holy, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];

/** Hard-stop ramp: one flat band per entry, equal widths, no blending between bands (toon). */
function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

/** Column height (m): the top stays above the frame while the width pops. */
const H = 14;

const materials = (p: Palette): Record<string, MaterialStack> => ({
  // Outer column: vertical light rays (noise stretched along the cylinder) flowing down, three gold bands.
  pillar: {
    nodes: [
      { node: 'distortion', strength: 0.02, scale: 2, scroll: [0, 0.5] },
      { node: 'noise', scale: 1, scroll: [0, 0.5], octaves: 2, seed: 4 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[1], 1], [p[2], 1], [p[2], 1], [p[3], 1]]) },
      { node: 'dissolve', from: 0, to: 0.48, edge: 0, edgeColor: p[3] },
      { node: 'emissive', intensity: 0.95 },
    ],
  },
  // Inner core: near white, brightest value of the effect.
  core: {
    nodes: [
      { node: 'distortion', strength: 0.03, scale: 2, scroll: [0, 0.8] },
      { node: 'noise', scale: 1, scroll: [0, 0.8], octaves: 1, seed: 9 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[3], 1], [p[4], 1]]) },
      { node: 'dissolve', from: 0, to: 0.48, edge: 0, edgeColor: p[3] },
      { node: 'emissive', intensity: 1.15 },
    ],
  },
  // Outer band: dark gold sleeve, the lowest value of the column.
  sleeve: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0.3], octaves: 2, seed: 21 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[0], 1], [p[1], 1], [p[1], 1], [p[2], 1]]) },
      { node: 'dissolve', from: 0, to: 0.5, edge: 0, edgeColor: p[2] },
    ],
  },
  // Outline: dark amber backing behind the column (alpha blend), so it reads on light backgrounds.
  outline: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0.3], octaves: 1, seed: 21 },
      { node: 'dissolve', from: 0, to: 0.5, edge: 0, edgeColor: p[0] },
      { node: 'fresnel', power: 2, bias: 0.3 },
    ],
  },
  // Rim: a thin gold edge on the column's silhouette.
  rim: {
    nodes: [
      { node: 'ramp', input: 'alpha', gradient: bands([[p[2], 1], [p[3], 1]]) },
      { node: 'fresnel', power: 3, bias: 0 },
      { node: 'emissive', intensity: 1.6 },
    ],
  },
  // Banded flash / charge orb: concentric hard bands from the soft circle's alpha.
  banded: {
    nodes: [{ node: 'ramp', input: 'alpha', gradient: bands([['#000000', 1], [p[2], 1], [p[3], 1], [p[4], 1]]) }],
  },
});

const gradients = (p: Palette): Record<string, Gradient> => ({
  charge: bands([[p[3], 0.8], [p[3], 1], [p[4], 1]]),
  charge_motes: bands([[p[4], 1], [p[3], 1], [p[2], 0.8]]),
  guide_ray: bands([[p[3], 0.3], [p[3], 0.7], [p[4], 1]]),
  flash: bands([['#ffffff', 1], [p[4], 0.7]]),
  pillar: bands([[p[3], 1], [p[3], 1], [p[3], 1], [p[2], 0.8]]),
  pillar_base: bands([[p[3], 1], [p[3], 1], [p[3], 1], [p[2], 0.8]]),
  core: bands([[p[4], 1], [p[4], 1], [p[4], 1], [p[3], 0.7]]),
  sleeve: bands([[p[2], 0.8], [p[2], 0.8], [p[2], 0.7], [p[1], 0.4]]),
  sleeve_base: bands([[p[2], 0.8], [p[2], 0.8], [p[2], 0.7], [p[1], 0.4]]),
  core_base: bands([[p[4], 1], [p[4], 1], [p[4], 1], [p[3], 0.7]]),
  outline: bands([[p[1], 1], [p[1], 1], [p[1], 1], [p[0], 0.6]]),
  rim: bands([[p[3], 0.9], [p[3], 0.9], [p[2], 0.6], [p[2], 0.3]]),
  halo: bands([[p[4], 1], [p[3], 0.9], [p[2], 0.5]]),
  halo_pulse: bands([[p[3], 0.9], [p[2], 0.6], [p[1], 0.3]]),
  rising: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
  sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
});

const column = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: H, segments: 32 });

const emitters: Emitter[] = [
  // Anticipation: the caster's hand charges; a thin guide ray fades in over the target.
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.4, speed: 0, size: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.8, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'banded' },
  },
  {
    id: 'charge_motes', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 24,
    lifetime: 0.35, speed: -2.6, size: [0.05, 0.08], rate: 0, bursts: [{ time: 0, count: 16 }],
    shape: { type: 'sphere', radius: 0.8 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  {
    id: 'guide_ray', phase: 'anticipation', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.4, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: column(0.035), texture: 'noise', blend: 'additive', intensity: 2.5 },
  },
  // Impact: flash, the column pops wide and settles, halos burst, sparks fly.
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.12, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8, material: 'banded' },
  },
  {
    id: 'pillar', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.45, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [0.03, 1.3], [0.14, 1.25], [0.22, 1], [0.75, 0.95], [1, 0.35]],
    render: { mode: 'mesh', mesh: column(0.3), texture: 'noise', blend: 'additive', intensity: 1, material: 'pillar' },
  },
  {
    id: 'pillar_base', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.45, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    rotation3d: [180, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [0.03, 1.3], [0.14, 1.25], [0.22, 1], [0.75, 0.95], [1, 0.35]],
    render: { mode: 'mesh', mesh: column(0.3), texture: 'noise', blend: 'additive', intensity: 1, material: 'pillar' },
  },
  {
    id: 'sleeve', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.5, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [0.03, 1.3], [0.14, 1.25], [0.22, 1], [0.75, 0.95], [1, 0.35]],
    render: { mode: 'mesh', mesh: column(0.46), texture: 'noise', blend: 'additive', intensity: 1, material: 'sleeve' },
  },
  {
    id: 'sleeve_base', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.5, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    rotation3d: [180, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [0.03, 1.3], [0.14, 1.25], [0.22, 1], [0.75, 0.95], [1, 0.35]],
    render: { mode: 'mesh', mesh: column(0.46), texture: 'noise', blend: 'additive', intensity: 1, material: 'sleeve' },
  },
  {
    id: 'outline', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.5, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [0.03, 1.3], [0.14, 1.25], [0.22, 1], [0.75, 0.95], [1, 0.35]],
    render: { mode: 'mesh', mesh: column(0.53), texture: 'noise', blend: 'alpha', intensity: 1, material: 'outline' },
  },
  {
    id: 'core', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.3, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.03, 1.35], [0.14, 1.3], [0.22, 1], [0.75, 0.9], [1, 0.3]],
    render: { mode: 'mesh', mesh: column(0.12), texture: 'noise', blend: 'additive', intensity: 1, material: 'core' },
  },
  {
    id: 'core_base', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.3, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    rotation3d: [180, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.03, 1.35], [0.14, 1.3], [0.22, 1], [0.75, 0.9], [1, 0.3]],
    render: { mode: 'mesh', mesh: column(0.12), texture: 'noise', blend: 'additive', intensity: 1, material: 'core' },
  },
  {
    id: 'rim', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 1.35, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [0.03, 1.3], [0.14, 1.25], [0.22, 1], [0.75, 0.95], [1, 0.35]],
    render: { mode: 'mesh', mesh: column(0.52), texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'rim' },
  },
  {
    id: 'halo', phase: 'impact', anchor: 'target', loop: false, maxParticles: 4,
    lifetime: [0.4, 0.55], speed: 0, size: [2.2, 2.8], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 2 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 40,
    lifetime: [0.35, 0.6], speed: [3.5, 6], size: [0.06, 0.1], rate: 0, bursts: [{ time: 0, count: 28 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    gravity: 6,
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
  },
  // Hold: the end point repeats its hit as halo pulses; light streaks rise along the column.
  {
    id: 'halo_pulse', phase: 'hold', anchor: 'target', loop: true, maxParticles: 6,
    lifetime: 0.45, speed: 0, size: 2, rate: 5, bursts: [],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.6 },
  },
  {
    id: 'rising', phase: 'hold', anchor: 'target', loop: true, maxParticles: 40,
    lifetime: [0.45, 0.7], speed: [0, 0.3], size: [0.07, 0.12], rate: 40, bursts: [],
    shape: { type: 'sphere', radius: 0.55 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.3]],
    velocity: [0, 3.2, 0],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
];

const holy = gradients(HOLY);
export default defineEffect({
  id: 'beam/pillar',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.4 },
    { name: 'impact', start: 0.4, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: holy } },
  materials: materials(HOLY),
  lights: [
    { id: 'pillar_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 6], [1, 4]], range: 4.5 },
    { id: 'hold_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 4], [1, 2.5]], range: 4.5 },
    { id: 'fade_light', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 2.5], [0.7, 0]], range: 4.5 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.15, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: holy[e.id]! })),
});
