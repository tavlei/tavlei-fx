// slash/wave, toon: a cutting wave thrown off the blade. A quick dark swipe at the attacker, then a fat banded crescent
// (outline shell, element body, hot edge on its leading curve) pops out of the blade (overshoot, then settle) and flies
// forward along the aim, a 3-band smear trail hugging its back curve (concentric crescents a step darker than the body,
// tapering into its tips) and a few sparks thrown off both tips. At the target the crescent splits: its two
// horns peel away up and down, a small star pops, sparks (physical) or curled leaves (wind) burst out, and dust or swirl
// lines are carried on past the target, drifting and shrinking out.
// Elements: physical and wind. Element-only layers draw at alpha 0 in the other element.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry, type Vec3 } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, wind: boolean): Record<string, Gradient> => {
  const [ink, mid, sat, warm, hot] = p;
  const off = bandsAt([[0, mid, 0]]);
  return {
    hidden: off,
    swipe_outline: bandsAt([[0, ink, 0.9]]),
    swipe: bandsAt([[0, sat, 0.9], [0.5, mid, 0.9]]),
    speed: bandsAt([[0, mid, 1]]),
    outline: bandsAt([[0, ink, 1]]),
    body: bandsAt([[0, warm, 1], [0.2, sat, 1]]),
    edge: bandsAt([[0, hot, 1], [0.7, warm, 1]]),
    trail_outline: bandsAt([[0, ink, 1]]),
    trail: bandsAt([[0, mid, 1]]),
    trail_inner: bandsAt([[0, sat, 1], [0.5, mid, 1]]),
    tip: bandsAt([[0, warm, 1], [0.25, sat, 1]]),
    horn_outline: bandsAt([[0, ink, 1], [0.6, ink, 0.7]]),
    horn: bandsAt([[0, hot, 1], [0.2, warm, 1], [0.45, sat, 1], [0.75, mid, 1]]),
    flash_outline: bandsAt([[0, ink, 1]]),
    flash: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    sparks: wind ? off : bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, sat, 1]]),
    leaves: wind ? bandsAt([[0, sat, 1], [0.4, mid, 1]]) : off,
    // flat bands that hold their strength: the puffs shrink out instead of fading to ghosts on light
    dust: wind ? bandsAt([[0, sat, 0.85], [0.35, mid, 0.85]]) : bandsAt([[0, sat, 0.85], [0.3, mid, 0.9]]),
    swirl: wind ? bandsAt([[0, warm, 1], [0.35, sat, 1], [0.7, mid, 0.8]]) : off,
  };
};
const keyOf = (id: string) => (id.endsWith('_carrier') ? 'hidden' : id.replace(/(_\d+)+$/, ''));
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

const T_IMPACT = 0.06;
/** Burst times are relative to their phase: effect time -> phase + burst time. */
const at = (t: number) =>
  t < T_IMPACT ? { phase: 'anticipation' as const, time: t } : { phase: 'impact' as const, time: t - T_IMPACT };
const crescent = (radius: number, width: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width, arc, segments: 96 });

/** Flight: the crescent is centred on its particle, its curve RADIUS ahead along the aim. */
const SPEED = 7;
const RADIUS = 0.8;
const T_FLY = 0.065;
/** When the leading curve reaches the target (2 m from the attacker). */
const T_HIT = T_FLY + (2 - RADIUS) / SPEED;
/** The crescent ends just as it reaches the target, where it splits. */
const FLY_LIFE = T_HIT - T_FLY + 0.015;
/** Scale pop: out of the blade small, overshoot (frame 3), settle (frame 4). */
const FLY_POP: [number, number][] = [[0, 0.6], [0.12, 0.88], [0.4, 1.26], [0.56, 1.22], [0.78, 1], [1, 0.96]];
const LEAN = 88;

interface Band { id: string; dr: number; width: number; arc: number; delay: number; pop?: [number, number][] }
/** Back to front: outline shell (one ink rim all round: out past the body's outer curve, in past its inner curve, past
 * both tips), body, hot edge on the leading (outer) curve. */
const FLY: Band[] = [
  { id: 'outline', dr: 0.035, width: 0.52, arc: 150, delay: 0 },
  { id: 'body', dr: 0, width: 0.45, arc: 144, delay: 0 },
  { id: 'edge', dr: -0.01, width: 0.14, arc: 122, delay: 0 },
];
const fly = (b: Band, order?: number): Emitter => {
  const t = at(T_FLY + b.delay);
  return {
    id: b.id, phase: t.phase, anchor: 'source', aim: true, ...once(t.time), lifetime: FLY_LIFE - 0.015 - b.delay, size: 1,
    rotation3d: [LEAN, 0, 0], shape: { type: 'point' }, space: 'local', velocity: [SPEED, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: b.pop ?? FLY_POP,
    render: { mode: 'mesh', mesh: crescent(RADIUS + b.dr, b.width, b.arc), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', ...(order === undefined ? {} : { order }) },
  };
};
const flight: Emitter[] = FLY.map((b) => fly(b));

/** Carrier flight time; a carried part shows up about LEAD after its carrier's burst. */
const CARRY = 0.035;
const LEAD = 0.08;
/** A part born where an unseen carrier, launched at `t` from `anchor`, lands at `offset`. */
const carried = (id: string, t: number, anchor: 'source' | 'target', offset: Vec3, sub: Emitter): Emitter[] => {
  const c = at(t);
  return [
    {
      id: `${id}_carrier`, phase: c.phase, anchor, aim: true, ...once(c.time), lifetime: CARRY, size: 0.02,
      shape: { type: 'point' }, space: 'local', velocity: carry(offset, CARRY), colorOverLifetime: [],
      subEmitters: [{ trigger: 'death', emitter: sub.id }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    sub,
  ];
};

/**
 * The trail: a smear of three copies of the crescent launched one and two sim steps (1/60 s) after it, so each flies
 * the same path that much behind and shows only as a band behind the body's back curve, the same curve shifted back:
 * sat, then mid, then an ink rim (the outline shell's shape). Shorter arcs keep their tips close to the body's tips,
 * so the smear tapers into them and hugs the back curve: no stick, spike or arrowhead. Drawn under the crescent.
 */
const STEP_S = 1 / 60;
const SMEAR: Band[] = [
  { id: 'trail_outline', dr: 0.035, width: 0.5, arc: 118, delay: 2 * STEP_S },
  { id: 'trail', dr: 0, width: 0.43, arc: 112, delay: 2 * STEP_S },
  { id: 'trail_inner', dr: 0, width: 0.45, arc: 132, delay: STEP_S },
];
const trails: Emitter[] = SMEAR.map((b) => fly(b, -1));

/** Tip sparks: a few sparks thrown forward off each tip, at the overshoot and again as it settles. A carrier flies to
 * where the tip is at time `t` (the crescent then `s` big) and fires them. */
const tipAt = (t: number, s: number, sign: 1 | -1): Vec3 => {
  const th = (75 * Math.PI) / 180;
  return [SPEED * (t - T_FLY) + RADIUS * Math.cos(th) * s + 0.15, -sign * RADIUS * Math.sin(th) * s, 0];
};
const tipSparks = (i: number, t: number, s: number, sign: 1 | -1): Emitter[] =>
  carried(`tip_${i}`, t - CARRY, 'source', tipAt(t, s, sign), {
    id: `tip_${i}`, sub: true, anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 4, speed: [0.5, 1.2],
    lifetime: [0.08, 0.11], size: [0.035, 0.05], bursts: [{ time: 0, count: 3 }],
    // a little faster than the crescent, so they stay at its tips and fly off ahead and outwards
    shape: { type: 'sphere', radius: 0.04 }, space: 'local', velocity: [7.6, -sign * 1.1, 0], gravity: 4,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  });

/** The split: the crescent's two horns peel off up and down where it meets the target, still flying forward. */
const horn = (id: string, sign: 1 | -1, width: number, dr: number, arc: number): Emitter[] =>
  carried(id, T_HIT - LEAD + 0.005, 'target', [-RADIUS + 0.1, 0, 0], {
    id, sub: true, anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 1, speed: 0, lifetime: 0.24, size: 1,
    bursts: [{ time: 0, count: 1 }],
    // the upper horn is the crescent's upper part (negative angle under LEAN), moving up; the lower one moves down
    rotation3d: [LEAN, sign * 40, 0], shape: { type: 'point' }, space: 'local', velocity: [3.2, sign * 2.4, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 1.04], [0.3, 0.97], [1, 0.5]],
    render: { mode: 'mesh', mesh: crescent(RADIUS + dr, width, arc), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  });

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'wind')]));
const BASE = ELEMENTS.physical!;

const emitters: Emitter[] = [
  {
    // Residue: dust (physical) or a pale gust (wind) carried on past the target, drifting and rising.
    id: 'dust', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.4, 0.45], speed: [0.2, 0.5], size: [0.24, 0.36], bursts: [{ time: T_HIT - T_IMPACT + 0.03, count: 6 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [0.75, 0.3, 0],
    // pop out, hold, then shrink to nothing over the last ~2 frames (gone by frame 11)
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.55, 0.9], [0.8, 0.55], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Anticipation: a quick dark swipe of the blade at the attacker, sweeping down.
  ...(['swipe_outline', 'swipe'] as const).flatMap((id) => [0, 1].map((i): Emitter => ({
    id: `${id}_${i}`, phase: 'anticipation', anchor: 'source', aim: true, ...once(i * 0.028), lifetime: 0.04, size: 1,
    rotation3d: [LEAN, 34 - i * 30, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [1, 1.04]],
    render: {
      mode: 'mesh', mesh: crescent(id === 'swipe' ? 0.6 : 0.63, id === 'swipe' ? 0.16 : 0.26, id === 'swipe' ? 96 : 104),
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none',
    },
  }))),
  ...trails,
  ...flight,
  ...tipSparks(0, 0.125, 1.15, 1), ...tipSparks(1, 0.125, 1.15, -1),
  ...tipSparks(2, 0.19, 1.08, 1), ...tipSparks(3, 0.19, 1.08, -1),
  ...horn('horn_outline_0', 1, 0.4, 0.03, 76), ...horn('horn_outline_1', -1, 0.4, 0.03, 76),
  ...horn('horn_0', 1, 0.3, 0, 68), ...horn('horn_1', -1, 0.3, 0, 68),
  {
    // Contact flash: a small banded star where the wave splits, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', aim: true, ...once(T_HIT - T_IMPACT + 0.035), lifetime: 0.1, size: 0.72,
    rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', aim: true, ...once(T_HIT - T_IMPACT + 0.035), lifetime: 0.1, size: 0.58,
    rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Physical: sparks sprayed forward out of the split, falling and skipping.
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.25, 0.4], speed: [1.5, 2.8], size: [0.045, 0.065], bursts: [{ time: T_HIT - T_IMPACT + 0.01, count: 12 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'local', velocity: [1.2, 0.9, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind: leaves tumbling forward out of the split.
    id: 'leaves', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.34, 0.4], speed: [0.5, 1.0], size: [0.09, 0.12], bursts: [{ time: T_HIT - T_IMPACT + 0.01, count: 7 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'local', velocity: [0, 0.5, 0], gravity: 1.5,
    noise: { strength: 0.8, frequency: 1.5, scrollSpeed: 0.5, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind: swirl lines curling off the split, thin crescents spun out and fading.
    id: 'swirl', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 4,
    lifetime: 0.3, speed: 0, size: 1, bursts: [{ time: T_HIT - T_IMPACT + 0.04, count: 1 }],
    rotation3d: [LEAN, 150, 0], shape: { type: 'point' }, space: 'local', velocity: [1.4, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'mesh', mesh: crescent(0.38, 0.085, 160), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));

export default defineEffect({
  id: 'slash/wave',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.85,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 0.85 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 25, seconds: 0.1 }], hitstop: { seconds: 0.05 } },
});
