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
// point of contact. Impact: a two-frame star flash, a short shock ring, a dark crack star tears open with a glowing
// fissure star inside it (same rotation, smaller, so the glow sits in the cracks), a second smaller crack pair crosses
// it, rocks hop out and dust puffs sit on the ground. Hold: the fissures glow and cool down band by band (white-hot,
// light, mid, dark); embers rise out of them. Dissipation: the glow goes out first, the dark cracks fade last.
// Elevated rig view.
const ROT_A = 12;
const ROT_B = 41;
const build = (p: Palette): Emitter[] => [
  // Cracks: dark tear (outline) and the glowing fissure inside it; two crossing pairs.
  em({
    id: 'crack', phase: 'impact', lifetime: 1.3, size: 3.1, rotation: ROT_A,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.75], [0.85, p[0], 0.3]]),
    sizeOverLifetime: [[0, 0.15], [0.06, 1.06], [0.12, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'crack_b', phase: 'impact', lifetime: 1.25, size: 2.2, rotation: ROT_B,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.75], [0.85, p[0], 0.3]]),
    sizeOverLifetime: [[0, 0.1], [0.08, 1.06], [0.14, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'fissure', phase: 'impact', lifetime: 1.05, size: 2.3, rotation: ROT_A,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.4, p[2], 1], [0.7, p[1], 0.7]]),
    sizeOverLifetime: [[0, 0.15], [0.07, 1.06], [0.13, 1], [1, 0.97]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fissure_b', phase: 'impact', lifetime: 1, size: 1.6, rotation: ROT_B,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.4, p[2], 1], [0.7, p[1], 0.7]]),
    sizeOverLifetime: [[0, 0.1], [0.09, 1.06], [0.15, 1], [1, 0.97]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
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
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 0.9], [0.6, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.15], [0.35, 0.85], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Dust on the ground around the contact: dropped at once (strong gravity + collision), flat dark puffs.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.55, 0.75], size: [0.45, 0.6], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.9 }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.45, p[0], 0.75], [0.8, p[0], 0.3]]),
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
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 1.8, rotation: [0, 30],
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
