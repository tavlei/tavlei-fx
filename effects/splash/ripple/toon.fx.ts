// splash/ripple, toon (water): something small drops into still water and the surface rings. No falling drop and no
// spray: the shape is flat. Anticipation: a small dent on the surface pulls in to a point. Impact: a flat
// four-point glint pops at the centre and a small bead hops up and falls back. Then three concentric flat rings run out
// one after another (each a dark outline band under a pale fill band that cools from near-white to mid blue), the
// first the widest and fastest, ease-out; a pale foam disc at the centre shrinks away. Dissipation: the rings fade out
// one after another, inner first. Elevated rig view. Rings are flat ring meshes filled with a held full-alpha cell of `disc` (a
// `ring_hard` sprite this size turns into a heavy plate rim). Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const A = 0.06; // anticipation (s): a short dent, so the hit is the first beat
/** A held full-alpha cell of `disc`, so a ring mesh is filled edge to edge. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A flat ring mesh of outer radius 1 m (scaled by size and sizeOverLifetime); `inner` is the inner radius. */
const ringMesh = (inner: number, outer = 1) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** Fill band of a ripple: near-white at birth, pale, then mid blue in alpha steps, faded to zero at the end of life. */
const fill = (p: Palette): Gradient => [
  { t: 0, color: p[4], a: 1 }, { t: 0.12, color: p[4], a: 1 }, { t: 0.12, color: p[3], a: 1 }, { t: 0.45, color: p[3], a: 1 },
  { t: 0.45, color: p[2], a: 0.65 }, { t: 0.75, color: p[2], a: 0.65 }, { t: 0.75, color: p[2], a: 0.3 }, { t: 1, color: p[2], a: 0 },
];
const back = (p: Palette): Gradient => [
  { t: 0, color: p[1], a: 1 }, { t: 0.45, color: p[1], a: 1 }, { t: 0.45, color: p[1], a: 0.65 }, { t: 0.75, color: p[1], a: 0.65 },
  { t: 0.75, color: p[1], a: 0.3 }, { t: 1, color: p[1], a: 0 },
];

const look = (p: Palette): Record<string, Gradient> => ({
  dimple_back: bandsAt([[0, p[1], 0.9]]),
  dimple: bandsAt([[0, p[3], 1]]),
  foam: bandsAt([[0, p[4], 0.95], [0.25, p[3], 0.9], [0.6, p[3], 0.6]]),
  ring1_back: back(p),
  ring1: fill(p),
  ring2_back: back(p),
  ring2: fill(p),
  ring3_back: back(p),
  ring3: fill(p),
  glint_back: bandsAt([[0, p[1], 1]]),
  glint: bandsAt([[0, p[4], 1]]),
  bead_rim: bandsAt([[0, p[1], 1]]),
  bead: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.water!;

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', phase: 'impact', ...o,
  };
}

/** Ease-out growth from a small ring to full radius, with a hint of overshoot at the start (fast in, slow out). */
const runOut: [number, number][] = [[0, 0.08], [0.15, 0.45], [0.4, 0.75], [0.7, 0.92], [1, 1]];
/** One ripple: dark outline band under the pale fill band, same growth. Radius R (m), born at `at` s into `phase`
 * (a burst only fires while its phase runs). */
const ripple = (n: number, R: number, phase: 'impact' | 'linger', at: number, life: number): Omit<Emitter, 'colorOverLifetime'>[] => [
  em({ id: `ring${n}_back`, phase, lifetime: life, size: R, textureSheet: SOLID, bursts: [{ time: at, count: 1 }], sizeOverLifetime: runOut, render: ringMesh(0.87, 1.035) }),
  em({ id: `ring${n}`, phase, lifetime: life, size: R, textureSheet: SOLID, bursts: [{ time: at, count: 1 }], sizeOverLifetime: runOut, render: ringMesh(0.905, 1) }),
];

// Draw order is emitter order (one order): foam and dimple under the rings, each ring's outline under its fill,
// the glint and the bead on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Foam: a pale flat disc at the centre, popped by the hit, shrinking away.
  em({ id: 'foam', lifetime: 0.6, size: 0.5, sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.35, 1], [1, 0]], render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 } }),
  // Anticipation: the dimple, a ring that pulls in to the centre.
  em({
    id: 'dimple_back', phase: 'anticipation', lifetime: A, size: 0.2, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1], [1, 0.3]], render: ringMesh(0.6, 1.1),
  }),
  em({
    id: 'dimple', phase: 'anticipation', lifetime: A, size: 0.2, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1], [1, 0.3]], render: ringMesh(0.7, 1),
  }),
  // Three ripples: the first widest and longest, the last smallest; staggered so they never move as one.
  // Each fades to nothing; the inner one goes first, the outer one last.
  ...ripple(3, 0.62, 'linger', 0.17, 0.55),
  ...ripple(2, 0.95, 'linger', 0, 0.85),
  ...ripple(1, 1.3, 'impact', 0, 1.25),
  // Glint: a flat four-point star pops at the centre on the hit, the brightest moment, over a dark outline copy.
  em({
    id: 'glint_back', lifetime: 0.18, size: 1.25, rotation: 45, sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [1, 0.2]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'glint', lifetime: 0.18, size: 0.95, rotation: 45, sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [1, 0.2]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Bead: one small drop hops up out of the centre and falls back in (it lands as the third ring starts).
  em({
    id: 'bead_rim', lifetime: 0.3, size: 0.17, velocity: [0, 1.8, 0], gravity: 12, bursts: [{ time: 0.03, count: 1 }], space: 'world',
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.8, 1], [1, 0.5]], render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'bead', lifetime: 0.3, size: 0.12, velocity: [0, 1.8, 0], gravity: 12, bursts: [{ time: 0.03, count: 1 }], space: 'world',
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.8, 1], [1, 0.5]], render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'splash/ripple',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.32,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: A },
    { name: 'impact', start: A, end: A + 0.15 },
    { name: 'linger', start: A + 0.15, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: 1.32 },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
