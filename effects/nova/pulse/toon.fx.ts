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

/** Pulse reach (m): ring_hard's outer edge sits at 0.9 of the half size. */
const R = 1.6;
const ringSize = (r: number) => (2 * r) / 0.9;

// nova/pulse, toon: energy pulses out of the caster in three quick rings. Anticipation: a bright core shrinks in (the
// charge). Impact: a two-frame star flash, a fat ring pops out fast (fast-in, slow-out) with a dark backing ring, a
// sphere-shell ring bursts on screen, streak sparks fly out. Two more rings follow, each smaller and darker. A dark
// scorch disc stays under it and fades last. Elevated rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'scorch', phase: 'impact', lifetime: 0.85, size: ringSize(R) * 0.75, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[0], 0.7], [0.5, p[0], 0.45], [0.8, p[0], 0.18]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Anticipation: the charge core pulls in.
  em({
    id: 'charge', phase: 'anticipation', lifetime: 0.2, size: 1.3,
    colorOverLifetime: bandsAt([[0, p[1], 0.8], [0.4, p[2], 1], [0.75, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.35], [1, 0.5]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Rings: dark backing ring under each bright ring, three pulses.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.5, size: ringSize(R) * 1.04, maxParticles: 4,
    bursts: [{ time: 0, count: 1 }, { time: 0.14, count: 1 }, { time: 0.28, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.25]]),
    sizeOverLifetime: [[0, 0.1], [0.3, 0.8], [0.6, 0.95], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.5, size: ringSize(R), maxParticles: 4,
    bursts: [{ time: 0, count: 1 }, { time: 0.14, count: 1 }, { time: 0.28, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.45, p[2], 0.85], [0.75, p[1], 0.4]]),
    sizeOverLifetime: [[0, 0.1], [0.3, 0.8], [0.6, 0.95], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Shell: one camera-facing ring that bursts out, reads as the pulse sphere.
  em({
    id: 'shell', phase: 'impact', lifetime: 0.3, size: 2.6,
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.35, p[2], 0.6], [0.7, p[1], 0.25]]),
    sizeOverLifetime: [[0, 0.15], [0.4, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.3, size: 0.9,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1.25], [0.4, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 2, rotation: [0, 30],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.25, 0.4], size: [0.09, 0.13], speed: [4.5, 6.5], maxParticles: 24,
    bursts: [{ time: 0, count: 24 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'nova/pulse',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.75 },
    { name: 'dissipation', start: 0.75, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.fire!),
  rigView: 'elevated',
  lights: [{ id: 'pulse_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2.2], [1, 0.3]], range: 4 }],
});
