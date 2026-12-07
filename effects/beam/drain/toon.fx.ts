// beam/drain, toon (dark, poison; damage): the caster drains the target. Anticipation: a banded orb gathers in the
// caster's hand while a ring closes in on it (pulling in). Release: a thin hooked tendril shoots out to the target.
// Impact: it bites: a dark star pops at the target, a ring kicks out and a few lobed puffs are torn loose. Hold: a banded
// stream flows from the target back to the caster (dark outline, saturated body, light core), and fat banded knots
// pump down it every 0.4 s, each one arriving as the caster's orb swells; lobed puffs and small hard bubbles ride the
// stream, a ring closes on the target with every pulse and drops fall from it. Linger: the stream thins to a thread;
// dissipation: the last of it runs into the caster, which swallows it with a small pop; the target's puffs outlive it.
// Alpha-blended flat bands with a dark outline throughout, so it reads on dark and light backgrounds; no additive
// layers. One look, recoloured per element. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

/** Drain speed (m/s) and the life that carries a particle exactly from target to source (rig distance 2 m). */
const SPEED = 5;
const REACH = 2 / SPEED;
/** One drain pulse per knot; a knot takes exactly one pulse to cross, so one arrives as the next leaves. */
const PULSE = 1 / REACH;
/** The release tendril is faster than the drain. */
const SHOT = 10;
const SHOT_T = 2 / SHOT;

const ANT = 0.3;
const T_REL = ANT;
const T_IMP = T_REL + SHOT_T;
const T_HOLD = T_IMP + 0.2;
const T_LING = T_HOLD + 1.6;
const T_DIS = T_LING + 0.15;
const END = T_DIS + 0.5;

const gradients = (p: Palette): Record<string, Gradient> => ({
  charge_back: flat(p[0]),
  charge: bandsAt([[0, p[2], 1], [0.55, p[3], 1]]),
  charge_hi: flat(p[4]),
  pull_ring: bandsAt([[0, p[2], 1], [0.6, p[3], 1]]),
  shot_back: flat(p[0]),
  shot: flat(p[3]),
  bite_back: flat(p[0]),
  bite: bandsAt([[0, p[4], 1], [0.35, p[3], 1]]),
  bite_ring: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
  torn: bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.7, p[0], 1]]),
  outline: flat(p[0]),
  body: flat(p[2]),
  core: flat(p[4]),
  knot_back: flat(p[0]),
  knot: flat(p[3]),
  knot_hi: flat(p[4]),
  wisps: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
  bubbles: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  grip: bandsAt([[0, p[1], 1], [0.4, p[2], 1], [0.75, p[3], 1]]),
  wound_back: flat(p[0]),
  wound: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  drops: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 1]]),
  well_back: flat(p[0]),
  well: flat(p[2]),
  well_hi: flat(p[4]),
  outline_out: flat(p[0]),
  body_out: flat(p[2]),
  gulp_back: flat(p[0]),
  gulp: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  tail_puffs: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]),
});

const pt = { type: 'point' as const };

/** A stream along the beam: born at the target, aimed, flowing back to the source in local space. */
const stream = (id: string, size: Emitter['size'], rate: number, order: number, o: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'hold', anchor: 'target', aim: true, loop: true, maxParticles: 160,
  lifetime: REACH, speed: 0, size, rate, bursts: [{ time: 0, count: 1 }],
  shape: pt, space: 'local', velocity: [-SPEED, 0, 0], colorOverLifetime: [],
  render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order },
  ...o,
});

/** A fat knot riding the stream: pops out of the target, holds, is squeezed into the caster. */
const KNOT_POP: [number, number][] = [[0, 0.5], [0.12, 1.2], [0.25, 1], [0.8, 1], [1, 0.55]];
const knot = (id: string, size: number, order: number): Emitter => stream(id, size, PULSE, order, {
  maxParticles: 4, sizeOverLifetime: KNOT_POP,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** The caster's orb: swells on each knot's arrival (one particle per pulse, a sliver of overlap so it never blinks). */
const WELL_BEAT: [number, number][] = [[0, 1.2], [0.15, 1.05], [0.4, 0.92], [1, 0.9]];
const well = (id: string, size: number, order: number): Emitter => ({
  id, phase: 'hold', anchor: 'source', loop: true, maxParticles: 4,
  lifetime: REACH + 0.02, speed: 0, size, rate: PULSE, bursts: [],
  shape: pt, space: 'local', colorOverLifetime: [], sizeOverLifetime: WELL_BEAT,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** A one-off pop at an end. */
const pop = (id: string, phase: Emitter['phase'], anchor: 'source' | 'target', time: number, size: number, life: number,
  texture: 'disc' | 'star' | 'flash', order: number, curve: [number, number][]): Emitter => ({
  id, phase, anchor, loop: false, maxParticles: 1, lifetime: life, speed: 0, size, rate: 0, rotation: 15,
  bursts: [{ time, count: 1 }], shape: pt, space: 'local', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order },
});
const POP: [number, number][] = [[0, 0.35], [0.22, 1.2], [0.45, 1], [1, 0.6]];
const CHARGE: [number, number][] = [[0, 0.15], [0.7, 1], [0.85, 1.12], [1, 0.85]];

const emitters: Emitter[] = [
  // ---- Anticipation: an orb gathers in the hand while a ring closes in on it.
  pop('charge_back', 'anticipation', 'source', 0, 0.5, ANT, 'disc', 3, CHARGE),
  pop('charge', 'anticipation', 'source', 0, 0.38, ANT, 'disc', 4, CHARGE),
  pop('charge_hi', 'anticipation', 'source', 0.1, 0.16, ANT - 0.1, 'disc', 5, [[0, 0.3], [0.6, 1], [1, 0.9]]),
  {
    id: 'pull_ring', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: ANT, speed: 0, size: 1.1, rate: 0, bursts: [{ time: 0, count: 1 }], shape: pt, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 1.1], [0.6, 0.6], [1, 0.32]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
  // ---- Release: a thin tendril shoots across.
  {
    id: 'shot_back', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: SHOT_T, speed: 0, size: 0.46, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: pt, space: 'local', velocity: [SHOT, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'shot', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: SHOT_T, speed: 0, size: 0.28, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: pt, space: 'local', velocity: [SHOT, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1, order: 5 },
  },
  // ---- Impact: the bite: a dark star pops on the target, a ring kicks out, puffs are torn loose.
  pop('bite_back', 'impact', 'target', 0, 1.15, 0.24, 'star', 3, POP),
  pop('bite', 'impact', 'target', 0, 0.8, 0.24, 'star', 4, POP),
  {
    id: 'bite_ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 1.3, rate: 0, bursts: [{ time: 0, count: 1 }], shape: pt, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'torn', phase: 'impact', anchor: 'target', loop: false, maxParticles: 8, space: 'world',
    lifetime: [0.6, 0.8], speed: [0.9, 1.4], size: [0.22, 0.3], rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.35, 0], rotation: [0, 360], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [0.75, 0.8], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- Hold: the stream itself, outline under body under core, flowing target -> caster.
  stream('outline', 0.4, 110, 0),
  stream('body', [0.26, 0.31], 110, 1),
  stream('core', 0.1, 110, 2),
  // Knots: one per pulse, riding the stream; it reaches the caster as the next one leaves the target.
  knot('knot_back', 0.66, 0),
  knot('knot', 0.52, 1),
  knot('knot_hi', 0.26, 2),
  // Lobed puffs (smoke tendrils / gas) curling along the stream, and small hard bubbles riding it.
  stream('wisps', [0.17, 0.24], 9, 1, {
    lifetime: REACH * 1.6, velocity: [-SPEED / 1.6, 0, 0], maxParticles: 16, shape: { type: 'sphere', radius: 0.1 },
    rotation: [0, 360], noise: { strength: 0.16, frequency: 2, scrollSpeed: 2, octaves: 1 },
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [0.85, 0.9], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 0 },
  }),
  stream('bubbles', [0.08, 0.12], 6, 3, {
    lifetime: REACH * 1.25, velocity: [-SPEED / 1.25, 0, 0], maxParticles: 12, shape: { type: 'sphere', radius: 0.08 },
    noise: { strength: 0.2, frequency: 2.5, scrollSpeed: 3, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.9, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // The target: a ring closes on it with every pulse, a dark wound throbs, drops fall from it.
  {
    id: 'grip', phase: 'hold', anchor: 'target', loop: true, maxParticles: 3,
    lifetime: REACH, speed: 0, size: 1.0, rate: PULSE, bursts: [{ time: 0, count: 1 }], shape: pt, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 1.05], [0.5, 0.62], [1, 0.36]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'wound_back', phase: 'hold', anchor: 'target', loop: true, maxParticles: 4,
    lifetime: REACH + 0.02, speed: 0, size: 0.56, rate: PULSE, bursts: [{ time: 0, count: 1 }], shape: pt, space: 'local',
    rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 1.15], [0.2, 0.95], [1, 0.85]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'wound', phase: 'hold', anchor: 'target', loop: true, maxParticles: 4,
    lifetime: REACH + 0.02, speed: 0, size: 0.38, rate: PULSE, bursts: [{ time: 0, count: 1 }], shape: pt, space: 'local',
    rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 1.15], [0.2, 0.95], [1, 0.85]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'drops', phase: 'hold', anchor: 'target', loop: true, maxParticles: 12, space: 'world',
    lifetime: [0.4, 0.55], speed: [0.2, 0.5], size: [0.07, 0.09], rate: 9, bursts: [],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0, -0.3, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.7, lifetimeLoss: 0.6 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  // The caster's orb, swelling on every knot.
  well('well_back', 0.5, 3),
  well('well', 0.37, 4),
  well('well_hi', 0.15, 5),
  // ---- Linger: the stream thins to a thread (emits only this short phase; it runs out over the dissipation).
  stream('outline_out', 0.18, 110, 0, { phase: 'linger' }),
  stream('body_out', 0.1, 110, 1, { phase: 'linger' }),
  // ---- Dissipation: the caster swallows the last of it; the torn puffs at the target drift off last.
  pop('gulp_back', 'dissipation', 'source', REACH - 0.06, 0.62, 0.18, 'star', 4, POP),
  pop('gulp', 'dissipation', 'source', REACH - 0.06, 0.42, 0.18, 'star', 5, POP),
  {
    id: 'tail_puffs', phase: 'linger', anchor: 'target', loop: false, maxParticles: 6, space: 'world',
    lifetime: [0.5, 0.6], speed: [0.4, 0.7], size: [0.18, 0.24], rate: 0, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.4, 0], rotation: [0, 360], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.35, 1], [0.7, 0.8], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: gradients(p) }]));
const BASE = ELEMENTS.dark!.gradients;

export default defineEffect({
  id: 'beam/drain',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'release', start: T_REL, end: T_IMP },
    { name: 'impact', start: T_IMP, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_LING },
    { name: 'linger', start: T_LING, end: T_DIS },
    { name: 'dissipation', start: T_DIS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
