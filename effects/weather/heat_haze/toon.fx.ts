// weather/heat_haze, toon (fire; idle): heat shimmering up off hot ground across the whole view. Along the ground line
// a row of long, flat, lobed heat sheets lies in flat bands: a dark scorched red edge low, a saturated orange body and
// a warm near-white core stripe on top (the brightest value), breathing slowly. Out of them wide S-shaped heat waves
// (each two crescent arcs, one arching up and one dipping down, in two bands: an orange stroke with an amber inner
// band) rise slowly all across the width, swell in and fold away; now and then a single ember rises.
// The loop is the whole effect: every slot repeats once per period, and a prewarm (hidden seeds drop aged waves along
// their paths at the start) makes the first frame show the same steady state as the last, so the loop has no seam.
// Every part is placed by an invisible carrier that flies from the source to its spot on the ground line and fires the
// part there on death (`carry`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Idle tier = a little lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Fire ramp of taxonomy/element.yaml, dark to light, barely muted so the orange stays saturated. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.08));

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

/** Loop period (s); the whole effect is one loop. */
const P = 4;
const CL = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** The ground line relative to the source (rig point y = 1, floor y = 0). */
const GY = -1;
/** Half width of the view at the source depth plus a margin, so the haze reaches both frame edges. */
const HW = 2.6;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const seed = (id: string, at: Vec3, times: number[], subs: string[], loop = true) => em({
  id, phase: 'loop', loop, maxParticles: times.length + 1, lifetime: CL, size: 0.01,
  bursts: times.map((time) => ({ time, count: 1 })), velocity: carry(at, CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

// ---------------------------------------------------------------- ground sheets
/** Heat sheets: long lobed `puff`s stretched along x by an almost still drift (length = size + drift * stretch). */
const DRIFT = 0.002;
/** Sheet rows: [id, height above ground, length, width, colour, alpha, slot spacing, order]. The core stripe is the
 * brightest value and sits over the orange body; the scorch is a dark edge under both. */
const ROWS = [
  ['scorch', 0.03, 1.35, 0.24, F[1]!, 0.85, 0.9, -3],
  ['heat_body', 0.1, 1.5, 0.3, F[2]!, 0.85, 1.0, -2],
  ['heat_core', 0.13, 1.2, 0.13, F[4]!, 0.95, 1.0, -1],
] as const;
const breath = (k: number): Curve => [[0, 1], [0.25 + 0.1 * k, 1.06], [0.6, 0.96], [1, 1]];

// ---------------------------------------------------------------- heat waves
/** Wave lanes across the width: x, height above ground, depth z and the first launch in the period (two per period).
 * Lanes alternate between two launch times, so the waves alive at the loop start have just two ages and the prewarm
 * needs one copy set per age (each mesh layer is its own draw call). */
const LAUNCH = [0.3, 1.3];
const LANES = Array.from({ length: 7 }, (_, i) => {
  const x = -HW + 0.4 + (i * (2 * HW - 0.8)) / 6 + (((i * 5) % 3) - 1) * 0.08;
  return { x, y: 0.1 + ((i * 3) % 4) * 0.07, z: ((i * 3) % 5) * 0.2 - 0.5, b: LAUNCH[i % 2]! };
});
const WAVE_L = 2.7;
const WAVE_UP: Vec3 = [0, 0.28, 0];
/** Arc radius (m): the mesh is built at radius 1 and scaled by the particle size. */
const WAVE_R = 0.24;
/** Swell in, then hold the size (the two arcs scale about their own centres, so they only join at size 1); the bands
 * cut out at the end instead of shrinking (no specks). */
const WAVE_CURVE: Curve = [[0, 0.82], [0.08, 1.04], [0.16, 1], [1, 1]];
/** Arcs of one wave `[id, yaw, side]`: an arch bulging up (yaw 90) left of the joint and an arc dipping down (yaw 270)
 * right of it; each circle centre sits `WAVE_R` from the joint along the 72 degree line, so the arcs meet tangent in
 * an S on its side, their tapered tips overlapping a little. */
const JOIN = (72 * Math.PI) / 180;
const ARCS: [string, number, number][] = [['up', 90, -1], ['dn', 270, 1]];
/** Bands `[id, radius, width, arc deg, colour, alpha, order]`: an orange stroke with an amber inner band down its middle. */
const WAVE_BANDS: [string, number, number, number, string, number, number][] = [
  ['o', 1, 0.6, 170, F[2]!, 0.95, 1],
  ['i', 0.9, 0.3, 150, F[3]!, 1, 2],
];
const waveEmitter = (arc: string, yaw: number, band: (typeof WAVE_BANDS)[number]): Emitter => {
  const [id, radius, width, deg, c, a, order] = band;
  return em({
    id: `wave_${arc}_${id}`, sub: true, maxParticles: 24, bursts: [{ time: 0, count: 1 }], lifetime: WAVE_L, size: WAVE_R,
    velocity: WAVE_UP, rotation3d: [90, yaw, 0], sizeOverLifetime: WAVE_CURVE, colorOverLifetime: bandsAt([[0, c, a], [0.9, c, 0]]),
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius, width, arc: deg, segments: 32 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
  });
};

const build = (): Emitter[] => {
  const out: Emitter[] = [];
  // Sheets: one slot per position and row; each lives a period (and a carrier flight) and is reborn in place.
  for (const [id, h, len, width, color, a, gap, order] of ROWS) {
    const n = Math.ceil((2 * HW) / gap) + 1;
    const xs = Array.from({ length: n }, (_, i) => -HW + i * gap + (id === 'scorch' ? gap / 2 : 0));
    xs.forEach((x, i) => out.push(seed(`${id}${i}_seed`, [x, GY + h, -0.4 - (i % 2) * 0.3], [0], [id])));
    out.push(em({
      id, sub: true, maxParticles: 2 * n + 2, bursts: [{ time: 0, count: 1 }], size: width, lifetime: P + 0.06,
      sizeOverLifetime: breath(ROWS.findIndex((r) => r[0] === id)), colorOverLifetime: bandsAt([[0, color, a]]),
      velocity: [DRIFT, 0, 0], render: { mode: 'stretched', stretch: (len - width) / DRIFT, texture: 'puff', blend: 'alpha', intensity: 1, order },
    }));
  }
  // Waves: each lane launches two per period; each arc has its own carrier (at its circle centre). One emitter per arc
  // and band serves every lane.
  const arcAt = (l: (typeof LANES)[number], sideSign: number, lift = 0): Vec3 =>
    [l.x + sideSign * WAVE_R * Math.sin(JOIN), GY + l.y + 0.25 + sideSign * WAVE_R * Math.cos(JOIN) + lift, l.z];
  // Prewarm: the waves of the previous period still rising at the loop start, one copy set per age.
  const ages = [...new Set(LANES.flatMap((l) => [P - l.b, P / 2 - l.b]).filter((a) => a > 0 && a < WAVE_L * 0.88))];
  for (const [arc, yaw, sideSign] of ARCS) {
    const subs = WAVE_BANDS.map((band) => waveEmitter(arc, yaw, band));
    out.push(...subs);
    const pre = ages.map((age, j) => {
      const f = age / WAVE_L;
      return subs.map((e) => ({
        ...e, id: `${e.id}_pre${j}`, maxParticles: LANES.length, lifetime: WAVE_L - age,
        sizeOverLifetime: tailCurve(WAVE_CURVE, f), colorOverLifetime: tailGradient(e.colorOverLifetime, f),
      }));
    });
    pre.forEach((set) => out.push(...set));
    for (const [i, l] of LANES.entries()) {
      out.push(seed(`wave${i}_${arc}_seed`, arcAt(l, sideSign), [l.b, l.b + P / 2], subs.map((e) => e.id)));
      ages.forEach((age, j) => {
        if (age !== P - l.b && age !== P / 2 - l.b) return;
        out.push(seed(`wave${i}_${arc}_pre${j}_seed`, arcAt(l, sideSign, WAVE_UP[1] * age), [0], pre[j]!.map((e) => e.id), false));
      });
    }
  }
  // Embers: rare, from a few spots, rising and wobbling, stepping from cream to orange to red as they shrink away.
  [[-1.7, -0.3], [-0.4, 0.1], [0.9, -0.5], [2.0, 0]].forEach(([x, z], i) => {
    out.push(seed(`ember${i}_seed`, [x!, GY + 0.15, z!], [0.4 + i * 0.9, 0.4 + i * 0.9 + P / 2], ['ember']));
  });
  out.push(em({
    id: 'ember', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: [1.5, 1.8], size: [0.07, 0.09],
    velocity: [0, 0.8, 0], noise: { strength: 0.5, frequency: 1.6, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.35, F[3]!, 1], [0.7, F[2]!, 1]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }));
  return out;
};

const EMITTERS = build();

export default defineEffect({
  id: 'weather/heat_haze',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: Object.fromEntries(EMITTERS.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters: EMITTERS,
});
