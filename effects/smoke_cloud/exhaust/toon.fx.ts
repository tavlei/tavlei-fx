// smoke_cloud/exhaust, toon (neutral; basic): an engine coughs a short train of exhaust puffs out of a tailpipe that
// points along +x. Anticipation: a tiny hard flash squashes at the pipe mouth, then pops. Each putt is a lobed puff shot
// out fast with a scale pop (an unseen-to-visible two-stage: a fast shot that dies into a slow drifting puff, so the
// motion is fast-in, slow-out), a darker, larger back lobe behind a lighter front lobe (two flat bands, the toon
// shading), and a small hard flash at the mouth. The first putt is the biggest and throws a thin ring; the next ones
// come smaller and weaker as the engine settles, and every puff thins out fast by shrinking away. Alpha-blended flat
// bands throughout, so it reads on dark and light backgrounds alike. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient, PhaseName } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** The shot: from the mouth to where the slow puff takes over, in SHOT s (fast-in). */
const SHOT = 0.1;
/** Back lobe size over the front lobe: the dark rim that shows around the light lobe. */
const RIM = 1.28;

type Putt = { phase: PhaseName; time: number; size: number; reach: number; life: number; ring?: boolean };
/** The putt train: a big first cough, then smaller, weaker putts as the engine settles. */
const PUTTS: Putt[] = [
  { phase: 'impact', time: 0, size: 0.8, reach: 0.7, life: 0.8, ring: true },
  { phase: 'linger', time: 0.02, size: 0.62, reach: 0.58, life: 0.7 },
  { phase: 'linger', time: 0.2, size: 0.56, reach: 0.54, life: 0.66 },
  { phase: 'linger', time: 0.38, size: 0.48, reach: 0.48, life: 0.62 },
  { phase: 'dissipation', time: 0.04, size: 0.36, reach: 0.38, life: 0.62 },
];

const grads: Record<string, Gradient> = {};

function putt(p: Putt, i: number): Emitter[] {
  const vel = carry([p.reach, p.reach * 0.38, 0], SHOT);
  const rot: [number, number] = [37 * i + 10, 37 * i + 10];
  const base = {
    anchor: 'source' as const, loop: false, speed: 0, rate: 0, space: 'world' as const, rotation: rot,
    shape: { type: 'point' as const },
  };
  /** The visible shot: pops from small to past full size while it flies, then hands over to the slow puff. */
  const shot = (id: string, size: number, sub: string, order: number): Emitter => ({
    ...base, id, phase: p.phase, maxParticles: 1, lifetime: SHOT, size, bursts: [{ time: p.time, count: 1 }],
    velocity: vel, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.6, 1.2], [1, 1]],
    subEmitters: [{ trigger: 'death', emitter: sub }],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
  });
  /** The slow puff: drifts off and up, swells a little, then thins out fast by shrinking away. */
  const puff = (id: string, size: number, order: number): Emitter => ({
    ...base, id, sub: true, maxParticles: 1, lifetime: p.life, size, bursts: [{ time: 0, count: 1 }],
    velocity: [0.95, 0.3, 0], gravity: -0.6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.35, 1.12], [0.6, 0.95], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
  });
  const flash = (id: string, size: number, order: number): Emitter => ({
    ...base, id, phase: p.phase, maxParticles: 1, lifetime: 0.09, size, bursts: [{ time: p.time, count: 1 }],
    rotation: [15 * i, 15 * i], velocity: [0.01, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order },
  });
  const s = p.size;
  const out: Emitter[] = [
    shot(`shot${i}_back`, s * RIM, `puff${i}_back`, 0),
    puff(`puff${i}_back`, s * RIM, 0),
    shot(`shot${i}`, s, `puff${i}`, 1),
    puff(`puff${i}`, s, 1),
    shot(`shot${i}_hi`, s * 0.52, `puff${i}_hi`, 2),
    puff(`puff${i}_hi`, s * 0.52, 2),
    flash(`flash${i}_back`, s * 0.62, 2),
    flash(`flash${i}`, s * 0.45, 3),
  ];
  // Front lobe: hot and light at the mouth, one step darker as it drifts, a lower-alpha band as it thins out.
  grads[`shot${i}_back`] = bandsAt([[0, N[0], 1]]);
  grads[`puff${i}_back`] = bandsAt([[0, N[1], 1], [0.45, N[0], 0.9]]);
  grads[`shot${i}`] = bandsAt([[0, N[2], 1]]);
  grads[`puff${i}`] = bandsAt([[0, N[2], 1], [0.4, N[2], 1], [0.7, N[1], 0.85]]);
  // Hot core lobe: the brightest value, cooling a step at a time.
  grads[`shot${i}_hi`] = bandsAt([[0, N[4], 1]]);
  grads[`puff${i}_hi`] = bandsAt([[0, N[4], 1], [0.25, N[3], 1], [0.55, N[2], 1]]);
  grads[`flash${i}_back`] = bandsAt([[0, N[1], 1]]);
  grads[`flash${i}`] = bandsAt([[0, N[4], 1], [0.5, N[3], 1]]);
  if (p.ring) {
    out.push({
      ...base, id: `ring${i}`, phase: p.phase, maxParticles: 1, lifetime: 0.22, size: s * 0.8,
      bursts: [{ time: p.time, count: 1 }], velocity: [0.01, 0, 0], colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.25], [0.4, 0.9], [1, 1.1]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
    });
    grads[`ring${i}`] = bandsAt([[0, N[2], 1], [0.6, N[1], 0.8]]);
  }
  return out;
}

const emitters: Emitter[] = [
  {
    // Anticipation: the pipe mouth squashes a small dark-rimmed flash, then pops into the first cough.
    id: 'cough_back', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.1, speed: 0, size: 0.56, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0.01, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.5, 0.45], [0.85, 1.2], [1, 1.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'cough', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.1, speed: 0, size: 0.4, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0.01, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.5, 0.45], [0.85, 1.2], [1, 1.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  ...PUTTS.flatMap(putt),
];
grads.cough_back = bandsAt([[0, N[1], 1]]);
grads.cough = bandsAt([[0, N[4], 1]]);

export default defineEffect({
  id: 'smoke_cloud/exhaust',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.08 },
    { name: 'impact', start: 0.08, end: 0.22 },
    { name: 'linger', start: 0.22, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grads[e.id]! })),
});
