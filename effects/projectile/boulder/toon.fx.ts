// projectile/boulder, toon: a hurled rock (earth, damage intensity) thrown from `from` on a high arc onto `to`.
// Anticipation: the heave: a kick of lobed dust at the thrower's feet and a pale four-point pop as the rock leaves.
// Travel: an angular rock (a faceted chip sprite posterised to three flat earth bands, with a dark brown outline band)
// that tumbles end over end in steps on twos (a new fixed angle every 1/15 s), shedding small pebbles that drop away,
// and dragging a fat trail of lobed dust (pale sand lobes over a darker outline skirt, swelling and sinking behind it).
// Impact (its own: a crunch, not a splash): the rock shatters: a four-point crunch star over a dark backing star,
// big angular chunks thrown up and falling, a crown of dust lobes blown out sideways. Linger: dust lobes hang over the
// hit and sink, the last to go.
// Light-background read: every layer is alpha with the ramp's darkest stops as outline; no additive layer. Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light, and the dust's own lower-saturation ramp (dark, mid, light). */
const RAMPS: Record<string, { p: Palette; dust: readonly [string, string, string] }> = {
  earth: { p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'], dust: ['#6e5a42', '#a08a68', '#d2c19c'] },
};
const EARTH = RAMPS.earth!;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Faceted rock chips (tools/textures/procedural/rock_chips.py, a 4x4 atlas of grey chips). The `rock` material
 * posterises its linear luma into flat earth bands: ink edges, shadow, body, lit facet. */
const CHIPS = { file: 'textures/procedural/rock_chips.png' };
const ROCK_RAMP = (p: Palette): Gradient => bandsAt([[0, p[0], 1], [0.035, p[1], 1], [0.16, p[2], 1], [0.32, p[3], 1]]);
/** One chunky chip of the atlas for the boulder head. */
const HEAD_FRAME = 3;

const look = ({ p, dust }: { p: Palette; dust: readonly [string, string, string] }): Record<string, Gradient> => ({
  kick: bandsAt([[0, dust[2], 1], [0.4, dust[1], 1], [0.8, dust[1], 0.8]]),
  trail_outline: bandsAt([[0, dust[0], 1], [0.6, dust[0], 0.9], [0.85, dust[0], 0.6]]),
  trail: bandsAt([[0, p[4], 1], [0.2, dust[2], 1], [0.6, dust[1], 1], [0.85, dust[1], 0.7]]),
  crown_outline: bandsAt([[0, dust[0], 1], [0.7, dust[0], 0.8]]),
  crown: bandsAt([[0, p[4], 1], [0.15, dust[2], 1], [0.6, dust[1], 1], [0.85, dust[1], 0.75]]),
  linger: bandsAt([[0, dust[1], 1], [0.6, dust[0], 0.85], [0.85, dust[0], 0.55]]),
  pebbles: bandsAt([[0, '#ffffff', 1]]),
  chunks: bandsAt([[0, '#ffffff', 1], [0.85, '#ffffff', 1]]),
  head_outline: bandsAt([[0, p[0], 1]]),
  head: bandsAt([[0, '#ffffff', 1]]),
  pop_back: bandsAt([[0, p[1], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  crunch_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.85]]),
  crunch: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.earth!;
const baseId = (id: string) => id.replace(/_\d+$/, '');

const TRAVEL: [number, number] = [0.12, 0.72];
/** Tumble on twos: the rock holds a fixed angle for one step, then snaps a quarter-ish turn on (end over end, forward). */
const STEP = 1 / 15;
const SLOTS = Math.ceil((TRAVEL[1] - TRAVEL[0]) / STEP);
const TURN = -52;
const HEAD = 0.62;
const headSlot = (id: 'head_outline' | 'head', i: number): Emitter => ({
  id: `${id}_${i}`, phase: 'travel', anchor: 'projectile', loop: false, rate: 0, speed: 0, maxParticles: 1,
  bursts: [{ time: i * STEP, count: 1 }], lifetime: STEP + 0.004,
  size: id === 'head' ? HEAD : HEAD * 1.16, rotation: i * TURN,
  // launch scale pop on the first two steps
  ...(i < 2 ? { sizeOverLifetime: [[0, i === 0 ? 1.25 : 1.1], [1, i === 0 ? 1.15 : 1.05]] as [number, number][] } : {}),
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: HEAD_FRAME },
  render: id === 'head'
    ? { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, material: 'rock', order: 1 }
    : { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
});

// Draw order (order 0, back to front): kick dust, trail outline then trail, crown outline then crown, linger, pebbles,
// chunks; order 1 the rock head (outline then body) and the stars.
const emitters: Emitter[] = [
  {
    // Heave: lobed dust kicked out at the thrower's feet, rolling forward and sinking.
    id: 'kick', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.4, 0.5], speed: [0.6, 1.2], size: [0.34, 0.44], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 50, radius: 0.1 }, space: 'world', velocity: [0, -0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.7, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Dust trail, outline skirt: darker lobes shed behind the rock, swelling and sinking (fat and overlapping).
    id: 'trail_outline', phase: 'travel', anchor: 'projectile', loop: true, rate: 55, bursts: [], maxParticles: 30,
    lifetime: [0.42, 0.55], speed: [0.05, 0.25], size: [0.36, 0.48], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, -0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.55], [0.25, 1.1], [0.7, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'trail', phase: 'travel', anchor: 'projectile', loop: true, rate: 55, bursts: [], maxParticles: 30,
    lifetime: [0.36, 0.46], speed: [0.05, 0.2], size: [0.28, 0.36], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, -0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [0.7, 1.1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Dust crown: lobes blown out sideways round the hit (outline skirt behind, sand lobes in front).
    id: 'crown_outline', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.5, 0.62], speed: [1.3, 1.8], size: [0.58, 0.7], bursts: [{ time: 0, count: 11 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.12 }, space: 'world', velocity: [-0.25, 0.45, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.2, 1.15], [0.6, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'crown', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.44, 0.54], speed: [1.2, 1.7], size: [0.46, 0.56], bursts: [{ time: 0.01, count: 9 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.1 }, space: 'world', velocity: [-0.25, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.2, 1.15], [0.6, 1.05], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: dust lobes hanging over the hit, sinking slowly, the last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.42, 0.5], speed: [0.1, 0.25], size: [0.5, 0.62], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [-0.1, -0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.05], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Pebbles shed off the tumbling rock, dropping away behind it.
    id: 'pebbles', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 12,
    lifetime: [0.35, 0.45], speed: [0.5, 1.1], size: [0.11, 0.16], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [-0.6, 0.6, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, material: 'rock' },
  },
  {
    // The rock shatters: big angular chunks thrown up out of the hit and falling.
    id: 'chunks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.55, 0.7], speed: [1.8, 2.6], size: [0.22, 0.32], bursts: [{ time: 0, count: 9 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 70, radius: 0.1 }, space: 'world', velocity: [-0.9, 1.8, 0], gravity: 11,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.1], [0.15, 1], [0.85, 0.95], [1, 0]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, material: 'rock' },
  },
  // The rock: outline band then posterised body, one fixed angle per step.
  ...Array.from({ length: SLOTS }, (_, i) => headSlot('head_outline', i)),
  ...Array.from({ length: SLOTS }, (_, i) => headSlot('head', i)),
  {
    // Launch pop: a pale four-point star at the hand as the rock leaves.
    id: 'pop_back', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: 0.1, size: 1.25, rotation: 45, bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'pop', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: 0.1, size: 1.0, rotation: 45, bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Crunch: a wide four-point star over a dark backing star, popping past full size, two or three frames.
    id: 'crunch_back', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: 0.13, size: 2.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'crunch', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: 0.13, size: 1.55, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/boulder',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.35,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: TRAVEL[0] },
    { name: 'travel', start: TRAVEL[0], end: TRAVEL[1] },
    { name: 'impact', start: TRAVEL[1], end: 0.92 },
    { name: 'linger', start: 0.92, end: 1.35 },
  ],
  motion: { kind: 'arc', height: 0.6 },
  defaultElement: 'earth',
  materials: { rock: { nodes: [{ node: 'ramp', input: 'luma', gradient: ROCK_RAMP(EARTH.p) }] } },
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { hitstop: { seconds: 0.06 }, shake: [{ phase: 'impact', amplitude: 0.06, frequency: 20, seconds: 0.2 }] },
});
