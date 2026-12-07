// explosion/gas, toon: a toxic blast on the ground (poison, damage intensity). Anticipation: a sickly green bubble
// swells out of the ground and wobbles. Impact: the bubble pops in a green-white six-ray flash over a dark green
// backing star and a fat shock ring snaps out over a few frames. Hold: a rolling gas cloud boils out of the burst: lobed
// puffs in three flat bands (dark green outline puffs, a saturated green body, pale lime crowns on top) thrown low and
// flat along the ground and churning upward, so the cloud is wide and low, not a fireball column. Bubbles rise out of
// the cloud and pop; heavy drips are flung out and fall. Linger and dissipation: the cloud keeps rolling and greys to a
// low, duller green; it outlives every other layer and is the last to go.
// Light-background read: every layer is alpha-blended flat bands with the dark green outline band outermost; the only
// additive layer is a low glow under the flash. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light, plus the gas's own duller outro ramp (dark, mid, light). */
const RAMPS: Record<string, { p: Palette; dull: readonly [string, string, string] }> = {
  poison: { p: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'], dull: ['#35561c', '#5f8a34', '#94b65a'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, dull }: { p: Palette; dull: readonly [string, string, string] }): Record<string, Gradient> => ({
  swell_outline: bandsAt([[0, p[1], 1]]),
  swell: bandsAt([[0, p[2], 1], [0.55, p[3], 1]]),
  cloud_outline: bandsAt([[0, p[1], 1], [0.45, dull[0], 1], [0.85, dull[0], 0.9]]),
  cloud: bandsAt([[0, p[3], 1], [0.08, p[2], 1], [0.45, dull[1], 1], [0.85, dull[1], 0.9]]),
  cloud_top: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.4, dull[2], 1], [0.75, dull[2], 0.7]]),
  roll_outline: bandsAt([[0, p[1], 1], [0.5, dull[0], 1], [0.85, dull[0], 0.85]]),
  roll: bandsAt([[0, p[3], 1], [0.1, p[2], 1], [0.5, dull[1], 1], [0.85, dull[1], 0.85]]),
  glow: [{ t: 0, color: p[3], a: 0.25 }, { t: 1, color: p[2], a: 0 }],
  ring_outline: bandsAt([[0, p[0], 1], [0.4, p[0], 0.7], [0.7, p[0], 0.35]]),
  ring: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.7]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
  drips: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 1]]),
  bubble_fill: bandsAt([[0, p[3], 0.85], [0.6, p[2], 0.85]]),
  bubble: bandsAt([[0, p[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.poison!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const baseId = (id: string) => id.replace(/_\d+$/, '');

/** Impact time: the swell pops here. */
const T = 0.26;
const DURATION = 2.6;
/** The swell rises out of the ground to the pop point and fires the burst layers there on its death. */
const POP_V = carry([0, 0.55, 0], T);
const BURST = [...Array.from({ length: 8 }, (_, i) => `roll_outline_${i}`), ...Array.from({ length: 8 }, (_, i) => `roll_${i}`), 'cloud_outline', 'cloud', 'cloud_top', 'glow', 'ring_outline', 'ring', 'drips', 'flash_back', 'flash'].map((emitter) => ({ trigger: 'death' as const, emitter }));

/** Flat fan: `n` copies of an emitter thrown along their own horizontal direction (a ring flat on the ground). */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });

/** Bubbles: fixed paths (no randomness), so the dark ring and its pale fill move as one. [x, z, vy, time, size]. */
const BUBBLES: [number, number, number, number, number][] = [
  [-0.7, 0.2, 0.9, 0.45, 0.34], [0.55, 0.3, 1.05, 0.6, 0.28], [-0.15, 0.4, 1.2, 0.8, 0.36], [0.95, -0.1, 0.8, 1.0, 0.26],
  [-1.05, 0.0, 0.85, 1.15, 0.27], [0.25, 0.2, 1.0, 1.35, 0.3],
];
const bubble = (layer: 'bubble_fill' | 'bubble', texture: 'disc' | 'ring_hard'): Emitter[] =>
  BUBBLES.map(([x, z, vy, t, s], i) => ({
    id: `${layer}_${i}`, phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.55, size: s, bursts: [{ time: t - T + 0.0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [x * 0.25, vy, z * 0.1], colorOverLifetime: [],
    // rides up from inside the cloud, wobbles (squash), swells and pops
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.5, 0.9], [0.8, 1.15], [0.9, 1.3], [1, 0]],
    render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order: 1 },
  }));
// The bubble paths start at the cloud: spawn x offset comes from a short sideways drift, so give each a start point.
const placeBubbles = (es: Emitter[]): Emitter[] =>
  es.map((e, i) => ({ ...e, velocity: [BUBBLES[i]![0] * 0.9, BUBBLES[i]![2], 0] as [number, number, number] }));

// Draw order (order 0, back to front): rolling skirt outline then body, cloud outline, cloud body, cloud crowns, glow,
// shock ring, drips, flash; order 1 the bubbles over the cloud.
const emitters: Emitter[] = [
  // Anticipation: a green bubble swells out of the ground and wobbles, then pops into the flash.
  {
    id: 'swell_outline', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: T, size: 0.95, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: POP_V, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.45, 0.75], [0.6, 0.65], [0.8, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'swell', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: T, size: 0.8, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: POP_V, colorOverLifetime: [], subEmitters: BURST,
    sizeOverLifetime: [[0, 0.15], [0.45, 0.75], [0.6, 0.65], [0.8, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Rolling skirt: puffs thrown flat along the ground in a ring, rolling out and slowing; the cloud's wide foot.
  ...fan({
    id: 'roll_outline', sub: true, anchor: 'target', ...once, maxParticles: 2,
    lifetime: [1.7, 1.9], speed: [0, 0.1], size: [0.62, 0.72], bursts: [{ time: 0, count: 1 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, -0.15, 0], colorOverLifetime: [],
    noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.6, 1.2], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, 8, 1.0, 0.5),
  ...fan({
    id: 'roll', sub: true, anchor: 'target', ...once, maxParticles: 2,
    lifetime: [1.55, 1.7], speed: [0, 0.1], size: [0.5, 0.58], bursts: [{ time: 0, count: 1 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, -0.1, 0], colorOverLifetime: [],
    noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.6, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, 8, 0.95, 0.5),
  {
    // Cloud, outline band: big dark lobes boiling out and rolling up; the cloud's silhouette, the last layer to go.
    id: 'cloud_outline', sub: true, anchor: 'target', ...once, maxParticles: 14,
    lifetime: [2.0, 2.2], speed: [0.25, 0.5], size: [1.0, 1.2], bursts: [{ time: 0, count: 12 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 0.12, 0],
    noise: { strength: 0.3, frequency: 0.7, scrollSpeed: 0.35, octaves: 1 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.1, 1.1], [0.25, 1], [0.75, 1.3], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Cloud body: saturated green lobes inside the outline, a hot lime pop at birth.
    id: 'cloud', sub: true, anchor: 'target', ...once, maxParticles: 12,
    lifetime: [1.85, 2.0], speed: [0.2, 0.42], size: [0.8, 0.95], bursts: [{ time: 0, count: 10 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.18, 0],
    noise: { strength: 0.3, frequency: 0.7, scrollSpeed: 0.35, octaves: 1 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.1, 1.1], [0.25, 1], [0.75, 1.25], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Crowns: pale lime lobes riding the top of the cloud (the lit band), dying before the body.
    id: 'cloud_top', sub: true, anchor: 'target', ...once, maxParticles: 8,
    lifetime: [1.2, 1.4], speed: [0.15, 0.35], size: [0.55, 0.68], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 0.45, 0],
    noise: { strength: 0.3, frequency: 0.7, scrollSpeed: 0.35, octaves: 1 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.12, 1.1], [0.3, 1], [0.75, 0.9], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow under the flash: additive, smaller than the cloud, gone in a few frames.
    id: 'glow', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 2.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Shock ring: fat, snaps out over a few frames, before the cloud reaches full size.
    id: 'ring_outline', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.28, size: 2.8, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.28, size: 2.64, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Drips: heavy toxic drops flung out of the pop, stretched along their fall, splatting on the ground.
    id: 'drips', sub: true, anchor: 'target', ...once, maxParticles: 14,
    lifetime: [0.7, 0.9], speed: [2.2, 3.2], size: [0.11, 0.15], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'cone', angle: 55, radius: 0.15 }, space: 'world', velocity: [0, 1.2, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.15, dampen: 0.7, lifetimeLoss: 0.5 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.75, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a six-ray star over a darker backing star, near white for one or two frames only (the brightest frame).
    id: 'flash_back', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.14, size: 2.5, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.14, size: 2.1, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  // Bubbles rising out of the cloud and popping (pale fill under a dark ring).
  ...placeBubbles(bubble('bubble_fill', 'disc')),
  ...placeBubbles(bubble('bubble', 'ring_hard')),
];

export default defineEffect({
  id: 'explosion/gas',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.55 },
    { name: 'hold', start: 0.55, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.9 },
    { name: 'dissipation', start: 1.9, end: DURATION },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 18, seconds: 0.14 }] },
});
