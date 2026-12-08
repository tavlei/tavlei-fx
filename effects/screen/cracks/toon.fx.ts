// screen/cracks, toon (physical, ice; basic): the view cracks from a corner as if glass broke, a short full-screen cue.
// Anticipation: a small star glint pops on the impact point near the top right corner. Impact: a banded star burst
// (near-white core, light body, dark outline) pops with a scale overshoot, a fat ring and a few puffs of dust or frost
// go out, and the cracks race over the view in snappy jagged strokes, each stroke three concentric flat bands (a dark
// outline under a light body under a near-white hairline); radial cracks branch, and two web arcs tie them together.
// Dissipation: shards and sparks fly off and fall; the cracks go from the tips back toward the impact, each stroke
// stepping down in value and opacity; the burst goes first, the last cracks near the corner go last.
// physical: metal sparks, dust, debris chunks (warm greys and tans). ice: shards, frost mist, snow stars (cold blues).
// Basic tier: small, low saturation, simple silhouette; the middle of the view stays clear. In a game the same layers
// sit on a camera-facing plane at the source (the render rig's view: about 2.19 m from the centre to an edge, centre
// 1 m above the source).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { capsule, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const T_IMPACT = 0.06;
const T_DISS = 0.3;
const END = 0.85;
/** The impact point (m from the source, in the view plane) near the top right corner of the view. */
const P0: Vec3 = [1.4, 2.4, 0];
/** Crack front speed (m/s). */
const SPEED = 15;

// ---- Crack network (fixed numbers: a small seeded generator, so the file stays deterministic).
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Seg = { a: Vec3; b: Vec3; d: number; level: 0 | 1 | 2 };
const rnd = rng(7);
const dist = (p: Vec3) => Math.hypot(p[0] - P0[0], p[1] - P0[1]);
const segs: Seg[] = [];
/** Main radial cracks: [angle deg, steps]. Angle counter-clockwise from +x; the view lies down-left of the impact. */
const MAIN: [number, number][] = [[102, 3], [138, 4], [168, 6], [196, 5], [222, 6], [248, 6], [272, 5], [304, 3], [330, 2]];
const branchPts: Vec3[][] = [];
for (const [ang, steps] of MAIN) {
  const pts: Vec3[] = [P0];
  let a = ang;
  for (let k = 0; k < steps; k++) {
    const p = pts[pts.length - 1]!;
    a += (rnd() - 0.5) * 34;
    const step = 0.4 + rnd() * 0.22;
    const q: Vec3 = [p[0] + Math.cos((a * Math.PI) / 180) * step, p[1] + Math.sin((a * Math.PI) / 180) * step, 0];
    segs.push({ a: p, b: q, d: dist(q), level: 0 });
    pts.push(q);
    // A short side crack off some joints.
    if (k >= 1 && k < steps - 1 && rnd() < 0.55) {
      const side = rnd() < 0.5 ? -1 : 1;
      let sa = a + side * (32 + rnd() * 18);
      let sp: Vec3 = q;
      const n = 1 + Math.floor(rnd() * 2.4);
      for (let j = 0; j < n; j++) {
        sa += (rnd() - 0.5) * 30;
        const sl = 0.3 + rnd() * 0.15;
        const sq: Vec3 = [sp[0] + Math.cos((sa * Math.PI) / 180) * sl, sp[1] + Math.sin((sa * Math.PI) / 180) * sl, 0];
        segs.push({ a: sp, b: sq, d: dist(sq), level: 1 });
        sp = sq;
      }
    }
  }
  branchPts.push(pts);
}
// Web arcs: straight chords between neighbouring radial cracks at their 2nd and 4th joints.
for (const k of [2, 4]) {
  for (let i = 0; i + 1 < branchPts.length; i++) {
    const p = branchPts[i]![k];
    const q = branchPts[i + 1]![k];
    if (p && q && i >= 1 && i <= 6) segs.push({ a: p, b: q, d: Math.max(dist(p), dist(q)), level: 2 });
  }
}
const DMAX = Math.max(...segs.map((s) => s.d));

const SNAP: Curve = [[0, 1.6], [0.07, 1.15], [0.14, 1]];
const CARRY = 0.05;

const hidden = bandsAt([[0, '#000000', 0]]);
type Look = (p: Palette) => Gradient;
type Item = { e: Emitter; look: Look };
const items: Item[] = [];
const put = (e: Omit<Emitter, 'colorOverLifetime'>, look: Look) => items.push({ e: { ...e, colorOverLifetime: [] } as Emitter, look });

const base = { anchor: 'source' as const, loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const };
/** An unseen carrier that flies to `at` (m from the source) and fires `subs` there at time `t` (seconds from the start of its phase). */
const carrier = (id: string, phase: Emitter['phase'], t: number, at: Vec3, subs: string[]) =>
  put({
    ...base, id, phase, maxParticles: 1, lifetime: CARRY, size: 0.01, bursts: [{ time: t, count: 1 }], velocity: carry(at, CARRY),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }, () => hidden);
const sub = (e: Omit<Emitter, 'colorOverLifetime' | 'sub' | 'maxParticles'> & { maxParticles?: number }, look: Look) =>
  put({ ...base, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...e, sub: true } as Emitter, look);

/** Stroke widths per band (outline, body, hairline) for main, side and web cracks. */
const WIDTH: Record<number, [number, number, number]> = { 0: [0.115, 0.07, 0.028], 1: [0.09, 0.052, 0.02], 2: [0.08, 0.044, 0.016] };
const BAND = ['ol', 'body', 'core'] as const;

// ---- Cracks: one unseen carrier per stroke; the three bands are subs that share the stroke (spec/src/bands.ts capsule).
segs.forEach((s, i) => {
  const spawn = T_IMPACT + 0.02 + s.d / SPEED;
  // Cracks heal from the tips back toward the impact point.
  const die = END - 0.08 - 0.22 * (s.d / DMAX) - (s.level === 0 ? 0 : 0.04);
  const life = die - spawn;
  const rel = (t: number) => (t - spawn) / life;
  const fa = rel(die - 0.2);
  const fb = rel(die - 0.1);
  const fc = rel(die - 0.035);
  // Outer strands sit one band darker so the impact point stays the brightest spot.
  const far = s.d / DMAX > 0.45;
  // Hard-stepped exit: the stroke thins in two steps, then is cut; alpha stays 1 (no soft fade, no ghost).
  const e = 0.003;
  const stepOut: Curve = [[0, 1.6], [0.07, 1.15], [0.14, 1], [fa, 1], [fa + e, 0.75], [fb, 0.75], [fb + e, 0.45], [fc, 0.45], [fc + e, 0.45]];
  const w0 = (b: number) => WIDTH[s.level]![b]! * (1 - 0.25 * (s.d / DMAX));
  const head = capsule(s.a, s.b, w0(0), { drift: 0.02, reach: w0(0) / 2 + 0.04 }).head;
  carrier(`cr${i}`, 'impact', spawn - T_IMPACT - CARRY * 0.8, head, BAND.map((b) => `cr${i}_${b}`));
  BAND.forEach((b, band) => {
    const w = w0(band);
    const c = capsule(s.a, s.b, w, { drift: 0.02, reach: w0(0) / 2 + 0.04 });
    sub({
      id: `cr${i}_${b}`, lifetime: life, size: w, velocity: c.velocity, sizeOverLifetime: stepOut,
      render: { mode: 'stretched', stretch: c.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: band },
    }, (p) => band === 0
      ? bandsAt([[0, p[0], 1], [fc, p[0], 0]])
      : band === 1
        ? bandsAt([[0, far ? p[2] : p[3], 1], [fa, p[2], 1], [fb, p[2], 1], [fc, p[2], 0]])
        : bandsAt([[0, far ? p[3] : p[4], 1], [fa, p[3], 1], [fb, p[3], 1], [fc, p[3], 0]]));
  });
});

// ---- Impact point: glint, star burst in three bands, fat ring, dust or frost puffs, chunks, sparks.
const star = { mode: 'billboard' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1 };
const GLINT_LIFE = 0.07;
carrier('c_glint', 'anticipation', 0, P0, ['glint_ol', 'glint']);
sub({ id: 'glint_ol', lifetime: GLINT_LIFE, size: 0.75, rotation: 0, sizeOverLifetime: [[0, 0.3], [0.6, 1.1], [1, 1.3]], render: { ...star, order: 3 } },
  (p) => bandsAt([[0, p[0], 1]]));
sub({ id: 'glint', lifetime: GLINT_LIFE, size: 0.55, rotation: 0, sizeOverLifetime: [[0, 0.3], [0.6, 1.1], [1, 1.3]], render: { ...star, order: 4 } },
  (p) => bandsAt([[0, p[4], 1]]));

const PUFFS: { v: Vec3; size: number; life: number }[] = [
  { v: [-0.5, 0.05, 0], size: 0.7, life: 0.5 }, { v: [-0.2, -0.45, 0], size: 0.6, life: 0.42 },
  { v: [-0.38, 0.45, 0], size: 0.55, life: 0.46 }, { v: [-0.7, -0.25, 0], size: 0.5, life: 0.38 },
];
const CHUNKS: { v: Vec3; size: number; rot: number }[] = [
  { v: [-1.0, 1.1, 0], size: 0.2, rot: 20 }, { v: [-1.7, 0.3, 0], size: 0.17, rot: 70 }, { v: [-0.5, 1.6, 0], size: 0.15, rot: 120 },
  { v: [0.2, 1.2, 0], size: 0.17, rot: 160 }, { v: [-1.3, -0.5, 0], size: 0.15, rot: 40 }, { v: [-0.2, -1.0, 0], size: 0.18, rot: 95 },
];
carrier('c_impact', 'impact', 0, P0, [
  'burst_ol', 'burst', 'burst_core', 'ring_ol', 'ring', 'sparks',
  ...PUFFS.flatMap((_, i) => [`puff${i}_ol`, `puff${i}`]), ...CHUNKS.flatMap((_, i) => [`chunk${i}_ol`, `chunk${i}`]),
]);
const BURST_LIFE = 0.13;
const BURST: Curve = [[0, 0.5], [0.12, 1.25], [0.3, 1], [1, 0.9]];
sub({ id: 'burst_ol', lifetime: BURST_LIFE, size: 1.5, rotation: 0, sizeOverLifetime: BURST, render: { ...star, order: 3 } },
  (p) => bandsAt([[0, p[0], 1], [0.75, p[0], 0]]));
sub({ id: 'burst', lifetime: BURST_LIFE, size: 1.2, rotation: 0, sizeOverLifetime: BURST, render: { ...star, order: 4 } },
  (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.65, p[2], 0]]));
sub({ id: 'burst_core', lifetime: BURST_LIFE, size: 0.7, rotation: 0, sizeOverLifetime: BURST, render: { ...star, order: 5 } },
  (p) => bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.5, p[3], 0]]));

// A fat ring that pops out and steps down.
const RING_LIFE = 0.32;
const RING: Curve = [[0, 0.2], [0.25, 1], [1, 1.5]];
const ringR = { mode: 'billboard' as const, texture: 'ring_hard' as const, blend: 'alpha' as const, intensity: 1 };
sub({ id: 'ring_ol', lifetime: RING_LIFE, size: 1.5, sizeOverLifetime: RING, render: { ...ringR, order: -2 } },
  (p) => bandsAt([[0, p[0], 1], [0.7, p[0], 0]]));
sub({ id: 'ring', lifetime: RING_LIFE, size: 1.25, sizeOverLifetime: RING, render: { ...ringR, order: -1 } },
  (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.7, p[2], 0]]));

// Puffs: lobed alpha puffs, flat bands, drifting off the corner, with a dark outline puff behind.
const puff = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
PUFFS.forEach((q, i) => {
  const common = { lifetime: q.life, velocity: q.v, sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.5, 1], [1, 1.25]] as Curve, rotation: i * 70 };
  sub({ ...common, id: `puff${i}_ol`, size: q.size * 1.18, render: { ...puff, order: -4 } },
    (p) => bandsAt([[0, p[0], 1], [0.7, p[0], 1], [0.85, p[0], 0]]));
  sub({ ...common, id: `puff${i}`, size: q.size, render: { ...puff, order: -3 } },
    (p) => bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.75, p[1], 0]]));
});

// Chunks (physical debris, ice shards): crescents that fly off and fall, an outline copy under each body.
const crescent = { mode: 'billboard' as const, texture: 'crescent' as const, blend: 'alpha' as const, intensity: 1 };
CHUNKS.forEach((q, i) => {
  const common = { lifetime: 0.55, velocity: q.v, gravity: 5, rotation: q.rot, sizeOverLifetime: [[0, 0.5], [0.12, 1.15], [0.2, 1], [0.75, 1], [1, 0]] as Curve };
  sub({ ...common, id: `chunk${i}_ol`, size: q.size * 1.45, render: { ...crescent, order: 6 } },
    (p) => bandsAt([[0, p[0], 1], [0.7, p[0], 1]]));
  sub({ ...common, id: `chunk${i}`, size: q.size, render: { ...crescent, order: 7 } },
    (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.7, p[2], 1]]));
});

// Sparks (metal sparks, snow stars): small four-point stars, no outline.
sub({
  id: 'sparks', lifetime: [0.3, 0.45], size: [0.1, 0.16], speed: [1.2, 2.6], maxParticles: 10, bursts: [{ time: 0, count: 8 }],
  shape: { type: 'sphere', radius: 0.05 }, gravity: 3, rotation: [0, 90],
  sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.7, 1], [1, 0]], render: { ...star, order: 8 },
}, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]));

const look = (p: Palette): Record<string, Gradient> => Object.fromEntries(items.map((it) => [it.e.id, it.look(p)]));
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;

export default defineEffect({
  id: 'screen/cracks',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: ELEMENTS.physical! }, ice: { gradients: ELEMENTS.ice! } },
  emitters: items.map((it) => ({ ...it.e, colorOverLifetime: BASE[it.e.id]! })),
});
