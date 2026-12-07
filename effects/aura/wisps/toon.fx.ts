// aura/wisps, toon: smoky wisps rise off a unit and curl away (defensive intensity). The loop is the whole effect:
// flame-tongue wisps (ribbons with a tapered tip leading and a round base, in three nested bands: a dark outer band, a
// saturated mid band and a near-white core in the top part) rise from points round the body, lean out and hook over
// above the shoulders as they thin away. A flat banded ground ring breathes gently (+/-5%) under the feet and small
// four-point sparks twinkle up. A prewarm (hidden seeds drop aged wisps along their paths at the start) makes the first
// frame show the same steady state as the last, so the loop has no seam.
// Dark: deep violet outline, saturated purple body, near-white violet core; neutral: a cool slate ramp with a dark
// outline, a mid body and a near-white core. Defensive tier: thin wisps, the unit stays visible.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carried, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** The tail of a curve from life fraction `f` on, re-timed to 0..1 (an aged copy's size curve). */
function tailCurve(c: Curve, f: number): Curve {
  const at = (x: number) => {
    for (let i = 1; i < c.length; i++) {
      const [t0, v0] = c[i - 1]!;
      const [t1, v1] = c[i]!;
      if (x <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
    }
    return c[c.length - 1]![1];
  };
  return [[0, at(f)], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];
}
/** The tail of a hard-stop gradient from life fraction `f` on, re-timed to 0..1. */
function tailGradient(g: Gradient, f: number): Gradient {
  let first = g[0]!;
  for (const k of g) if (k.t <= f) first = k;
  return [{ ...first, t: 0 }, ...g.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
}

/** Roles per element: `rim` the dark outer band, `body` the saturated mid band, `core` the near-white core. */
type Roles = { rim: string; body: string; core: string; spark: string };
const ROLES: Record<string, Roles> = {
  dark: { rim: '#4a1d78', body: '#9a48e6', core: '#f4eaff', spark: '#f8f2ff' },
  neutral: { rim: '#232a36', body: '#6a7a92', core: '#e8eef6', spark: '#f4f7fb' },
};

/** Loop period (s); the whole effect is one loop. */
const P = 2.0;
const CL = 0.05;
const HIDDEN = bandsAt([[0, '#000000', 0]]);
const LOOKS: Record<string, (r: Roles) => Gradient> = {};
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: (r: Roles) => Gradient): Emitter => {
  LOOKS[o.id] = look;
  return { anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o };
};

// ---------------------------------------------------------------- wisps (flame tongues)
/** Flight: up and out; gravity bends it over into a hook near its end. `dir` = -1 leans left, +1 right. */
const WISP_L = 1.0;
const WISP_G = 2.4;
const wispVel = (dir: number): Vec3 => [dir * 0.65, 2.0, 0];
/** Width over life: a quick scale pop, a steady body, then it thins to nothing as it hooks over. */
const WISP_SIZE: Curve = [[0, 0.6], [0.1, 1.15], [0.2, 1], [0.65, 0.95], [0.88, 0.5], [1, 0]];
/** A tongue is a chain of stretched beads on one path, each `BEAD_DT` s behind the one ahead: the tip bead (k = 0)
 * leads and is the smallest, the base bead (last) is the widest, so the chain is a flame tongue that follows the path
 * and curls with it. `[size scale, stretch]` per bead. */
const BEAD_DT = 0.085;
const BEADS: [number, number][] = [[0.5, 0.1], [0.8, 0.12], [1, 0.12]];
/** Nested bands `[part, size, order]`: a dark outer band under a saturated mid band under a near-white core (the core
 * only in the two upper beads: the top of the tongue). Stretched bands share their head end, so the core sits up. */
const WISP_BANDS: [string, number, number][] = [['rim', 0.26, 0], ['body', 0.18, 1], ['core', 0.085, 2]];
const WISP_LOOK: Record<string, (r: Roles) => Gradient> = {
  // Each band cuts out at the end of its life, so a shrunk bead never lingers as a hairline.
  rim: (r) => bandsAt([[0, r.rim, 0.9], [0.92, r.rim, 0]]),
  body: (r) => bandsAt([[0, r.body, 0.95], [0.92, r.body, 0]]),
  core: (r) => bandsAt([[0, r.core, 1], [0.88, r.core, 0]]),
};
const side = (dir: number) => (dir > 0 ? 'r' : 'l');
type Bead = { id: string; k: number; size: number; stretch: number; part: string; order: number };
const BEAD_SET: Bead[] = BEADS.flatMap(([scale, stretch], k) => WISP_BANDS
  .filter(([part]) => part !== 'core' || k < 2)
  .map(([part, size, order]) => ({ id: `${part}${k}`, k, size: size * scale, stretch, part, order })));
/** Later beads live shorter, so the whole tongue ends together (no lone base bead left over). */
const beadLife = (k: number) => WISP_L - k * BEAD_DT;
const beadEmitter = (b: Bead, dir: number): Emitter => em({
  id: `wisp_${b.id}_${side(dir)}`, sub: true, maxParticles: 12, lifetime: beadLife(b.k), size: b.size, bursts: [{ time: 0, count: 1 }],
  velocity: wispVel(dir), gravity: WISP_G, sizeOverLifetime: WISP_SIZE,
  render: { mode: 'stretched', stretch: b.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: b.order },
}, WISP_LOOK[b.part]!);
const wispSubs = [-1, 1].flatMap((dir) => BEAD_SET.map((b) => beadEmitter(b, dir)));

type Lane = { at: Vec3; dir: number; t: number };
/** Wisp roots round the body (local to the waist anchor; the ground is at y = -1) and their first birth in the period;
 * each lane fires again half a period later. */
const LANES: Lane[] = [
  { at: [0.3, -0.55, 0.1], dir: 1, t: 0.0 },
  { at: [-0.22, -0.1, 0.2], dir: -1, t: 0.17 },
  { at: [0.12, 0.2, -0.2], dir: 1, t: 0.34 },
  { at: [-0.32, -0.6, -0.1], dir: -1, t: 0.5 },
  { at: [0.24, -0.15, 0.25], dir: 1, t: 0.67 },
  { at: [-0.1, 0.25, -0.15], dir: -1, t: 0.84 },
];
const births = (l: Lane) => [l.t, l.t + P / 2];

/** A hidden carrier: flies from the anchor to `at` and fires `subs` there at `times` (s from the loop start). */
const seed = (id: string, at: Vec3, times: number[], subs: string[], loop = true): Emitter => em({
  id, phase: 'loop', loop, maxParticles: times.length + 1, lifetime: CL, size: 0.01, velocity: carry(at, CL),
  bursts: times.map((time) => ({ time, count: 1 })), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
}, () => HIDDEN);
/** One carrier per lane and bead: the tip bead launches first, each later bead `BEAD_DT` behind it. */
const laneSeeds: Emitter[] = LANES.flatMap((l, i) => BEADS.map((_, k) => seed(`lane${i}_${k}`, l.at,
  births(l).map((b) => (b + k * BEAD_DT) % P).sort((a, c) => a - c),
  BEAD_SET.filter((b) => b.k === k).map((b) => `wisp_${b.id}_${side(l.dir)}`))));

/** Prewarm: the beads of the previous period still alive at the loop start, as aged copies dropped where they are. */
const prewarm: Emitter[] = LANES.flatMap((l, i) => BEADS.flatMap((_, k) => births(l).flatMap((b0) => {
  const b = b0 + k * BEAD_DT;
  // Only beads launched in the previous period (their time wrapped past P) are alive at the start.
  const age = (b >= P ? 0 : P) - b;
  const life = beadLife(k);
  if (b >= P || age >= life - 0.04 || age <= 0) return [];
  const f = age / life;
  const v = wispVel(l.dir);
  const off = carried(v, age, WISP_G);
  const copies = BEAD_SET.filter((bd) => bd.k === k).map((bd) => {
    const src = beadEmitter(bd, l.dir);
    return em({
      ...src, id: `${src.id}_pre${i}`, maxParticles: 1, lifetime: life - age, velocity: [v[0], v[1] - WISP_G * age, v[2]],
      sizeOverLifetime: tailCurve(WISP_SIZE, f),
    }, (r) => tailGradient(WISP_LOOK[bd.part]!(r), f));
  });
  return [seed(`pre${i}_${k}`, [l.at[0] + off[0], l.at[1] + off[1], l.at[2] + off[2]], [0], copies.map((e) => e.id), false), ...copies];
})));

// ---------------------------------------------------------------- ground ring
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A gentle +/-5% breath, the same at both ends of the period. */
const BREATH: Curve = [[0, 1], [0.25, 1.05], [0.5, 0.95], [0.75, 1.05], [1, 1]];
const RING_BANDS: [string, number, number, (r: Roles) => Gradient][] = [
  ['ring_rim', 0.83, 1, (r) => bandsAt([[0, r.rim, 0.9]])],
  ['ring', 0.86, 0.97, (r) => bandsAt([[0, r.body, 0.9]])],
  ['ring_core', 0.9, 0.925, (r) => bandsAt([[0, r.core, 1]])],
];
const GROUND: Vec3 = [0, -0.98, 0];
const rings: Emitter[] = RING_BANDS.map(([id, inner, outer, look], i) => em({
  id, sub: true, size: 1.25, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: P + CL, sizeOverLifetime: BREATH,
  textureSheet: FLAT,
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: i - 3 },
}, look));

// ---------------------------------------------------------------- sparks
const SPARK_SIZE: Curve = [[0, 0], [0.15, 1.25], [0.35, 0.8], [0.55, 1.1], [0.75, 0.7], [1, 0]];
const sparkLook = (r: Roles) => bandsAt([[0, r.spark, 1], [0.45, r.core, 1], [0.75, r.body, 1]]);
const sparkBase = {
  size: [0.11, 0.15] as [number, number], shape: { type: 'sphere' as const, radius: 0.6 }, velocity: [0, 0.9, 0] as Vec3, rotation: [-20, 20] as [number, number],
  sizeOverLifetime: SPARK_SIZE, render: { mode: 'billboard' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1, order: 3 },
};
const sparks: Emitter[] = [
  em({ ...sparkBase, id: 'sparks', phase: 'loop', loop: true, maxParticles: 12, lifetime: [0.6, 0.8], rate: 6 }, sparkLook),
  // Prewarm: a few sparks already up at the loop start.
  em({ ...sparkBase, id: 'sparks_pre', phase: 'loop', maxParticles: 5, lifetime: [0.3, 0.6], bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.7 }, velocity: [0, 1.1, 0] }, sparkLook),
];

// ---------------------------------------------------------------- assembly
const emitters: Emitter[] = [
  seed('ring_seed', GROUND, [0], rings.map((e) => e.id)),
  ...rings,
  ...laneSeeds,
  ...wispSubs,
  ...prewarm,
  ...sparks,
];

const look = (r: Roles): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(r)]));
const ELEMENTS = Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, look(r)]));

export default defineEffect({
  id: 'aura/wisps',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.dark![e.id]! })),
  // The ground ring lies flat: the elevated view shows it as a ring under the wisps.
  rigView: 'elevated',
});
