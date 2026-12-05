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
// ground_slam/crack, toon: a fist or weapon slams the ground and splits it. Anticipation: a dust ring sucks in to the
// point of contact. Impact: a two-frame star flash (dark-backed), a short shock ring (a band below the crack), and the
// ground tears open: jagged branching fissures out of a small broken core. One crack shape throughout, three aligned
// decals: a hard dark lip, a mid rim band and a hot bright fissure inside it, so the crack reads as a lit split on any
// background. Rocks hop out and dust puffs sit on the ground. Hold: the crack cools one ramp stop at a time; embers rise
// out of it. Dissipation: lip, rim and fissure step down in alpha together. Elevated rig view.
const ROT_A = 12;
/** Crack masks (tools/textures/crack.py --three): same paths; dark lip outline, rim band, wide hot fissure. Three
 * same-size, same-rotation decals line up. */
const CRACK_LIP = { file: 'textures/toon/crack_lip.png' };
const CRACK_RIM = { file: 'textures/toon/crack_hot_rim.png' };
const CRACK_CORE = { file: 'textures/toon/crack_hot_core.png' };
const CRACK_SIZE = 3.1;
const crackPop: [number, number][] = [[0, 0.15], [0.06, 1.08], [0.12, 1], [1, 1]];
const build = (p: Palette): Emitter[] => [
  em({
    id: 'lip', phase: 'impact', lifetime: 1.3, size: CRACK_SIZE, rotation: ROT_A,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.7, p[0], 0.7], [0.86, p[0], 0.4]]),
    sizeOverLifetime: crackPop,
    render: { mode: 'horizontal', texture: CRACK_LIP, blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'crack', phase: 'impact', lifetime: 1.3, size: CRACK_SIZE, rotation: ROT_A,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.7, p[2], 0.7], [0.86, p[1], 0.4]]),
    sizeOverLifetime: crackPop,
    render: { mode: 'horizontal', texture: CRACK_RIM, blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'fissure', phase: 'impact', lifetime: 1.3, size: CRACK_SIZE, rotation: ROT_A,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.7, p[3], 0.7], [0.86, p[2], 0.4]]),
    sizeOverLifetime: crackPop,
    render: { mode: 'horizontal', texture: CRACK_CORE, blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Anticipation: a dark dust ring pulled in to the contact point.
  em({
    id: 'suck', phase: 'anticipation', lifetime: 0.15, size: 1.6,
    colorOverLifetime: bandsAt([[0, p[1], 0.5], [0.5, p[1], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.3, size: 2.6,
    colorOverLifetime: bandsAt([[0, p[3], 0.8], [0.25, p[2], 0.6], [0.55, p[1], 0.4], [0.8, p[1], 0.2]]),
    sizeOverLifetime: [[0, 0.15], [0.35, 0.85], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Dust on the ground around the contact: dropped at once (strong gravity + collision), flat mid-value puffs.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.55, 0.75], size: [0.45, 0.6], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.9 }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[2], 0.85], [0.45, p[1], 0.75], [0.8, p[1], 0.35]]),
    sizeOverLifetime: [[0, 0], [0.2, 0], [0.32, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rocks', phase: 'impact', lifetime: [0.55, 0.7], size: [0.14, 0.22], speed: [2, 3.2], maxParticles: 14, rotation: [0, 360],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 2.8, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 1], [0.85, p[0], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'embers', phase: 'hold', lifetime: [0.5, 0.8], size: [0.07, 0.1], speed: [0.3, 0.8], maxParticles: 16,
    bursts: [{ time: 0, count: 8 }, { time: 0.2, count: 6 }], shape: { type: 'sphere', radius: 0.8 }, space: 'world', velocity: [0, 1.3, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 2.15, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.9], [0.8, p[0], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 1.8, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'ground_slam/crack',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'impact', start: 0.15, end: 0.35 },
    { name: 'hold', start: 0.35, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.earth!),
  rigView: 'elevated',
  lights: [{ id: 'crack_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2], [1, 0.5]], range: 3.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.16, frequency: 22, seconds: 0.3 }], hitstop: { seconds: 0.07 } },
});
