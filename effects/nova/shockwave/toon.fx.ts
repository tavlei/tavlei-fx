import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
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

/** Shock reach (m): ring_hard's outer edge sits at 0.9 of the half size. */
const R = 1.7;
const ringSize = (r: number) => (2 * r) / 0.9;

// nova/shockwave, toon: a heavy blast wave rolls out along the ground. Anticipation: a dark disc and a ring pull in
// (the wind-up). Impact: a star flash, one wide shock ring snaps out (fast-in, slow-out) over a dark backing ring, a
// wall of lobed dust puffs slides out along the ground behind it, chips are thrown. Hold and dissipation: the dust
// rolls on and thins, a dark crack star stays and fades last. Elevated rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'scorch', phase: 'impact', lifetime: 1.4, size: 2.8, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[0], 0.75], [0.55, p[0], 0.45], [0.8, p[0], 0.15]]),
    sizeOverLifetime: [[0, 0.3], [0.08, 1.05], [0.15, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Wind-up: a dark disc and a bright ring contract to the centre.
  em({
    id: 'windup', phase: 'anticipation', lifetime: 0.22, size: 1.8,
    colorOverLifetime: bandsAt([[0, p[0], 0.5], [0.5, p[0], 0.7]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'windup_ring', phase: 'anticipation', lifetime: 0.22, size: 2,
    colorOverLifetime: bandsAt([[0, p[2], 0.8], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.25]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Dust wall: lobed puffs thrown out from the centre; they land at once and slide out along the ground (collision
  // keeps their horizontal speed), growing and darkening as they go.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.6, 0.75], size: [0.5, 0.62], speed: [2.6, 3.2], maxParticles: 28, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 22 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 60,
    collision: { plane: 'ground', bounce: 0, dampen: 0.04, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.15, p[1], 1], [0.6, p[0], 0.8], [0.85, p[0], 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.6, size: ringSize(R) * 1.05,
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.2]]),
    sizeOverLifetime: [[0, 0.1], [0.25, 0.75], [0.6, 0.95], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.6, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.45, p[2], 0.85], [0.75, p[1], 0.4]]),
    sizeOverLifetime: [[0, 0.1], [0.25, 0.75], [0.6, 0.95], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 2.2, rotation: [0, 30],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'chips', phase: 'impact', lifetime: [0.5, 0.65], size: [0.1, 0.15], speed: [3, 4.5], maxParticles: 20, rotation: [0, 360],
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 2.5, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'nova/shockwave',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.22 },
    { name: 'impact', start: 0.22, end: 0.42 },
    { name: 'hold', start: 0.42, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.fire!),
  rigView: 'elevated',
  lights: [{ id: 'shock_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2.5], [1, 0.3]], range: 4.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.18, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
});
