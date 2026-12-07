// projectile/spit, toon: a wet glob spat on an arc from `from` to `to` (damage intensity). Anticipation: a cheek-puff
// at the mouth, an outlined round glob swelling past full size, with a fine spray flicked forward. Travel: an outlined
// round glob (dark outline disc, saturated body, a near-white wet shine arc) with a stringy tail: a chain of outlined beads left
// hanging on the arc that shrink away to a thread, and drips falling off it as teardrops. Impact: a splat: an outlined
// lobed glob pops wide round a near-white heart and shrinks, outlined gobs are flung out sideways and sag, and a
// fountain of droplets is thrown up and falls. Linger: a few outlined dull puffs (gas or foam) drift up and shrink.
// One look, recoloured per element (poison, water).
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
/** Dull gas / foam tone per element, light to dark (low saturation outro). */
const DULL: Record<string, readonly [string, string]> = {
  poison: ['#8a9a6e', '#4d5a3c'],
  water: ['#9cb4c8', '#52687c'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Gobs flung out of the splat and puffs drifting off the linger, each a fixed-velocity pair (shell + body). */
const GOBS: [number, number, number][] = [[-2.4, 1.4, 0], [2.4, 1.5, 0], [-1.3, 2.4, 0], [1.4, 2.3, 0]];
const LINGER: [number, number, number][] = [[-0.4, 0.45, 0], [0.45, 0.5, 0], [0, 0.7, 0]];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const d = DULL[el]!;
  const g: Record<string, Gradient> = {
    swell_outline: bandsAt([[0, p[0], 1]]),
    swell: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    spray: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
    bead_shell: bandsAt([[0, p[0], 1]]),
    bead: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    drips: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    glob_outline: bandsAt([[0, p[0], 1]]),
    glob: bandsAt([[0, p[2], 1]]),
    glob_hot: bandsAt([[0, p[4], 1]]),
    splash_drops: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    splat_outline: bandsAt([[0, p[0], 1]]),
    splat: bandsAt([[0, p[2], 1]]),
    splat_hot: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  };
  GOBS.forEach((_, i) => {
    g[`gob${i}_shell`] = bandsAt([[0, p[0], 1]]);
    g[`gob${i}`] = bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]);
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
/** Riding the glob, re-spawned every other frame. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 30, bursts: [],
  maxParticles: 4, lifetime: 0.05, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

const puffPair = (id: string, phase: 'impact' | 'linger', v: [number, number, number], life: number, size: number,
  curve: [number, number][], time: number, gravity = 0): Emitter[] => [
  {
    id: `${id}_shell`, phase, anchor: 'target', ...once(time), lifetime: life, size: size * 1.24, rotation: 30,
    shape: { type: 'point' }, space: 'world', velocity: v, gravity, colorOverLifetime: [], sizeOverLifetime: curve,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id, phase, anchor: 'target', ...once(time), lifetime: life, size, rotation: 30,
    shape: { type: 'point' }, space: 'world', velocity: v, gravity, colorOverLifetime: [], sizeOverLifetime: curve,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

const SHINE = { procedural: 'crescent' as const, radius: 0.34, width: 0.13, arc: 100, segments: 20 };
const GOB_SIZE: [number, number][] = [[0, 0.5], [0.2, 1.1], [0.5, 0.9], [1, 0.1]];
const LINGER_SIZE: [number, number][] = [[0, 0.3], [0.25, 1], [0.6, 0.85], [1, 0.1]];
const SPLAT_SIZE: [number, number][] = [[0, 0.5], [0.15, 1.2], [0.45, 1], [1, 0.15]];
const BEAD_SIZE: [number, number][] = [[0, 1], [0.5, 0.6], [1, 0]];

// Draw order: order 0 holds the linger puffs, the tail beads, the drips and drops; order 1 the glob, the wind-up and
// the splat over them.
const emitters: Emitter[] = [
  ...LINGER.flatMap((v, i) => puffPair(`linger${i}`, 'linger', v, 0.36, 0.4, LINGER_SIZE, i * 0.04)),
  {
    // Stringy tail: beads left hanging on the arc, a dark shell bead and a body bead spawned together, shrinking to a thread.
    id: 'bead_shell', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 24,
    lifetime: 0.3, speed: 0, size: 0.26, shape: { type: 'point' }, space: 'world', velocity: [0, -0.3, 0],
    colorOverLifetime: [], sizeOverLifetime: BEAD_SIZE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'bead', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 24,
    lifetime: 0.3, speed: 0, size: 0.18, shape: { type: 'point' }, space: 'world', velocity: [0, -0.3, 0],
    colorOverLifetime: [], sizeOverLifetime: BEAD_SIZE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Drips falling off the glob as teardrops.
    id: 'drips', phase: 'travel', anchor: 'projectile', loop: true, rate: 18, bursts: [], maxParticles: 10,
    lifetime: [0.24, 0.32], speed: [0.2, 0.5], size: [0.08, 0.11], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', gravity: 9, colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.75, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Fine spray flicked forward off the mouth as it spits.
    id: 'spray', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.14, 0.2], speed: [2.2, 3.2], size: [0.06, 0.09], bursts: [{ time: 0.1, count: 6 }],
    shape: { type: 'cone', angle: 30, radius: 0.08 }, space: 'world', velocity: [1.5, 0.4, 0], gravity: 6,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Splash: droplets thrown up out of the splat, falling.
    id: 'splash_drops', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.3, 0.4], speed: [2.4, 3.4], size: [0.08, 0.12], bursts: [{ time: 0.01, count: 10 }],
    shape: { type: 'cone', angle: 55, radius: 0.1 }, space: 'world', gravity: 10, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The glob: an outlined round body riding the arc, with a wet shine arc (below).
    id: 'glob_outline', ...head, size: 0.6,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'glob', ...head, size: 0.49,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Wind-up at the mouth: an outlined glob swells past full size and is spat.
    id: 'swell_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.17, size: 0.6, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.6, 1.25], [0.8, 0.95], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'swell', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.17, size: 0.49, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.6, 1.25], [0.8, 0.95], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Wet shine: a thin tapered arc inside the upper-left edge (a crescent mesh turned to face the camera).
    id: 'glob_hot', ...head, size: 0.49, rotation3d: [90, 135, 0],
    render: { mode: 'mesh', mesh: SHINE, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  },
  ...GOBS.flatMap((v, i) => puffPair(`gob${i}`, 'impact', v, 0.3, 0.26, GOB_SIZE, 0.01, 8)),
  {
    // Splat: a fat lobed glob (outline, body, near-white heart) popping past full size, then shrinking away.
    id: 'splat_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.22, size: 1.5, rotation: 25, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: SPLAT_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'splat', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.22, size: 1.27, rotation: 25, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: SPLAT_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'splat_hot', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.15, size: 0.98, rotation: 25, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.9], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/spit',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'travel', start: 0.16, end: 0.66 },
    { name: 'impact', start: 0.66, end: 0.86 },
    { name: 'linger', start: 0.86, end: 1.2 },
  ],
  motion: { kind: 'arc', height: 0.7 },
  defaultElement: 'poison',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
