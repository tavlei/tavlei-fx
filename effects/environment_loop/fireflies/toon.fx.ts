// environment_loop/fireflies, toon (nature; idle): fireflies scattered through the air, each blinking on its own beat
// while it wanders. A fly is one sprite (textures/toon/orb_halo.png) cut by a ramp into flat bands: a hard light-green
// halo of low alpha (a tint, never a dark disc on light ground), green body, pale green, cream core. A fly snaps on with
// a small scale pop and wanders a curving path (a drift bent by a small gravity, five variants), a short tapering
// light-green trail behind it, then shrinks and goes dark. Tiny specks rise and waver out of the grass, a farther layer
// of small dim flies adds depth, and dew glints pop in the grass below. Each spot fires on its own period and random
// phase, and every period divides the loop period, so the swarm repeats each loop exactly (no seam); intro carriers
// start the same spots in the first period. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml nature ramp, dark to light. */
const N: Palette = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.5;
const LOOP_END = 4.5;
const END = 4.8;
const ORB = { file: 'textures/toon/orb.png' } as const;
/** The orb inside a hard low-alpha halo ring, one sprite (textures/toon/orb_halo.png), so the glow never leaves its fly. */
const ORB_HALO = { file: 'textures/toon/orb_halo.png' } as const;

const white = bandsAt([[0, '#ffffff', 1]]);

/** A fly's blink: snap on with a scale pop, hold, shrink and go dark. */
const BLINK: [number, number][] = [[0, 0], [0.06, 1.35], [0.14, 1], [0.8, 1], [0.9, 0.5], [1, 0]];
/** Far flies: a softer blink, no pop. */
const BLINK_FAR: [number, number][] = [[0, 0], [0.1, 1], [0.85, 1], [1, 0]];

/** Loop period (s). Every fly blinks on a period that divides it, from a fixed spot, so the swarm repeats each loop
 * period exactly (no seam) while the different periods and phases keep the blinking irregular to the eye. */
const PERIOD = LOOP_END - INTRO;
const PERIODS = [PERIOD / 3, PERIOD / 2, PERIOD / 4, PERIOD / 5, PERIOD / 3, PERIOD / 4];

/** Fixed pseudo-random spots round the anchor (a small LCG; art, not a target). */
function spots(n: number, seed: number, rx: number, ry: [number, number], rz: number): [number, number, number, number][] {
  let x = seed;
  const r = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  return Array.from({ length: n }, () => [(r() * 2 - 1) * rx, ry[0] + r() * (ry[1] - ry[0]), (r() * 2 - 1) * rz, r()]);
}
const NEAR = spots(16, 7, 1.25, [-0.75, 0.95], 0.5);
const FAR = spots(8, 23, 1.5, [-0.4, 1.1], 0.3).map(([x, y, z, k]): [number, number, number, number] => [x, y, z - 0.9, k]);

/** An unseen carrier: born at the anchor every `period` s, it moves to its spot and fires a fly there on death. Its
 * life (the travel time) sets the fly's phase. */
const carrier = (id: string, phase: 'intro' | 'loop', [x, y, z, k]: [number, number, number, number], period: number, subs: string[]): Emitter => {
  const life = Math.max(0.1, Math.round(k * period * 60) / 60);
  return {
    id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 4,
    lifetime: life, speed: 0, size: 0.01, rate: phase === 'loop' ? 1 / period : 0,
    bursts: phase === 'loop' ? [] : [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: carry([x, y, z], life),
    colorOverLifetime: hidden,
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  };
};
const hidden = bandsAt([[0, '#ffffff', 0]]);
/** Five drifts `[vx, vy, vz, bend]` (m/s; bend is a gravity, m/s^2, + pulls down, - lifts), about one body width
 * every 2-3 review frames, so neighbours never move as one and each path curves. No noise: the trail emitter must
 * follow its fly exactly. */
const DRIFTS: [number, number, number, number][] = [
  [0.2, 0.16, 0, 0.35], [-0.18, -0.06, 0.05, -0.3], [0.08, 0.2, -0.05, 0.3], [-0.16, 0.12, 0, 0.32], [0.17, -0.1, 0.08, -0.3],
];
const WANDER = { strength: 0.22, frequency: 0.6, scrollSpeed: 0.25, octaves: 1 as const };
const FLY_LIFE = 1.1;
/** The fly with its halo (one sprite), fired on a spot: blinks once while it wanders a curving path. */
const fly = (id: string, [vx, vy, vz, g]: [number, number, number, number]): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 24,
  lifetime: FLY_LIFE, speed: 0, size: 0.36, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [vx, vy, vz], gravity: g,
  colorOverLifetime: white, sizeOverLifetime: BLINK,
  render: { mode: 'billboard', texture: ORB_HALO, blend: 'alpha', intensity: 1, material: 'firefly', order: 2 },
});
/** Its trail: a short tapering ribbon of light green (about two review frames of path) on the same path, behind it. */
const trail = (id: string, d: [number, number, number, number]): Emitter => ({
  ...fly(id, d), size: 0.17,
  colorOverLifetime: bandsAt([[0, N[3], 0.8], [0.5, N[2], 0.8]]),
  trail: { lifetime: 0.7, width: [[0, 1], [0.4, 0.7], [1, 0.1]], colorOverTrail: white, minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
});
const farFly = (id: string): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 12,
  lifetime: 1.3, speed: 0, size: 0.085, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [0.05, 0.06, 0], noise: WANDER,
  colorOverLifetime: white, sizeOverLifetime: BLINK_FAR,
  render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material: 'far', order: 0 },
});
/** Glints in the grass: a dew drop catches the light, a small four-point star that pops and shrinks. */
const glint = (id: string): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 8,
  lifetime: 0.35, speed: 0, size: 0.13, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world',
  colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1]]),
  sizeOverLifetime: [[0, 0], [0.12, 1.3], [0.3, 1], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
});
const GRASS = spots(7, 41, 1.3, [-0.97, -0.88], 0.6);
/** Specks rising out of the grass: a steady stream of tiny pale-green motes drifting up and wavering, dark-rimmed by
 * value (a mid-green body) so they read on light too. */
const specks: Emitter = {
  id: 'specks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
  lifetime: [1.6, 2.0], speed: 0, size: [0.045, 0.06], rate: 7, bursts: [{ time: 0, count: 6 }],
  shape: { type: 'sphere', radius: 1.2 }, space: 'world', velocity: [0, 0.32, 0],
  noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
  colorOverLifetime: bandsAt([[0, N[2], 1], [0.5, N[3], 1], [0.85, N[2], 1]]),
  sizeOverLifetime: [[0, 0], [0.08, 1.2], [0.16, 1], [0.85, 1], [1, 0]],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
};
const v = (i: number) => i % DRIFTS.length;

const emitters: Emitter[] = [
  ...DRIFTS.flatMap((d, i) => [trail(`trail${i}`, d), fly(`fly${i}`, d)]),
  specks,
  farFly('far'),
  glint('glint'),
  // Each spot fires on its own period and random phase (the carrier's travel time); the intro carriers start the same
  // spots in the first period, so the swarm is there from the start without lighting all at once.
  ...NEAR.flatMap((p, i) => (['intro', 'loop'] as const).map((ph) =>
    carrier(`${ph}${i}`, ph, p, PERIODS[i % PERIODS.length]!, [`trail${v(i)}`, `fly${v(i)}`]))),
  ...FAR.flatMap((p, i) => (['intro', 'loop'] as const).map((ph) =>
    carrier(`${ph}_far${i}`, ph, p, PERIODS[(i + 1) % 2]!, ['far']))),
  ...GRASS.map((p, i) => carrier(`grass${i}`, 'loop', p, PERIODS[(i + 2) % PERIODS.length]!, ['glint'])),
];

const grads = Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'environment_loop/fireflies',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: {
    nature: { gradients: grads },
    // Neutral: the flies' bands are multiplied down to a mid grey, so the pale halo and core keep value steps on light.
    neutral: { gradients: { ...grads, ...Object.fromEntries(emitters.filter((e) => /^(fly|trail)/.test(e.id)).map((e) => [e.id, bandsAt([[0, '#7f8894', 1]])])) } },
  },
  materials: {
    // The orb's value cut into hard bands: light-green halo (grey 0, low alpha), green body, pale green, cream core.
    firefly: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[3], 1], [0.15, N[2], 1], [0.5, N[3], 1], [0.72, N[4], 1]]) }] },
    // Far flies: dimmer, no cream core and no near-black rim (a tiny dark dot would read as dirt on a light ground).
    far: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.3, N[2], 1], [0.65, N[3], 1]]) }] },
  },
  emitters,
});
