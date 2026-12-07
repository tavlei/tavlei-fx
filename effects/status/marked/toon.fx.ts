// status/marked, toon (neutral; basic): a unit singled out as a target. Loop: a bold downward pointer (a deep-brown cone
// outline under a gold cone with a pale core) hangs over the head and bobs on the beat; a gold lock-on ring (gold band on
// a brown band) closes in round the body each beat with four tick marks at its sides. Proc (applied): a big ring snaps in
// from far out and locks onto the unit with a flash at the head and sparks. Basic tier: small, simple. The effect's own
// gold hue. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Gold ramp (the effect's own hue), dark to light. */
const G: Palette = ['#3d2a06', '#b07a10', '#ffc41f', '#ffe27a', '#fffbe6'];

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
const CARRY = 0.05;
const HEAD = 1.0;
const BEATS = [{ time: 0, count: 1 }, { time: BEAT, count: 1 }];
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
/** An unseen carrier that flies to `at` (from the source) and fires `subs` there once per `beat` (looping) or once (proc). */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: CARRY, size: 0.01, velocity: carry(at, CARRY), colorOverLifetime: flatC(G[2], 0),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
});
const loopC = (id: string, at: Vec3, subs: string[], beat = BEAT): Emitter =>
  carrier(id, at, subs, { phase: 'loop', loop: true, maxParticles: 2 });
const cone = (rb: number, h: number, color: string, order: number): Partial<Emitter> => ({
  textureSheet: FLAT, rotation3d: [180, 0, 0], colorOverLifetime: flatC(color, 1),
  render: { mode: 'mesh', texture: 'disc', blend: 'alpha', intensity: 1, order, cull: 'none', mesh: { procedural: 'cone', radiusBottom: rb, radiusTop: 0, height: h, segments: 3 } },
});
const ring = (tex: 'ring_hard') => ({ mode: 'billboard' as const, texture: tex, blend: 'alpha' as const, intensity: 1 });

/** Pointer bob: same value at both ends of the beat. */
const BOB: [number, number][] = [[0, 1], [0.25, 1.18], [0.5, 1], [0.75, 1.18], [1, 1]];
/** Ring closing in on the unit each beat, held a little, then gone in steps. */
const CLOSE: [number, number][] = [[0, 1], [0.1, 1.12], [0.25, 1], [0.5, 1], [0.6, 1.12], [0.75, 1], [1, 1]];
const closeCol = (c: string): Gradient => flatC(c, 1);

const TICK = 0.78;
const ticks: Emitter[] = ([[TICK, 0, 0], [-TICK, 0, 0], [0, TICK, 0], [0, -TICK, 0]] as Vec3[]).flatMap((at, i) => [
  loopC(`tick_c${i}`, at, [`tick_ol${i}`, `tick${i}`]),
  em({ id: `tick_ol${i}`, sub: true, lifetime: LOOP_END, size: 0.34, rotation: i < 2 ? 90 : 0, colorOverLifetime: closeCol(G[0]),
    sizeOverLifetime: CLOSE, render: { ...ring('ring_hard'), texture: 'disc', mode: 'billboard', order: 1 } }),
  em({ id: `tick${i}`, sub: true, lifetime: LOOP_END, size: 0.2, rotation: i < 2 ? 90 : 0, colorOverLifetime: closeCol(G[2]),
    sizeOverLifetime: CLOSE, render: { ...ring('ring_hard'), texture: 'disc', mode: 'billboard', order: 2 } }),
]);

const emitters: Emitter[] = [
  // Loop: the lock-on ring (outline band under a gold band) closing in every beat.
  em({ id: 'lock_back', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1.7, maxParticles: 2, colorOverLifetime: closeCol(G[0]),
    sizeOverLifetime: CLOSE, render: { ...ring('ring_hard'), order: -1 } }),
  em({ id: 'lock', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1.58, maxParticles: 2, colorOverLifetime: closeCol(G[2]),
    sizeOverLifetime: CLOSE, render: { ...ring('ring_hard'), order: 0 } }),
  ...ticks,
  // Loop: the pointer over the head, bobbing once per beat.
  loopC('pointer_c', [0, HEAD, 0], ['pointer_ol', 'pointer', 'pointer_core']),
  em({ id: 'pointer_ol', sub: true, lifetime: LOOP_END, size: 1, sizeOverLifetime: BOB, ...cone(0.3, 0.42, G[0], 3) }),
  em({ id: 'pointer', sub: true, lifetime: LOOP_END, size: 1, sizeOverLifetime: BOB, ...cone(0.23, 0.33, G[2], 4) }),
  em({ id: 'pointer_core', sub: true, lifetime: LOOP_END, size: 1, sizeOverLifetime: BOB, ...cone(0.1, 0.14, G[4], 5) }),
  // Proc: lock-on. A big ring snaps in and settles on the unit, a flash and sparks at the head.
  em({ id: 'snap_back', phase: 'proc', lifetime: 0.4, size: 1.7, colorOverLifetime: bandsAt([[0, G[0], 1], [0.7, G[0], 0.8], [0.9, G[0], 0.4]]),
    sizeOverLifetime: [[0, 2.4], [0.4, 1], [0.55, 1.12], [1, 1]], render: { ...ring('ring_hard'), order: 6 } }),
  em({ id: 'snap', phase: 'proc', lifetime: 0.4, size: 1.58, colorOverLifetime: bandsAt([[0, G[4], 1], [0.35, G[3], 1], [0.7, G[2], 0.8], [0.9, G[2], 0.4]]),
    sizeOverLifetime: [[0, 2.4], [0.4, 1], [0.55, 1.12], [1, 1]], render: { ...ring('ring_hard'), order: 7 } }),
  carrier('hit_c', [0, HEAD, 0.1], ['hit_ol', 'hit', 'hit_sparks'], { phase: 'proc' }),
  em({ id: 'hit_ol', sub: true, lifetime: 0.22, size: 1.1, rotation: 15, colorOverLifetime: bandsAt([[0, G[1], 1], [0.5, G[0], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.5]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 8 } }),
  em({ id: 'hit', sub: true, lifetime: 0.18, size: 0.8, rotation: 15, colorOverLifetime: bandsAt([[0, G[4], 1], [0.45, G[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.4]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 9 } }),
  em({ id: 'hit_sparks', sub: true, maxParticles: 8, lifetime: [0.28, 0.38], speed: [1.8, 2.6], size: [0.12, 0.16], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.12 }, gravity: 3, rotation: [-15, 15], colorOverLifetime: bandsAt([[0, G[4], 1], [0.35, G[3], 1], [0.7, G[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 8 } }),
];

export default defineEffect({
  id: 'status/marked',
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
