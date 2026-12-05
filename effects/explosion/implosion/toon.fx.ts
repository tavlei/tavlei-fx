// explosion/implosion, toon: everything is sucked into a point, then it bursts. Anticipation (long, the pull): a black
// core with a hard light rim grows over the spot (inverted glow), tapered streaks and specks rush inward from all
// sides, two hard rings close in on it and lobed puffs are dragged in. Impact: the core collapses to a dot over two
// frames, then a white-rimmed flash, a fat ring and a ground ring snap outward past full size, the core bands burst as
// a lobed ball (dark rim, saturated mid, light heart, inverted for dark) and specks spray out. Hold and linger: a tall
// tail of dark lobed smoke outlives everything, specks hang and blink, a dark crater ring on the ground fades last.
// Game-changer tier: large and slow to read. Elevated rig view. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element. */
const RAMPS: Record<'dark' | 'void', { p: Palette; smoke: readonly [string, string] }> = {
  dark: { p: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'], smoke: ['#3a2450', '#1c1028'] },
  void: { p: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'], smoke: ['#2a2260', '#140f36'] },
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

const PULL = 0.75; // anticipation length (s)

const build = ({ p, smoke }: { p: Palette; smoke: readonly [string, string] }): Emitter[] => [
  // Crater ring on the ground: appears with the burst and fades last.
  em({
    id: 'crater', phase: 'impact', lifetime: 2, size: 3.6, rotation: [0, 0],
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.04, p[0], 0.75], [0.5, p[0], 0.5], [0.8, p[0], 0.2]]),
    sizeOverLifetime: [[0, 0.3], [0.08, 1.05], [0.15, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Pull: a hard ring on the ground closes in on the spot.
  em({
    id: 'pull_ring_ground', phase: 'anticipation', lifetime: PULL, size: 3.2,
    colorOverLifetime: bandsAt([[0, p[1], 0], [0.1, p[2], 1], [0.7, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.55], [1, 0.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Smoke tail: dark lobed puffs, hidden inside the burst, then rolling up tall and outliving everything.
  em({
    id: 'smoke', phase: 'impact', lifetime: [1.5, 1.8], size: [1.4, 1.8], maxParticles: 8, speed: [0.4, 0.9], rotation: [0, 360],
    bursts: [{ time: 0.1, count: 6 }], shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, 1.2, 0],
    colorOverLifetime: bandsAt([[0, smoke[0], 1], [0.5, smoke[1], 1], [0.85, smoke[1], 0.45]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.6], [0.4, 0.95], [1, 1.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Pull: lobed puffs dragged in from around the spot, shrinking as they go.
  em({
    id: 'drag', phase: 'anticipation', lifetime: [0.45, 0.55], size: [0.6, 0.8], speed: [-4.4, -3.6], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0, count: 5 }, { time: 0.18, count: 5 }], shape: { type: 'sphere', radius: 1.8 }, space: 'world',
    colorOverLifetime: bandsAt([[0, smoke[0], 0], [0.1, smoke[0], 1], [0.6, smoke[1], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Pull: a hard ring facing the camera closes in.
  em({
    id: 'pull_ring', phase: 'anticipation', lifetime: PULL * 0.8, size: 3.4, bursts: [{ time: PULL * 0.2, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.4], [1, 0.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Pull: tapered streaks and specks rushing in.
  em({
    id: 'streaks_in', phase: 'anticipation', lifetime: [0.3, 0.36], size: [0.14, 0.2], speed: [-7, -6], maxParticles: 40,
    rate: 40, bursts: [], shape: { type: 'sphere', radius: 1.9 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.8, p[4], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // The core: a black disc that grows with a hard light rim behind it (inverted glow), then collapses to a dot.
  em({
    id: 'core_rim', phase: 'anticipation', lifetime: PULL + 0.09, size: 1.5,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
    sizeOverLifetime: [[0, 0.1], [0.55, 0.75], [0.88, 1], [0.95, 0.35], [1, 0.05]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core', phase: 'anticipation', lifetime: PULL + 0.09, size: 1.25,
    colorOverLifetime: bandsAt([[0, p[0], 1]]),
    sizeOverLifetime: [[0, 0.1], [0.55, 0.75], [0.88, 1], [0.95, 0.3], [1, 0.03]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Burst: a ground ring and a fat camera ring snap outward past full size.
  em({
    id: 'ring_ground', phase: 'impact', lifetime: 0.5, size: 4,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.9], [0.8, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.1], [0.3, 0.85], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // The burst ball: lobed puffs in three bands, popping past full size; inner bands die first.
  em({
    id: 'ball_rim', phase: 'impact', lifetime: 0.6, size: 2.8, rotation: [0, 360], maxParticles: 3,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.4, 0],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.75, p[1], 0.7], [0.9, p[1], 0.25]]),
    sizeOverLifetime: [[0, 0.2], [0.12, 1.2], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ball', phase: 'impact', lifetime: 0.45, size: 2.2, rotation: [0, 360], maxParticles: 3,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.75, p[2], 0.7], [0.9, p[2], 0.25]]),
    sizeOverLifetime: [[0, 0.2], [0.12, 1.2], [0.3, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ball_heart', phase: 'impact', lifetime: 0.28, size: 1.4, rotation: [0, 360], maxParticles: 2,
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.7, p[3], 0.8], [0.9, p[3], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.4, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.34, size: 3.4,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0.15], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Two-frame flash: a dark backing star under a white one, so it reads on light ground too.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 3.8,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.09, size: 3,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 0.9]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Specks sprayed out on the burst, then hanging and blinking on twos through the hold.
  em({
    id: 'specks', phase: 'impact', lifetime: [0.5, 0.8], size: [0.1, 0.16], speed: [4, 7], maxParticles: 30, rotation: [0, 45],
    bursts: [{ time: 0, count: 24 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world', gravity: 1,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'blink', phase: 'hold', lifetime: 1 / 12 + 0.01, size: [0.08, 0.14], maxParticles: 12, rate: 36, loop: true, rotation: [0, 45],
    bursts: [], shape: { type: 'sphere', radius: 1.6 }, space: 'world', velocity: [0, 0.5, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (r: { p: Palette; smoke: readonly [string, string] }) =>
  Object.fromEntries(build(r).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'explosion/implosion',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: PULL },
    { name: 'impact', start: PULL + 0.08, end: PULL + 0.35 },
    { name: 'hold', start: PULL + 0.35, end: 1.7 },
    { name: 'linger', start: 1.7, end: 2.4 },
    { name: 'dissipation', start: 2.4, end: 3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: { dark: { gradients: grads(RAMPS.dark) }, void: { gradients: grads(RAMPS.void) } },
  emitters: build(RAMPS.dark),
  lights: [
    { id: 'pull', anchor: 'target', phase: 'anticipation', color: 'element', intensity: [[0, 0.5], [0.9, 2.5], [1, 0]], range: 5 },
    { id: 'blast', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 7], [1, 3]], range: 6 },
    { id: 'fade', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 3], [1, 0]], range: 6 },
  ],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.3, frequency: 20, seconds: 0.5 }], hitstop: { seconds: 0.1 } },
});
