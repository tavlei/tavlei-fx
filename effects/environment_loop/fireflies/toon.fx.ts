// environment_loop/fireflies, toon (nature; idle): fireflies scattered through the air, each blinking on its own beat
// while it wanders. A fly is a hard-edged orb (textures/toon/orb.png) cut by a ramp into flat bands: green body, pale
// green, cream core, inside a hard-edged pale halo of low alpha (no black outline, no soft fringe). A fly snaps on with
// a small scale pop, drifts on one of five slow paths, shrinks and goes dark. A farther layer of small dim
// flies adds depth, and dew glints pop in the grass below. Each spot fires on its own period and random phase, and every
// period divides the loop period, so the swarm repeats each loop exactly (no seam); intro carriers start the same spots
// in the first period. Numbers are art, tuned by eye on the factory renders; none is a target.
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
/** Five wandering drifts (m/s), so neighbours never move as one (no noise: it would pull a fly off its halo). */
const DRIFTS: [number, number, number][] = [[0.22, 0.08, 0], [-0.2, 0.12, 0.05], [0.06, 0.2, -0.05], [-0.12, -0.1, 0], [0.16, -0.06, 0.08]];
const WANDER = { strength: 0.22, frequency: 0.6, scrollSpeed: 0.25, octaves: 1 as const };
const FLY_LIFE = 1.1;
/** The fly itself, fired on a spot: blinks once while it wanders. */
const fly = (id: string, drift: [number, number, number]): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 24,
  lifetime: FLY_LIFE, speed: 0, size: 0.19, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: drift,
  colorOverLifetime: white, sizeOverLifetime: BLINK,
  render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material: 'firefly', order: 2 },
});
/** Its halo: a hard-edged disc of low alpha on the same path (fired with the fly), a flat glow band, no soft falloff. */
const halo = (id: string, drift: [number, number, number]): Emitter => ({
  ...fly(id, drift), size: 0.3,
  colorOverLifetime: bandsAt([[0, N[1], 0.45]]),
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
const v = (i: number) => i % DRIFTS.length;

const emitters: Emitter[] = [
  ...DRIFTS.flatMap((d, i) => [halo(`halo${i}`, d), fly(`fly${i}`, d)]),
  farFly('far'),
  glint('glint'),
  // Each spot fires on its own period and random phase (the carrier's travel time); the intro carriers start the same
  // spots in the first period, so the swarm is there from the start without lighting all at once.
  ...NEAR.flatMap((p, i) => (['intro', 'loop'] as const).map((ph) =>
    carrier(`${ph}${i}`, ph, p, PERIODS[i % PERIODS.length]!, [`halo${v(i)}`, `fly${v(i)}`]))),
  ...FAR.flatMap((p, i) => (['intro', 'loop'] as const).map((ph) =>
    carrier(`${ph}_far${i}`, ph, p, PERIODS[(i + 1) % 2]!, ['far']))),
  ...GRASS.map((p, i) => carrier(`grass${i}`, 'loop', p, PERIODS[(i + 2) % PERIODS.length]!, ['glint'])),
];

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
  elements: { nature: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  materials: {
    // The orb's value (white centre, dark rim) cut into hard bands: green body, pale green, cream core; no black outline.
    firefly: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[2], 1], [0.38, N[3], 1], [0.64, N[4], 1]]) }] },
    // Far flies: dimmer, no cream core and no near-black rim (a tiny dark dot would read as dirt on a light ground).
    far: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.3, N[2], 1], [0.65, N[3], 1]]) }] },
  },
  emitters,
});
