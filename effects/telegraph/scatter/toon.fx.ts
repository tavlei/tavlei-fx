// telegraph/scatter, toon (neutral; idle): a coming barrage marked as many small target circles over an area, seen from
// above (rigView elevated). A wide area ring snaps in first (dark outline under a slate band, over a faint ground disc).
// Then small target circles pop in one after another all over the area (0.4 -> 1.35 -> 1): each is a dark outline disc,
// a slate body and a light-slate ring (one band under the landing flash, so the hit is the brightest value). A mid-slate
// fill grows inside every circle as its time runs out. On landing the circle flashes near-white, a ring snaps out
// and a few clean sparks kick up; then the circle shrinks away in steps (fill and body under the flash, the ring, the
// outline last). The landings follow the pop-in order, so the barrage sweeps the area; the area ring thins out last.
//
// Positions: every circle and its landing are reached by unseen carriers (spec/src/bands.ts `carry`) that fire shared
// sub emitters on their death, so all bands of one circle share its centre. Alpha-blended flat bands with dark outer
// bands, so it reads on a light background; no additive layers. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral (as telegraph/line and telegraph/charge_path): a faint blue hue so the neutral reads on any ground. */
const p: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'telegraph', start: 0, end: 1.1 },
  { name: 'impact', start: 1.1, end: 2.0 },
  { name: 'dissipation', start: 2.0, end: 2.5 },
];
const T_END = 2.5;
/** Phase and phase-relative time for a carrier born at absolute time `t` that lives `life` (a carrier fires its death
 * sub emitters only while its phase runs, so one that would outlive its phase moves to the next one). */
const when = (t: number, life = 0): { phase: PhaseName; time: number } => {
  const i = PHASES.findIndex((x) => t >= x.start && t < x.end);
  const ph = t + life > PHASES[i]!.end && PHASES[i + 1] ? PHASES[i + 1]! : PHASES[i]!;
  return { phase: ph.name, time: Math.max(0, t - ph.start) };
};

const R = 1.46; // area radius (m): outermost circle centre 1.09 m + its landing ring 0.27 m, plus a margin
/** Circle spacing and size scale: the relaxed layout below is for a 1.72 m area. */
const K = 0.8;
const CL = 0.05; // carrier life
const WAIT = 0.95; // a circle's time from pop-in to landing
/** Circle centres (x, z) around the area centre, relaxed apart so no two circles touch. */
const SPOTS: Vec3[] = ([
  [0.0, 0.0], [0.72, 0.21], [0.07, 0.69], [-0.67, 0.47], [-0.48, -0.48], [0.32, -0.62], [1.34, -0.22], [0.99, 0.94],
  [0.29, 1.33], [-0.52, 1.26], [-1.35, 0.12], [-1.19, -0.65], [-0.61, -1.22], [0.18, -1.35], [0.99, -0.93],
] as [number, number][]).map(([x, z]): Vec3 => [x * K, 0, z * K]);
/** Pop-in order: hops around the area so new circles appear all over it, not in a sweep from the centre. */
const ORDER = [0, 7, 11, 5, 9, 1, 13, 3, 6, 12, 2, 10, 14, 4, 8];
/** The last three circles land late, so the barrage runs on until the area thins out. */
const POP = (k: number) => 0.12 + k * 0.05 + (k % 3) * 0.008 + Math.max(0, k - 11) * 0.05;

const once = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const } as const;
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'target', ...once, maxParticles: SPOTS.length + 2, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], ...o,
} as Emitter);
const hz = (texture: 'ring_hard' | 'disc', order: number): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order });
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number, order: number) => ({
  size: 1, textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order },
});

/** An unseen carrier that leaves the centre at absolute time `t`, reaches `to` and fires `subs` there. */
const carrier = (id: string, t: number, to: Vec3, subs: string[]): Emitter => ({
  id, phase: when(t, CL).phase, anchor: 'target', ...once, maxParticles: 1, lifetime: CL, size: 0.01,
  bursts: [{ time: when(t, CL).time, count: 1 }], velocity: carry(to, CL), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: hz('disc', 0),
});

const AREA_SUBS = ['area_disc', 'area_back', 'area'];
const SPOT_SUBS = ['spot_back', 'spot_body', 'spot_fill', 'spot_ring'];
const LAND_SUBS = ['land_snap', 'land_flash_back', 'land_flash', 'land_spark'];

/** A curve over seconds, mapped onto a life of `life` seconds. */
const secs = (life: number, pts: [number, number][]): Curve => pts.map(([s, v]) => [Math.min(1, s / life), v]);
/** Pop in (0.4 -> 1.35 -> 1), hold to the landing, then a kick and a stepped shrink that ends at `end` s. */
const spotSize = (life: number, kick: number): Curve => secs(life, ([
  [0, 0.4], [0.05, 1.35], [0.1, 0.94], [0.14, 1], [WAIT - 0.001, 1], [WAIT + 0.03, kick], [life - 0.06, 0.75], [life - 0.03, 0.45], [life, 0.2],
] as [number, number][]).filter(([s], i) => i < 6 || s > WAIT + 0.03));
/** The circle dies under its landing flash (the flash is wider than the circle until it shrinks away). */
const BACK_LIFE = WAIT + 0.05;
const RING_LIFE = WAIT + 0.05;
const BODY_LIFE = WAIT + 0.04;
/** The fill grows from the centre to the ring as time runs out, with a small tick at each third. */
const FILL_SIZE: Curve = secs(BODY_LIFE, [
  [0, 0], [0.04, 0.3], [0.08, 0.26], [0.32, 0.4], [0.35, 0.44], [0.38, 0.4], [0.62, 0.66], [0.65, 0.74], [0.68, 0.7], [WAIT - 0.06, 0.94], [WAIT - 0.03, 1.04], [WAIT, 1], [BODY_LIFE, 1],
]);
const fa = (s: number, life: number) => Math.min(0.999, s / life);
/** The area holds until the last landing, then thins out in steps and is gone before the end. */
const AREA_END = T_END - 0.12 - CL;
const AREA_OUT = 2.1 - CL;
const areaSize = (life: number, pop: number): Curve => secs(life, [
  [0, 0.5], [0.06, pop], [0.1, 0.97], [0.13, 1], [AREA_OUT, 1], [AREA_OUT + 0.12, 0.95], [life - 0.04, 0.9], [life, 0.86],
]);

const G: Record<string, Gradient> = {
  carrier: hidden,
  area_disc: bandsAt([[0, p[1], 0.32], [fa(AREA_OUT, AREA_END), p[1], 0.18], [fa(AREA_OUT + 0.14, AREA_END), p[1], 0.07]]),
  area_back: bandsAt([[0, p[0], 0.95], [fa(AREA_OUT + 0.04, AREA_END - 0.02), p[0], 0.65], [fa(AREA_OUT + 0.16, AREA_END - 0.02), p[0], 0.3]]),
  area: bandsAt([[0, p[3], 1], [0.08, p[2], 1], [fa(AREA_OUT, AREA_END - 0.04), p[2], 0.7], [fa(AREA_OUT + 0.12, AREA_END - 0.04), p[1], 0.4]]),
  spot_back: bandsAt([[0, p[0], 1]]),
  spot_body: bandsAt([[0, p[1], 0.92]]),
  spot_fill: bandsAt([[0, p[2], 1]]),
  spot_ring: bandsAt([[0, p[3], 1]]),
  land_snap: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.85]]),
  land_flash_back: bandsAt([[0, p[0], 0.9], [0.55, p[1], 0.8]]),
  land_flash: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
  land_spark: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
};

const emitters: Emitter[] = [
  // Ground: a faint area disc, then the area ring (dark outline band under a slate band) snaps in at the true radius.
  carrier('area_go', 0, [0, 0, 0], AREA_SUBS),
  sub({ id: 'area_disc', maxParticles: 1, lifetime: AREA_END, size: (2 * R) / 0.9, render: hz('disc', -3), sizeOverLifetime: areaSize(AREA_END, 1.06) }),
  sub({ id: 'area_back', maxParticles: 1, lifetime: AREA_END - 0.02, ...flatRing(R - 0.03, R + 0.11, -2), sizeOverLifetime: areaSize(AREA_END - 0.02, 1.12) }),
  sub({ id: 'area', maxParticles: 1, lifetime: AREA_END - 0.04, ...flatRing(R, R + 0.07, -1), sizeOverLifetime: areaSize(AREA_END - 0.04, 1.12) }),
  // Carriers: one to each circle at its pop-in, one more at its landing.
  ...ORDER.map((s, k) => carrier(`spot_go_${k}`, POP(k), SPOTS[s]!, SPOT_SUBS)),
  ...ORDER.map((s, k) => carrier(`land_go_${k}`, POP(k) + WAIT, SPOTS[s]!, LAND_SUBS)),
  // A target circle: dark outline disc, slate body, growing fill, near-white ring on top.
  sub({ id: 'spot_back', lifetime: BACK_LIFE, size: 0.66 * K, sizeOverLifetime: spotSize(BACK_LIFE, 1.12), render: hz('disc', 0) }),
  sub({ id: 'spot_body', lifetime: BODY_LIFE, size: 0.5 * K, sizeOverLifetime: spotSize(BODY_LIFE, 1.1), render: hz('disc', 1) }),
  sub({ id: 'spot_fill', lifetime: BODY_LIFE, size: 0.46 * K, sizeOverLifetime: FILL_SIZE, render: hz('disc', 2) }),
  sub({ id: 'spot_ring', lifetime: RING_LIFE, ...flatRing(0.2 * K - 0.005, 0.275 * K, 3), sizeOverLifetime: spotSize(RING_LIFE, 1.14) }),
  // Landing: a ring snaps out, the circle flashes near-white, clean sparks kick up and fall back.
  sub({
    id: 'land_snap', lifetime: 0.24, size: 0.6, render: hz('ring_hard', 4),
    // Stays inside the area ring, also from the outermost circle (see R).
    sizeOverLifetime: [[0, 0.6], [0.3, 0.88], [0.65, 0.97], [1, 1]],
  }),
  ...([['land_flash_back', 0.8, 5], ['land_flash', 0.7, 6]] as const).map(([id, size, order]) => sub({
    id, lifetime: 0.16, size: size * K, render: hz('disc', order),
    sizeOverLifetime: [[0, 0.9], [0.18, 1.3], [0.45, 1.12], [0.62, 0.6], [0.8, 0.25], [1, 0]],
  })),
  sub({
    id: 'land_spark', lifetime: [0.24, 0.3], size: [0.2, 0.25], speed: [0.6, 0.9], maxParticles: 6 * (SPOTS.length + 1),
    // Chunky shards in a short upward fountain: little sideways speed, so they stay over their circle.
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 2.0, 0], gravity: 9,
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [0.8, 0.5], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 7 },
  }),
];

export default defineEffect({
  id: 'telegraph/scatter',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: T_END,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G[e.id] ?? G.carrier!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G[e.id] ?? G.carrier! })),
  rigView: 'elevated',
});
