// status/empower, toon (neutral; basic): a power-up buff. Loop: orange arrowheads (a deep-brown outline cone under an
// orange cone with a pale core) rise past the body on short tails and shrink out; a warm rim ring (amber band on a brown
// band) pulses round the body; a flat ground ring beats out from the feet. Proc (applied): a burst upward: three big arrows
// shoot up, a hard ground ring snaps out, stars fly up. Basic tier: small and simple; the effect's own warm hue.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Warm orange ramp (the effect's own hue), dark to light. */
const O: Palette = ['#4a1e0a', '#c4561a', '#ff9a30', '#ffd27a', '#fff6dc'];

function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

const LOOP_END = 2.0;
const BEAT = 1.0;
const END = 0.6;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const toFeet = { velocity: [0, -14, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const cone = (rb: number, h: number, color: string, a: number, order = 0, rx = 0): Partial<Emitter> => ({
  textureSheet: FLAT, rotation3d: [rx, 0, 0], colorOverLifetime: flatC(color, a),
  render: { mode: 'mesh', texture: 'disc', blend: 'alpha', intensity: 1, order, cull: 'none', mesh: { procedural: 'cone', radiusBottom: rb, radiusTop: 0, height: h, segments: 3 } },
});

const ARROW_V = 1.1;
const ARROW_LIFE = 0.9;
const PULSE: [number, number][] = [[0, 1], [0.25, 1.08], [0.5, 1], [0.75, 1.08], [1, 1]];
const arrowSize: [number, number][] = [[0, 0.4], [0.12, 1.6], [0.25, 1.5], [0.7, 1.5], [1, 0.35]];

const emitters: Emitter[] = [
  // Loop: the ground ring and the warm rim pulse in place twice per loop. One particle each, alive for the whole loop,
  // so the ring never pops: it keeps full alpha and only breathes (same value at both ends).
  em({
    id: 'ground_back', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1.7, maxParticles: 2, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: flatC(O[0], 1), sizeOverLifetime: PULSE, render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ground', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1.55, maxParticles: 2, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: flatC(O[2], 1), sizeOverLifetime: PULSE, render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'rim_back', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1.62, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: flatC(O[0], 1), sizeOverLifetime: PULSE,
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -2 },
  }),
  em({
    id: 'rim', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1.5, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: flatC(O[1], 1), sizeOverLifetime: PULSE,
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Loop: rising arrows. An unseen seed fires an outline arrowhead, an orange arrowhead and a pale core at its birth point (no stem).
  em({
    id: 'arrow_seeds', phase: 'loop', loop: true, lifetime: 0.1, size: 0.01, maxParticles: 6, rate: 4,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.38 }, velocity: [0, -0.5, 0],
    subEmitters: ['arrow_ol', 'arrow', 'arrow_core'].map((emitter) => ({ trigger: 'birth' as const, emitter })),
    colorOverLifetime: flatC(O[2], 0), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({ id: 'arrow_ol', sub: true, lifetime: ARROW_LIFE, size: 1, maxParticles: 10, velocity: [0, ARROW_V, 0], bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: arrowSize, ...cone(0.27, 0.3, O[0], 1, 1) }),
  em({ id: 'arrow', sub: true, lifetime: ARROW_LIFE, size: 1, maxParticles: 10, velocity: [0, ARROW_V, 0], bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: arrowSize, ...cone(0.2, 0.22, O[2], 1, 2) }),
  em({ id: 'arrow_core', sub: true, lifetime: ARROW_LIFE, size: 1, maxParticles: 10, velocity: [0, ARROW_V, 0], bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: arrowSize, ...cone(0.09, 0.1, O[4], 1, 3) }),
  // Proc: the flare upward on apply.
  em({
    id: 'flare_ring_back', phase: 'proc', lifetime: 0.45, size: 2.6, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, O[1], 1], [0.45, O[1], 0.8], [0.7, O[0], 0.45]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.35], [0.45, 0.95], [1, 1.05]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flare_ring', phase: 'proc', lifetime: 0.45, size: 2.4, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, O[4], 1], [0.35, O[3], 1], [0.65, O[2], 0.7]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.35], [0.45, 0.95], [1, 1.05]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flare_seeds', phase: 'proc', lifetime: 0.1, size: 0.01, maxParticles: 4, bursts: [{ time: 0.02, count: 3 }],
    shape: { type: 'circle', radius: 0.3 }, velocity: [0, -0.5, 0],
    subEmitters: ['flare_ol', 'flare', 'flare_core'].map((emitter) => ({ trigger: 'birth' as const, emitter })),
    colorOverLifetime: flatC(O[2], 0), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({ id: 'flare_ol', sub: true, lifetime: 0.5, size: 1, maxParticles: 4, bursts: [{ time: 0, count: 1 }], velocity: [0, 3.4, 0],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.3], [0.7, 1.2], [1, 0.3]], ...cone(0.3, 0.55, O[0], 1, 4) }),
  em({ id: 'flare', sub: true, lifetime: 0.5, size: 1, maxParticles: 4, bursts: [{ time: 0, count: 1 }], velocity: [0, 3.4, 0],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.3], [0.7, 1.2], [1, 0.3]], ...cone(0.22, 0.42, O[2], 1, 5) }),
  em({ id: 'flare_core', sub: true, lifetime: 0.5, size: 1, maxParticles: 4, bursts: [{ time: 0, count: 1 }], velocity: [0, 3.4, 0],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.3], [0.7, 1.2], [1, 0.3]], ...cone(0.1, 0.2, O[4], 1, 6) }),
  em({
    id: 'flare_stars', phase: 'proc', lifetime: [0.35, 0.5], size: [0.14, 0.2], maxParticles: 10, bursts: [{ time: 0.03, count: 7 }],
    speed: [0.5, 1.2], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 3, 0], gravity: 3, rotation: [-20, 20],
    colorOverLifetime: bandsAt([[0, O[4], 1], [0.4, O[3], 1], [0.75, O[2], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [1, 0]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
  }),
];

export default defineEffect({
  id: 'status/empower',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
