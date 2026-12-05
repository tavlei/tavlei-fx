import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Quake reach (m): ring_hard's outer edge sits at 0.9 of the half size. */
const R = 1.8;
const ringSize = (r: number) => (2 * r) / 0.9;
/** Three tremors after the slam (s, from the impact phase start). */
const BEATS = [0, 0.2, 0.4];
/** Per wave: start (s), reach (m), lifetime (s). */
const WAVES: [number, number, number][] = [[0, R, 0.55], [0.2, R * 0.8, 0.5], [0.4, R * 0.62, 0.45]];

// ground_slam/quake, toon: a slam that shakes the ground in three tremors. Anticipation: a dark dent pulls in.
// Impact: a star flash, then three ground waves roll out one after another (each a bright ring over a dark backing
// ring, each smaller and darker than the one before), and on every beat rocks hop up all over the area and dust puffs
// pop on the ground. A dark crack star stays under it and fades last. Strong camera shake. Elevated rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'crack', phase: 'impact', lifetime: 1.25, size: 3, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[0], 0.85], [0.6, p[0], 0.55], [0.85, p[0], 0.2]]),
    sizeOverLifetime: [[0, 0.2], [0.06, 1.05], [0.12, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'dent', phase: 'anticipation', lifetime: 0.15, size: 1.4,
    colorOverLifetime: bandsAt([[0, p[0], 0.5], [0.5, p[0], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0.35]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Three ground waves, one per beat; each wave is a dark backing ring under a bright ring, and each is smaller, thinner
  // in value and shorter-lived than the one before.
  ...WAVES.flatMap(([at, reach, life], i): Emitter[] => [
    em({
      id: `wave${i + 1}_back`, phase: 'impact', lifetime: life, size: ringSize(reach) * 1.05, bursts: [{ time: at, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.2]]),
      sizeOverLifetime: [[0, 0.1], [0.3, 0.75], [0.6, 0.93], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: `wave${i + 1}`, phase: 'impact', lifetime: life, size: ringSize(reach), bursts: [{ time: at, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4 - i]!, 1], [0.2, p[3 - i]!, 1], [0.5, p[Math.max(1, 2 - i)]!, 0.8], [0.8, p[1], 0.3]]),
      sizeOverLifetime: [[0, 0.1], [0.3, 0.75], [0.6, 0.93], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
  ]),
  // Rocks hop out of the centre on every beat.
  em({
    id: 'rocks', phase: 'impact', lifetime: [0.5, 0.65], size: [0.16, 0.26], speed: [1.5, 3.6], maxParticles: 40, rotation: [0, 360],
    bursts: BEATS.map((time) => ({ time: time + 0.02, count: 11 })), shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    velocity: [0, 3, 0], gravity: 12, collision: { plane: 'ground', bounce: 0.3, dampen: 0.4, lifetimeLoss: 0.25 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.8, p[0], 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.25, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Dust pops on the ground all over the area: spawned in a ball, dropped at once (strong gravity, collision stops
  // them), hidden until they sit.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.5, 0.7], size: [0.45, 0.6], maxParticles: 30, rotation: [0, 360],
    bursts: BEATS.map((time) => ({ time: time + 0.03, count: 7 })), shape: { type: 'sphere', radius: R * 0.85 }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.45, p[0], 0.7], [0.8, p[0], 0.3]]),
    sizeOverLifetime: [[0, 0], [0.22, 0], [0.32, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 1.8, rotation: [0, 30],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'ground_slam/quake',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.45,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'impact', start: 0.15, end: 0.35 },
    { name: 'hold', start: 0.35, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: 1.45 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.earth!),
  rigView: 'elevated',
  lights: [{ id: 'quake_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.8], [1, 0.4]], range: 4 }],
  feel: {
    shake: [
      { phase: 'impact', amplitude: 0.2, frequency: 18, seconds: 0.3 },
      { phase: 'hold', amplitude: 0.12, frequency: 16, seconds: 0.45 },
    ],
    hitstop: { seconds: 0.06 },
  },
});
