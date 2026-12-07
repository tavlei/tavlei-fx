// projectile/spit, toon: a wet glob spat on an arc from `from` to `to` (damage intensity). Anticipation: a cheek-puff
// at the mouth, an outlined round glob swelling past full size, with a fine spray flicked forward. Travel: an outlined
// round glob (dark outline disc, saturated body, a near-white wet shine arc) with a stringy tail: a chain of outlined beads left
// hanging on the arc that taper and shrink out, and drips falling off it as teardrops. Impact: a lopsided splat smeared
// forward along the travel direction: uneven outlined blobs of different sizes spread off-centre under one shared
// outline (shells drawn under all bodies), a small near-white wet heart sits forward of centre, a few uneven drips
// fall off it and a spray of droplets is thrown up. Linger: a few outlined darker-green puffs drift up and shrink.
// One look, recoloured per element (poison, water).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; there is no
// additive layer. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
/** Outro gas / foam tone per element, light to dark: the element hue at a lower value than the glob's body. */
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

/**
 * Splat blobs in the aimed frame (+X = travel direction): `[x, y, size, life]`, placed off the hit point by a one-step
 * carrier, then sliding on outward slowly (blob 0, the main body, spawns on the hit point itself and slides forward). A lumpy mass smeared forward (a chain of shrinking blobs along +X), with
 * odd-sized blobs off to the sides and one behind. Uneven on purpose: no radial symmetry. Blob 0 is the main body.
 */
const BLOBS: [number, number, number, number][] = [
  [0, 0, 0.8, 0.3], [0.42, -0.05, 0.5, 0.27], [0.72, -0.1, 0.32, 0.24], [0.94, -0.13, 0.2, 0.21],
  [0.3, 0.2, 0.34, 0.25], [-0.3, 0.06, 0.26, 0.22], [0.2, -0.24, 0.44, 0.26],
];
/** Drips falling off the splat, uneven teardrops: `[vx, vy, size]` in the aimed frame. */
const DRIPS: [number, number, number][] = [[0.6, 1.4, 0.13], [1.8, 0.9, 0.1], [-0.4, 1.0, 0.09], [1.2, 2.0, 0.11]];
const SHELL = 0.15;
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
    splat_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
  DRIPS.forEach((_, i) => {
    g[`splat_drip${i}`] = bandsAt([[0, p[3], 1], [0.4, p[2], 1]]);
  });
  BLOBS.forEach((_, i) => {
    if (i > 0) g[`blob${i}_carrier`] = bandsAt([[0, p[0], 0]]);
    g[`blob${i}_shell`] = bandsAt([[0, p[0], 1]]);
    g[`blob${i}`] = bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.8, p[1], 1]]);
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
const LINGER_SIZE: [number, number][] = [[0, 0.3], [0.25, 1], [0.55, 0.85], [1, 0]];
const BLOB_SIZE: [number, number][] = [[0, 0.5], [0.15, 1.15], [0.45, 1], [0.72, 0.9], [1, 0]];
/** Tail beads taper to about half size (no 1-2 px dots), then shrink out over the last few frames. */
const BEAD_SIZE: [number, number][] = [[0, 1], [0.5, 0.62], [0.82, 0.5], [1, 0]];

/** The carrier's lifetime: two simulation steps (the shortest that moves), so the side blobs land off-centre at once. */
const CL = 2 / 60;
/** Blob 0 also emits the wet heart, a small near-white disc forward-up of the main body's centre. */
const HOT_AT: [number, number, number] = [0.22, 0.1, 0];

/**
 * A splat blob: an unseen carrier steps it off the hit point, then an outlined disc (shell under every body, so the blobs
 * share one outline) slides on outward and shrinks out.
 */
const blob = ([x, y, size, life]: [number, number, number, number], i: number): Emitter[] => {
  const len = Math.hypot(x, y);
  const drift: [number, number, number] = len ? [(x / len) * 0.6, (y / len) * 0.6 - 0.2, 0] : [0.5, -0.1, 0];
  const at = { anchor: 'target' as const, aim: true, space: 'world' as const, shape: { type: 'point' as const },
    colorOverLifetime: [] };
  // Blob 0 is emitted directly at the hit (no carrier), the others through their carrier's death.
  const direct = len === 0;
  const sub = { ...at, ...(direct ? { phase: 'impact' as const } : { sub: true }), loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0, lifetime: life, velocity: drift, sizeOverLifetime: BLOB_SIZE };
  const subs = [`blob${i}_shell`, `blob${i}`];
  const out: Emitter[] = direct ? [] : [
    { id: `blob${i}_carrier`, phase: 'impact', ...at, ...once(), lifetime: CL, size: 0.01, velocity: carry([x, y, 0], CL),
      subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  ];
  out.push(
    { id: `blob${i}_shell`, ...sub, size: size + SHELL,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
    { id: `blob${i}`, ...sub, size, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 } },
  );
  if (direct) {
    out.push({
      // Wet heart: the brightest value, riding forward-up on the main body, gone first.
      id: 'splat_hot', ...sub, lifetime: 0.14, size: 0.26,
      velocity: [drift[0] + (HOT_AT[0] - x) / 0.14, drift[1] + (HOT_AT[1] - y) / 0.14, 0],
      sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.6, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
    });
  }
  return out;
};

// Draw order: order 0 holds the linger puffs, the tail beads, the drips and drops; order 1 the glob, the wind-up and
// the splat's shells; order 2 the splat's bodies and drips; order 3 its wet heart.
const emitters: Emitter[] = [
  ...LINGER.flatMap((v, i) => puffPair(`linger${i}`, 'linger', v, 0.28, 0.38, LINGER_SIZE, i * 0.03)),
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
  ...BLOBS.flatMap(blob),
  ...DRIPS.map(([vx, vy, size], i): Emitter => ({
    // Drips sagging off the splat as teardrops, each its own speed and size.
    id: `splat_drip${i}`, phase: 'impact', anchor: 'target', aim: true, ...once(0.02),
    lifetime: 0.34, size, shape: { type: 'point' }, space: 'world', velocity: [vx, vy, 0], gravity: 9,
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.2, 1], [0.75, 0.95], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  })),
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
