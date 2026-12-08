import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]`: flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 12, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
// ground_slam/stomp, toon, basic: a small foot stomp. Anticipation: a small dark ring pulls in to the heel. Impact: a
// two-tone star flash (dark-backed), a tight fat dust ring that pops past its size and settles, a ring of flat puffs
// dropped on the ground, and a few pebbles hopping out. Hold: a dark footprint disc and the puffs cool one ramp stop at
// a time. Dissipation: everything steps down in alpha, puffs last. Low saturation, one hue, no cracks.
const build = (p: Palette): Emitter[] => [
  // Small spiky crack under everything: dark lip plus a mid rim band (same decal shape, so they stay aligned).
  em({
    id: 'print', phase: 'impact', lifetime: 0.7, size: 1.9, rotation: 20,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.7], [0.8, p[0], 0]]),
    sizeOverLifetime: [[0, 1], [1, 1]],
    render: { mode: 'horizontal', texture: { file: 'textures/toon/crack_sharp_lip_s2.png' }, blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'crack', phase: 'impact', lifetime: 0.7, size: 1.9, rotation: 20,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.6, p[1], 0.7], [0.8, p[1], 0]]),
    sizeOverLifetime: [[0, 1], [1, 1]],
    render: { mode: 'horizontal', texture: { file: 'textures/toon/crack_sharp_rim_s2.png' }, blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'suck', phase: 'anticipation', lifetime: 0.15, size: 1.0,
    colorOverLifetime: bandsAt([[0, p[1], 0.5], [0.5, p[1], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Tight dust ring: fast pop, then a slow settle; band steps lighter -> mid -> dark.
  em({
    id: 'ring', phase: 'impact', lifetime: 0.5, size: 1.1,
    colorOverLifetime: bandsAt([[0, p[3], 0.85], [0.15, p[2], 0.85], [0.4, p[1], 0.8], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.6], [0.35, 2.6], [0.5, 2.2], [1, 2.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Flat puffs thrown outward and dropped at once.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.5, 0.6], size: [0.3, 0.4], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 9 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', speed: [1.3, 1.8], velocity: [0, 1.4, 0],
    gravity: 6, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.3, p[0], 0.85], [0.6, p[0], 0.6]]),
    sizeOverLifetime: [[0, 0], [0.1, 0.6], [0.3, 1.1], [0.45, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // A few pebbles.
  em({
    id: 'pebbles', phase: 'impact', lifetime: [0.5, 0.65], size: [0.16, 0.24], speed: [1.6, 2.8], maxParticles: 10, rotation: [0, 360],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 3.6, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[1], 1], [0.8, p[1], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.14, size: 1.25, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.9], [0.8, p[0], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.5, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.14, size: 1.05, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.5, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'ground_slam/stomp',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.12 },
    { name: 'impact', start: 0.12, end: 0.27 },
    { name: 'hold', start: 0.27, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.earth!),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.18 }], hitstop: { seconds: 0.05 } },
});
