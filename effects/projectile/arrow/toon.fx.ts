// projectile/arrow, toon: a fast arrow from `from` to `to` (damage intensity). Anticipation: a short pale release streak
// off the bow hand with a few stars. Travel: a four-sided pyramid arrowhead (dark outline pyramid behind a pale one) on a
// long thin tapered shaft (outline band under a mid band), a few tiny stars shaken off it. Impact: a compact banded star
// with an outline, a hard ring and short sparks thrown back. Linger: a few small flat puffs. One look, recoloured per
// element (fire, physical, ice, plus neutral).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; there is no
// additive layer. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, grey = false): Record<string, Gradient> => ({
  release: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  crackle: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  shaft_outline: bandsAt([[0, p[0], 1]]),
  // The grey ramp has no saturated mid band: its shaft takes the dark-mid stop so it keeps value on light.
  shaft: bandsAt([[0, grey ? p[1] : p[2], 1]]),
  head_outline: bandsAt([[0, p[0], 1]]),
  head: bandsAt([[0, p[4], 1]]),
  sparks_trail: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  puffs: bandsAt([[0, p[2], 0.7], [0.45, p[1], 0.6], [0.8, p[1], 0.3]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.4, p[2], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'neutral')]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter: puffs, shaft streaks, arrowhead, release and star crackle, flashes, ring, sparks.
const emitters: Emitter[] = [
  {
    // Linger: a few small flat puffs where it hit.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.28, 0.38], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.4, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Shaft: a long thin stretched streak trailing the head along the flight line (outline band under a pale band).
    id: 'shaft_outline', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 90, bursts: [], maxParticles: 8,
    lifetime: 0.03, speed: 0, size: 0.19, shape: { type: 'point' }, space: 'local', velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 1.0, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'shaft', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 90, bursts: [], maxParticles: 8,
    lifetime: 0.03, speed: 0, size: 0.12, shape: { type: 'point' }, space: 'local', velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.92, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Arrowhead: a four-sided pyramid pointing along the flight (outline pyramid behind a lighter one).
    id: 'head_outline', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 90, bursts: [], maxParticles: 8,
    lifetime: 0.03, speed: 0, size: 0.56, shape: { type: 'point' }, space: 'local', rotation3d: [0, 0, -90], colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.36, radiusTop: 0, height: 1, segments: 4 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    id: 'head', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 90, bursts: [], maxParticles: 8,
    lifetime: 0.03, speed: 0, size: 0.44, shape: { type: 'point' }, space: 'local', rotation3d: [0, 0, -90], colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.3, radiusTop: 0, height: 1, segments: 4 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  },
  {
    // Release: a short pale streak snapping forward off the bow hand (no charge orb).
    id: 'release', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.05),
    lifetime: 0.1, size: 0.12, shape: { type: 'point' }, space: 'local', velocity: [6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Crackle: four-point stars flicking off the hand on release, and off the arrow as it flies.
    id: 'crackle', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.1, 0.14], speed: [1.5, 2.5], size: [0.16, 0.24], bursts: [{ time: 0.05, count: 3 }], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks_trail', phase: 'travel', anchor: 'projectile', loop: true, rate: 14, bursts: [], maxParticles: 10,
    lifetime: [0.12, 0.16], speed: [0.8, 1.6], size: [0.12, 0.18], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact flash: a banded star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.2, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 0.9, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Hard ring with its outline, snapping out behind the flash.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.18, size: 1.0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.18, size: 0.9, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Short sparks thrown back off the hit (away from the frame edge), falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.2, 0.32], speed: [2, 3.4], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.6, 1.2, 0], gravity: 8,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/arrow',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'travel', start: 0.15, end: 0.55 },
    { name: 'impact', start: 0.55, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
