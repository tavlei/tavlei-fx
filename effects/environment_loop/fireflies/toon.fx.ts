// environment_loop/fireflies, toon (nature; idle): fireflies scattered through the air, each one blinking on and off on
// its own beat. A fly is a hard-edged orb (textures/toon/orb.png) cut by a ramp into flat bands: dark green outline,
// green body, pale green, cream core, so it reads on dark and light backgrounds with no soft fringe. A fly snaps on with
// a scale pop, holds, shrinks and goes dark; about half are dark at any moment. A second, farther layer of small dim
// flies adds depth, and a flickering light sits under the swarm. Each fly blinks at a fixed spot on its own period, and
// every period divides the loop period, so the swarm repeats each loop exactly (no seam); intro carriers light every
// spot at once, so the swarm is there from the first frame. Numbers are art, tuned by eye on the
// factory renders; none is a target.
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

/** Light flicker over the loop phase (0..1): uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1], [0.1, 0.8], [0.2, 1.1], [0.32, 0.85], [0.45, 1.05], [0.55, 0.75], [0.68, 1.1], [0.8, 0.9], [0.9, 1.05], [1, 1],
];

const white = bandsAt([[0, '#ffffff', 1]]);

/** A fly's blink: snap on with a scale pop, hold, shrink and go dark. */
const BLINK: [number, number][] = [[0, 0], [0.06, 1.7], [0.16, 1], [0.8, 1], [0.9, 0.5], [1, 0]];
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
const carrier = (id: string, phase: 'intro' | 'loop', [x, y, z, k]: [number, number, number, number], period: number, sub: string): Emitter => {
  const life = Math.max(0.1, Math.round(k * period * 60) / 60);
  return {
    id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 4,
    lifetime: life, speed: 0, size: 0.01, rate: phase === 'loop' ? 1 / period : 0,
    bursts: phase === 'loop' ? [] : [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: carry([x, y, z], life),
    colorOverLifetime: hidden,
    subEmitters: [{ trigger: 'death', emitter: sub }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  };
};
const hidden = bandsAt([[0, '#ffffff', 0]]);
/** The fly itself, fired on a spot: blinks once, drifting a little (three drifts, so neighbours do not move as one). */
const fly = (id: string, drift: [number, number, number]): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 24,
  lifetime: 0.75, speed: 0, size: 0.19, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: drift,
  colorOverLifetime: white, sizeOverLifetime: BLINK,
  render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material: 'firefly', order: 1 },
});
const farFly = (id: string): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 12,
  lifetime: 1.1, speed: 0, size: 0.085, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [0, 0.05, 0],
  colorOverLifetime: white, sizeOverLifetime: BLINK_FAR,
  render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material: 'far', order: 0 },
});
const DRIFTS: [number, number, number][] = [[0.12, 0.1, 0], [-0.1, 0.12, 0], [0.02, 0.15, 0]];
const flyId = (i: number) => `fly${i % DRIFTS.length}`;

const emitters: Emitter[] = [
  ...DRIFTS.map((d, i) => fly(`fly${i}`, d)),
  farFly('far'),
  // Intro: every spot fires once straight away, so the swarm is lit from the first frame.
  ...NEAR.map((p, i) => carrier(`in${i}`, 'intro', [p[0], p[1], p[2], p[3] * 0.15], PERIODS[i % PERIODS.length]!, flyId(i))),
  ...NEAR.map((p, i) => carrier(`near${i}`, 'loop', p, PERIODS[i % PERIODS.length]!, flyId(i))),
  ...FAR.map((p, i) => carrier(`far${i}`, 'loop', p, PERIODS[(i + 1) % 2]!, 'far')),
  ...FAR.map((p, i) => carrier(`in_far${i}`, 'intro', [p[0], p[1], p[2], p[3] * 0.15], PERIODS[(i + 1) % 2]!, 'far')),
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
    // The orb's value (white centre, black rim) cut into hard bands: dark outline, green body, pale green, cream core.
    firefly: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[0], 1], [0.1, N[2], 1], [0.4, N[3], 1], [0.65, N[4], 1]]) }] },
    // Far flies: dimmer, no cream core and no near-black rim (a tiny dark dot would read as dirt on a light ground).
    far: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.3, N[2], 1], [0.65, N[3], 1]]) }] },
  },
  emitters,
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 1]], range: 3 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 3 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1], [1, 0]], range: 3 },
  ],
});
