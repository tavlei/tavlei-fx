// projectile/bubble, toon: a slow floating bubble drifting on a shallow arc from `from` to `to` (damage intensity).
// Anticipation: the bubble is blown at the hand, swelling past full size (scale pop) with a few droplets flicked off.
// Travel: an outlined bubble (dark outline disc, pale rim band, saturated fill) with a near-white crescent shine on its
// upper rim, wobbling in scale as it drifts; a string of small outlined bubbles rises off it and shrinks away. Impact:
// the bubble bursts: a lopsided near-white star pops and shrinks out, outlined crescent shards of the film fly off the
// rim, droplets are thrown up and fall, and outlined lobed puffs are flung out sideways and shrink. Linger: a few
// outlined darker-green puffs (gas or foam) drift up and shrink away. One look, recoloured per element (poison, water).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; there is no
// additive layer. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
/** Outro gas / foam tone per element, light to dark: the element hue at a lower value than the bubble's body. */
const DULL: Record<string, readonly [string, string]> = {
  poison: ['#5f9a1a', '#3c6a12'],
  water: ['#2a70c8', '#1a4a96'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Outlined puffs flung out of the pop and drifting off the linger, each a fixed-velocity pair (shell + body). */
const SPLASH: [number, number, number][] = [[-2.0, 0.9, 0], [2.0, 1.0, 0], [-1.2, 1.9, 0], [1.3, 1.8, 0], [0, 2.3, 0]];
const LINGER: [number, number, number][] = [[-0.35, 0.45, 0], [0.4, 0.5, 0], [0.05, 0.7, 0]];
/** Film shards of the burst bubble: `[angle deg, arc deg, speed, size]`, uneven on purpose (no radial symmetry). */
const SHARDS: [number, number, number, number][] = [
  [28, 62, 3.0, 1.0], [104, 44, 2.4, 0.85], [168, 70, 3.3, 1.1], [236, 40, 2.2, 0.8], [312, 54, 2.8, 0.95],
];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const d = DULL[el]!;
  const g: Record<string, Gradient> = {
    blow_outline: bandsAt([[0, p[0], 1]]),
    blow_rim: bandsAt([[0, p[3], 1]]),
    blow_fill: bandsAt([[0, p[2], 1]]),
    blow_shine: bandsAt([[0, p[4], 1]]),
    blow_drops: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
    trail_shell: bandsAt([[0, p[0], 1]]),
    trail_body: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    head_outline: bandsAt([[0, p[0], 1]]),
    head_rim: bandsAt([[0, p[3], 1]]),
    head_fill: bandsAt([[0, p[2], 1]]),
    head_shine: bandsAt([[0, p[4], 1]]),
    pop_star_outline: bandsAt([[0, p[0], 1]]),
    pop_star: bandsAt([[0, p[4], 1]]),
    pop_drops: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  };
  SPLASH.forEach((_, i) => {
    g[`splash${i}_shell`] = bandsAt([[0, p[0], 1]]);
    g[`splash${i}`] = bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]);
  });
  SHARDS.forEach((_, i) => {
    g[`shard${i}_shell`] = bandsAt([[0, p[0], 1]]);
    g[`shard${i}`] = bandsAt([[0, p[3], 1], [0.45, p[2], 1]]);
  });
  LINGER.forEach((_, i) => {
    g[`linger${i}_shell`] = bandsAt([[0, p[0], 0.9]]);
    g[`linger${i}`] = bandsAt([[0, d[0], 1], [0.5, d[1], 1]]);
  });
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.poison!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

const TRAVEL = 0.9;
/** The wobble: a soft breathing in scale over the flight (the bubble's whole life is one particle per layer). */
const WOBBLE: [number, number][] = [
  [0, 1], [0.07, 1.12], [0.15, 0.88], [0.24, 1.1], [0.31, 0.9], [0.4, 1.13], [0.47, 0.89], [0.57, 1.1], [0.64, 0.88],
  [0.73, 1.12], [0.8, 0.9], [0.89, 1.1], [0.95, 0.94], [1, 1],
];
/** Blown at the hand: swells past full size, then settles (hands over to the travel bubble). */
const BLOW: [number, number][] = [[0, 0.15], [0.55, 1.18], [0.8, 0.95], [1, 1]];
const SIZES = { outline: 0.8, rim: 0.72, fill: 0.58, shine: 0.58 };
const SHINE = { procedural: 'crescent' as const, radius: 0.36, width: 0.14, arc: 100, segments: 20 };

const bubble = (prefix: 'blow' | 'head', phase: 'anticipation' | 'travel', anchor: 'source' | 'projectile',
  life: number, curve: [number, number][]): Emitter[] => {
  const base = { phase, anchor, ...once(), lifetime: life, shape: { type: 'point' as const }, space: 'local' as const,
    colorOverLifetime: [], sizeOverLifetime: curve };
  return [
    { id: `${prefix}_outline`, ...base, size: SIZES.outline, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
    { id: `${prefix}_rim`, ...base, size: SIZES.rim, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
    { id: `${prefix}_fill`, ...base, size: SIZES.fill, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
    // Shine: a thin tapered arc inside the upper-left rim (a crescent mesh turned to face the camera).
    { id: `${prefix}_shine`, ...base, size: SIZES.shine, rotation3d: [90, 135, 0],
      render: { mode: 'mesh', mesh: SHINE, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 } },
  ];
};

const puffPair = (id: string, phase: 'impact' | 'linger', v: [number, number, number], life: number, size: number,
  curve: [number, number][], time: number): Emitter[] => [
  {
    id: `${id}_shell`, phase, anchor: 'target', ...once(time), lifetime: life, size: size * 1.22, rotation: 20,
    shape: { type: 'point' }, space: 'world', velocity: v, colorOverLifetime: [], sizeOverLifetime: curve,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id, phase, anchor: 'target', ...once(time), lifetime: life, size, rotation: 20,
    shape: { type: 'point' }, space: 'world', velocity: v, colorOverLifetime: [], sizeOverLifetime: curve,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

const SPLASH_SIZE: [number, number][] = [[0, 0.4], [0.2, 1.1], [0.55, 0.9], [1, 0]];
const LINGER_SIZE: [number, number][] = [[0, 0.3], [0.25, 1], [0.55, 0.85], [1, 0]];
const STAR_SIZE: [number, number][] = [[0, 0.7], [0.3, 1.2], [0.6, 0.85], [1, 0]];
const SHARD_SIZE: [number, number][] = [[0, 1], [0.55, 1.05], [1, 0]];

/** A crescent shard of the film flung out from the rim (the crescent mesh sits on the bubble's rim at its angle); its
 * shell is a crescent reaching 0.05 past the body's outer edge and 0.05 inside its inner edge. */
const shardPair = ([ang, arc, speed, k]: [number, number, number, number], i: number): Emitter[] => {
  const r = (ang * Math.PI) / 180;
  const base = { phase: 'impact' as const, anchor: 'target' as const, ...once(), lifetime: 0.3, size: 0.95 * k,
    shape: { type: 'point' as const }, space: 'world' as const, gravity: 5, colorOverLifetime: [],
    velocity: [Math.cos(r) * speed, Math.sin(r) * speed + 0.6, 0] as [number, number, number], sizeOverLifetime: SHARD_SIZE,
    rotation3d: [90, ang, 0] as [number, number, number] };
  return [
    { id: `shard${i}_shell`, ...base, render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 0.47, width: 0.26,
      arc: arc + 14, segments: 20 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 2 } },
    { id: `shard${i}`, ...base, render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 0.42, width: 0.16,
      arc, segments: 20 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 3 } },
  ];
};

// Draw order: order 0 holds the trail bubbles (discs), the puffs and the drops; order 1 the bubble itself (discs, then
// its crescent shine); order 2-3 the pop (shard and star outlines, then their bodies) over the last puffs.
const emitters: Emitter[] = [
  ...LINGER.flatMap((v, i) => puffPair(`linger${i}`, 'linger', v, 0.28, 0.4, LINGER_SIZE, i * 0.03)),
  ...SPLASH.flatMap((v, i) => puffPair(`splash${i}`, 'impact', v, 0.3, 0.3, SPLASH_SIZE, 0.01)),
  {
    // Trail: small bubbles rising off the big one, shrinking away; each a dark shell with a pale body (birth sub).
    id: 'trail_shell', phase: 'travel', anchor: 'projectile', loop: true, rate: 16, bursts: [], maxParticles: 12,
    lifetime: 0.5, speed: 0, size: 0.16, shape: { type: 'sphere', radius: 0.22 }, space: 'world',
    velocity: [0, 0.35, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.85], [1, 0]],
    subEmitters: [{ trigger: 'birth', emitter: 'trail_body' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'trail_body', sub: true, anchor: 'projectile', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 12,
    lifetime: 0.5, speed: 0, size: 0.11, shape: { type: 'point' }, space: 'world',
    velocity: [0, 0.35, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Droplets flicked off the bubble as it is blown.
    id: 'blow_drops', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.18, 0.24], speed: [1.4, 2.2], size: [0.07, 0.1], bursts: [{ time: 0.08, count: 5 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pop droplets thrown up and out, falling.
    id: 'pop_drops', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.3, 0.42], speed: [2.4, 3.4], size: [0.08, 0.12], bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.2, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...bubble('blow', 'anticipation', 'source', 0.27, BLOW),
  ...bubble('head', 'travel', 'projectile', TRAVEL, WOBBLE),
  ...SHARDS.flatMap(shardPair),
  {
    // Pop: a lopsided near-white star bursts out of the bubble's last instant and shrinks out (outline star under it).
    id: 'pop_star_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.13, size: 0.98, rotation: 14, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: STAR_SIZE,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'pop_star', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.13, size: 0.72, rotation: 14, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: STAR_SIZE,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/bubble',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.7,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.25 },
    { name: 'travel', start: 0.25, end: 0.25 + TRAVEL },
    { name: 'impact', start: 0.25 + TRAVEL, end: 1.35 },
    { name: 'linger', start: 1.35, end: 1.7 },
  ],
  motion: { kind: 'arc', height: 0.3 },
  defaultElement: 'poison',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
