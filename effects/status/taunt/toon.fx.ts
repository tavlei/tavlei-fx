// status/taunt, toon (neutral; basic): a provoked unit. Loop: a red anger mark pulses over the head (four fat red
// crescents round a gap, a deep-maroon outline under red under a pale core), swelling and snapping back twice a second,
// and two small steam puffs (red with a dark shell) puff out sideways from the head. Proc (applied): a red flash at the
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
const BEAT = 0.5;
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
const toFeet = { velocity: [0, -14, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };

/** The mark swells and snaps back each beat (same value at both ends of the beat). */
const THROB: [number, number][] = [[0, 0.82], [0.2, 1.22], [0.45, 1], [1, 0.82]];
const crescents: Emitter[] = [0, 1, 2, 3].flatMap((i) => {
  const rot = 90 * i + 45;
  const a = (rot * Math.PI) / 180;
  const at: Vec3 = [0.1 * Math.cos(a - Math.PI / 4), HEAD + 0.1 * Math.sin(a - Math.PI / 4), 0.1];
  return [
    carrier(`mark_c${i}`, at, [`mark_ol${i}`, `mark${i}`, `mark_core${i}`], { phase: 'loop', loop: true, rate: 1 / BEAT, maxParticles: 3 }),
    em({ id: `mark_ol${i}`, sub: true, lifetime: BEAT, size: 0.7, rotation: rot, sizeOverLifetime: THROB, colorOverLifetime: flatC(R[0], 1),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 } }),
    em({ id: `mark${i}`, sub: true, lifetime: BEAT, size: 0.56, rotation: rot, sizeOverLifetime: THROB, colorOverLifetime: flatC(R[2], 1),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 } }),
    em({ id: `mark_core${i}`, sub: true, lifetime: BEAT, size: 0.3, rotation: rot, sizeOverLifetime: THROB, colorOverLifetime: flatC(R[3], 1),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 3 } }),
  ];
});

const steam = (side: 1 | -1): Emitter[] => [
  carrier(`steam_c${side}`, [0.3 * side, HEAD - 0.12, 0.05], [`steam_ol${side}`, `steam${side}`], { phase: 'loop', loop: true, rate: 2, maxParticles: 3 }),
  em({ id: `steam_ol${side}`, sub: true, lifetime: 0.5, size: 0.3, maxParticles: 4, velocity: [0.9 * side, 0.5, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, R[0], 0.9], [0.6, R[0], 0.6], [0.85, R[0], 0.3]]), sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 0 } }),
  em({ id: `steam${side}`, sub: true, lifetime: 0.5, size: 0.22, maxParticles: 4, velocity: [0.9 * side, 0.5, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, R[3], 1], [0.6, R[2], 0.8], [0.85, R[2], 0.4]]), sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 } }),
];

const emitters: Emitter[] = [
  ...steam(1),
  ...steam(-1),
  ...crescents,
  // Proc: flash at the head, shock ring out from the head, a ground ring, sparks.
  carrier('hit_c', [0, HEAD, 0.1], ['hit_ol', 'hit', 'shock_back', 'shock', 'hit_sparks'], { phase: 'proc' }),
  em({ id: 'hit_ol', sub: true, lifetime: 0.22, size: 1.3, rotation: 15, colorOverLifetime: bandsAt([[0, R[1], 1], [0.5, R[0], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.5]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 6 } }),
  em({ id: 'hit', sub: true, lifetime: 0.18, size: 0.95, rotation: 15, colorOverLifetime: bandsAt([[0, R[4], 1], [0.45, R[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.4]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 7 } }),
  em({ id: 'shock_back', sub: true, lifetime: 0.4, size: 2.0, colorOverLifetime: bandsAt([[0, R[0], 1], [0.5, R[0], 0.7], [0.75, R[0], 0.35]]),
    sizeOverLifetime: [[0, 0.15], [0.3, 0.8], [1, 1.05]], render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 4 } }),
  em({ id: 'shock', sub: true, lifetime: 0.4, size: 1.86, colorOverLifetime: bandsAt([[0, R[3], 1], [0.3, R[2], 1], [0.6, R[2], 0.6], [0.8, R[2], 0.3]]),
    sizeOverLifetime: [[0, 0.15], [0.3, 0.8], [1, 1.05]], render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 } }),
  em({ id: 'hit_sparks', sub: true, maxParticles: 8, lifetime: [0.28, 0.38], speed: [2.2, 3], size: [0.13, 0.17], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.12 }, gravity: 3, rotation: [-15, 15], colorOverLifetime: bandsAt([[0, R[4], 1], [0.35, R[3], 1], [0.7, R[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 7 } }),
  em({ id: 'ground_back', phase: 'proc', lifetime: 0.45, size: 2.5, ...toFeet, colorOverLifetime: bandsAt([[0, R[1], 1], [0.45, R[1], 0.8], [0.7, R[0], 0.4]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.35], [0.45, 0.95], [1, 1.05]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 } }),
  em({ id: 'ground', phase: 'proc', lifetime: 0.45, size: 2.3, ...toFeet, colorOverLifetime: bandsAt([[0, R[4], 1], [0.35, R[3], 1], [0.65, R[2], 0.7]]),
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
