// status/taunt, toon (neutral; basic): a provoked unit. Loop: a bold red exclamation mark pulses over the head (a
// tapered bar and a dot, deep-maroon outline under red under a pale core), swelling and snapping back twice a second,
// and two streams of steam puffs (red with a dark shell) swell and shrink in staggered slots beside the head. Proc (applied): a red flash at the
// head, a hard ring shock wave out from the head and a ring along the ground, sparks. Basic tier: small, simple.
// The effect's own red hue. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Red ramp (the effect's own hue), dark to light. */
const R: Palette = ['#36080c', '#a8161f', '#ee3b34', '#ff9c84', '#fff1e8'];

function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

const LOOP_END = 2.0;
const END = 0.6;
const CARRY = 0.05;
const HEAD = 0.98;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: CARRY, size: 0.01, velocity: carry(at, CARRY), colorOverLifetime: flatC(R[2], 0),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
});
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const toFeet = { velocity: [0, -14, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };

/** Curve over the whole loop that repeats `n` times (same value at both ends). */
const cycles = (n: number, f: (c: number) => number, per = 12): [number, number][] =>
  Array.from({ length: n * per + 1 }, (_, i) => [i / (n * per), f(((i / per) % 1))] as [number, number]);
/** The mark swells and snaps back each beat (four beats per loop). */
const THROB = cycles(4, (c) => (c < 0.2 ? 0.82 + 0.4 * (c / 0.2) : c < 0.45 ? 1.22 - 0.22 * ((c - 0.2) / 0.25) : 1 - 0.18 * ((c - 0.45) / 0.55)));
/** A bold red exclamation mark over the head: a tapered bar (cone, wide end up) and a round dot, each with an outline shell. */
const bar = (rb: number, h: number, color: string, order: number): Partial<Emitter> => ({
  textureSheet: FLAT, rotation3d: [180, 0, 0], colorOverLifetime: flatC(color, 1),
  render: { mode: 'mesh', texture: 'disc', blend: 'alpha', intensity: 1, order, cull: 'none', mesh: { procedural: 'cone', radiusBottom: rb, radiusTop: 0, height: h, segments: 16 } },
});
const dot = (color: string, order: number): Partial<Emitter> => ({
  colorOverLifetime: flatC(color, 1), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});
const crescents: Emitter[] = [
  carrier('mark_c', [0, HEAD + 0.34, 0.1], ['mark_ol', 'mark', 'mark_core'], { phase: 'loop', loop: true, maxParticles: 2 }),
  em({ id: 'mark_ol', sub: true, lifetime: LOOP_END, size: 1, sizeOverLifetime: THROB, ...bar(0.25, 0.5, R[0], 1) }),
  em({ id: 'mark', sub: true, lifetime: LOOP_END, size: 1, sizeOverLifetime: THROB, ...bar(0.18, 0.4, R[2], 2) }),
  em({ id: 'mark_core', sub: true, lifetime: LOOP_END, size: 1, sizeOverLifetime: THROB, ...bar(0.07, 0.24, R[4], 3) }),
  carrier('dot_c', [0, HEAD - 0.1, 0.1], ['dot_ol', 'dot'], { phase: 'loop', loop: true, maxParticles: 2 }),
  em({ id: 'dot_ol', sub: true, lifetime: LOOP_END, size: 0.34, sizeOverLifetime: THROB, ...dot(R[0], 1) }),
  em({ id: 'dot', sub: true, lifetime: LOOP_END, size: 0.24, sizeOverLifetime: THROB, ...dot(R[2], 2) }),
];

/** Steam: three puff slots per side, staggered a third of a cycle apart, each swelling and shrinking in place (never a
 * one-frame swap), so a steady stream reads as moving outward. */
const steam = (side: 1 | -1): Emitter[] => [0, 1, 2].flatMap((j) => {
  const id = `${side > 0 ? 'r' : 'l'}${j}`;
  // Swell from half size, hold, then a hard scale to 0 (no specks): pop-in/out only from/at >= half size.
  const bump = cycles(2, (c) => { const u = (c + j / 3) % 1; return u < 0.03 ? 0 : u < 0.5 ? 0.5 + u : u < 0.92 ? 1.0 - 0.3 * ((u - 0.5) / 0.42) : u < 0.96 ? 0.7 : 0; }, 96);
  return [
    carrier(`steam_c${id}`, [(0.32 + 0.24 * j) * side, HEAD - 0.1 + 0.07 * j, 0.05], [`steam_ol${id}`, `steam${id}`], { phase: 'loop', loop: true, maxParticles: 2 }),
    em({ id: `steam_ol${id}`, sub: true, lifetime: LOOP_END, size: 0.42, sizeOverLifetime: bump, colorOverLifetime: flatC('#1c0508', 1), rotation: 40 * j,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 0 } }),
    em({ id: `steam${id}`, sub: true, lifetime: LOOP_END, size: 0.3, sizeOverLifetime: bump, colorOverLifetime: flatC('#7a2a2c', 1), rotation: 40 * j,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 } }),
  ];
});

const emitters: Emitter[] = [
  ...steam(1),
  ...steam(-1),
  ...crescents,
  // Proc: flash at the head, shock ring out from the head, a ground ring, sparks.
  carrier('hit_c', [0, HEAD, 0.1], ['hit_ol', 'hit', 'shock_back', 'shock', 'hit_sparks'], { phase: 'proc' }),
  em({ id: 'hit_ol', sub: true, lifetime: 0.22, size: 1.3, rotation: 15, colorOverLifetime: bandsAt([[0, R[1], 1], [0.5, R[0], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.5]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 6 } }),
  em({ id: 'hit', sub: true, lifetime: 0.18, size: 0.95, rotation: 15, colorOverLifetime: bandsAt([[0, R[4], 1], [0.45, R[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.4]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 7 } }),
  em({ id: 'shock_back', sub: true, lifetime: 0.4, size: 2.0, colorOverLifetime: bandsAt([[0, R[0], 1], [0.6, R[0], 1]]),
    sizeOverLifetime: [[0, 0.15], [0.3, 0.8], [1, 1.05]], render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 4 } }),
  em({ id: 'shock', sub: true, lifetime: 0.4, size: 1.86, colorOverLifetime: bandsAt([[0, R[3], 1], [0.3, R[2], 1]]),
    sizeOverLifetime: [[0, 0.15], [0.3, 0.8], [1, 1.05]], render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 } }),
  em({ id: 'hit_sparks', sub: true, maxParticles: 8, lifetime: [0.28, 0.38], speed: [2.2, 3], size: [0.13, 0.17], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.12 }, gravity: 3, rotation: [-15, 15], colorOverLifetime: bandsAt([[0, R[4], 1], [0.35, R[3], 1], [0.7, R[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 7 } }),
  em({ id: 'ground_back', phase: 'proc', lifetime: 0.45, size: 2.5, ...toFeet, colorOverLifetime: bandsAt([[0, R[1], 1], [0.5, R[0], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.35], [0.45, 0.95], [1, 1.05]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 } }),
  em({ id: 'ground', phase: 'proc', lifetime: 0.45, size: 2.3, ...toFeet, colorOverLifetime: bandsAt([[0, R[4], 1], [0.35, R[3], 1], [0.65, R[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.35], [0.45, 0.95], [1, 1.05]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 } }),
];

export default defineEffect({
  id: 'status/taunt',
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
