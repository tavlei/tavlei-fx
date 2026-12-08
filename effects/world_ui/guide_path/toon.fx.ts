// world_ui/guide_path, toon (neutral; idle): a trail of glowing dots on the ground that leads the way. Seven flat dots
// lie along a gentle S across the ground, a little bigger toward the far end, which carries a thin target ring (the
// destination). Each dot is three flat bands: a dark outline disc, a grey body, a small pale pip on top. Once per loop
// a light runs along the trail: each dot in turn gives a short squash (anticipation), pops past its size with a
// near-white pip (the brightest value, on one dot at a time) and a cool tinted body (the one hue accent), bounces and
// settles, and steps back down to grey in bands, so a comet tail of stepped values follows the front. When the light
// reaches the destination, its ring pops, a thin tinted ring ripples out along the ground and steps darker as it runs,
// and a few clean sparks flick up. A faint tinted halo under each dot (two steps: wide when lit, small at rest) gives
// the idle tier its soft read. The loop is seamless: every dot lives exactly one period and is reborn in the same
// state; the ripple and sparks die before the period ends. Elevated rig view (it lies flat). Numbers are art, tuned by
// eye on the factory renders; none is a target.
import { carry, STEP, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
const c = {
  ink: N[0],
  rest: N[1],
  mid: N[2],
  hi: N[3],
  core: N[4],
  /** The one hue accent: a muted cool cyan on the lit body, the ripple and the sparks (idle: low saturation). */
  tint: '#a9d4de',
  tintDeep: '#7fa9b4',
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s): one run of light along the trail per period. */
const P = 2.4;
/** Carrier life: an unseen carrier sets each dot on its spot and fires it CARRY into the period. */
const CARRY = 0.05;
/** Dot life: one period and one step, so each dot is reborn on the step its predecessor goes (seamless). */
const L = P + STEP;
/** Loop time (s) as a fraction of a dot's life (dots are born at CARRY). */
const u = (t: number) => Math.min(1, Math.max(0, (t - CARRY) / L));

/** Dots along the trail: x from -1.5 to 1.5 m, z on a gentle S, scale growing toward the destination. */
const COUNT = 7;
const DOTS = Array.from({ length: COUNT }, (_, k) => ({
  k,
  at: [-1.62 + 0.5 * k, 0, 0.42 * Math.sin((2 * Math.PI * k) / (COUNT - 1))] as Vec3,
  scale: 0.86 + (0.22 * k) / (COUNT - 1),
  /** The light peaks on this dot at loop time T (s): one dot per sheet frame (frames at 0.1 + 0.2 i s). */
  T: 0.3 + 0.2 * k,
}));
const LAST = DOTS[COUNT - 1]!;

/** Dot scale: still, a one-frame squash before the light, a pop past size, a bounce, settle. */
const popCurve = (T: number, peak = 1.45): Curve => [
  [0, 1], [u(T - 0.27), 1], [u(T - 0.2), 0.84], [u(T - 0.04), 0.84], [u(T), peak], [u(T + 0.06), peak],
  [u(T + 0.18), 0.93], [u(T + 0.38), 1.04], [u(T + 0.6), 1], [1, 1],
];
/** Halo scale: small at rest, wide while the dot is lit (two flat steps). */
const haloCurve = (T: number): Curve => [
  [0, 0.7], [u(T - 0.03), 0.7], [u(T), 1.05], [u(T + 0.14), 1.05], [u(T + 0.16), 0.7], [1, 0.7],
];
/** Body: grey at rest, the cool tint when lit, steps down through mid grey back to rest. */
const bodyCol = (T: number): Gradient => bandsAt([
  [0, c.rest, 1], [u(T - 0.03), c.tint, 1], [u(T + 0.32), c.mid, 1], [u(T + 0.72), c.rest, 1],
]);
/** Pip: mid grey at rest, near-white on the light's front only, then pale, then back. */
const pipCol = (T: number): Gradient => bandsAt([
  [0, c.mid, 1], [u(T - 0.03), c.core, 1], [u(T + 0.12), c.hi, 1], [u(T + 0.72), c.mid, 1],
]);
const haloCol = (T: number): Gradient => bandsAt([
  [0, c.tint, 0.02], [u(T - 0.03), c.tint, 0.045], [u(T + 0.16), c.tint, 0.02],
]);

const flat = (col: string, a = 1): Gradient => bandsAt([[0, col, a]]);
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const lying = (size: number, order: number, texture: 'disc' | 'ring_hard' = 'disc') => ({
  size, render: { mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) },
});
const ringMesh = (inner: number, outer: number, order: number) => ({
  size: 1, textureSheet: FLAT,
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order ? { order } : {}),
  },
});

type Sub = Partial<Emitter> & Pick<Emitter, 'id' | 'size' | 'render' | 'colorOverLifetime'>;
const sub = (o: Sub): Emitter => ({
  sub: true, anchor: 'source', space: 'local', loop: false, maxParticles: 2, lifetime: L, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, ...o,
} as Emitter);

/** An unseen carrier that flies from the source to `at` and fires `subs` there `time + CARRY` into each period. */
const carrier = (id: string, at: Vec3, time: number, subs: string[]): Emitter => ({
  id, phase: 'loop', anchor: 'source', space: 'local', loop: true, maxParticles: 2, lifetime: CARRY, speed: 0,
  size: 0.01, rate: 0, bursts: [{ time, count: 1 }], shape: { type: 'point' }, velocity: carry(at, CARRY),
  colorOverLifetime: flat(c.ink, 0), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** Dot band sizes (m) before the per-dot scale: outline disc, body, pip. */
const INK = 0.35, BODY = 0.27, PIP = 0.12, HALO = 0.72;

const carriers: Emitter[] = [];
const halos: Emitter[] = [];
const inks: Emitter[] = [];
const bodies: Emitter[] = [];
const pips: Emitter[] = [];
for (const d of DOTS) {
  const ids = [`halo${d.k}`, `ink${d.k}`, `body${d.k}`, `pip${d.k}`];
  if (d === LAST) ids.push('dest_ink', 'dest');
  carriers.push(carrier(`at${d.k}`, d.at, 0, ids));
  const pop = popCurve(d.T);
  halos.push(sub({ id: ids[0]!, ...lying(HALO * d.scale, -1), sizeOverLifetime: haloCurve(d.T), colorOverLifetime: haloCol(d.T) }));
  inks.push(sub({ id: ids[1]!, ...lying(INK * d.scale, 0), sizeOverLifetime: pop, colorOverLifetime: flat(c.ink) }));
  bodies.push(sub({ id: ids[2]!, ...lying(BODY * d.scale, 1), sizeOverLifetime: pop, colorOverLifetime: bodyCol(d.T) }));
  pips.push(sub({ id: ids[3]!, ...lying(PIP * d.scale, 2), sizeOverLifetime: popCurve(d.T, 1.6), colorOverLifetime: pipCol(d.T) }));
}

/** Destination ring round the last dot: a dark outline band under a grey band that turns pale as the light lands. */
const DR = 0.36 * LAST.scale;
const destPop = popCurve(LAST.T, 1.22);
const dest: Emitter[] = [
  sub({ id: 'dest_ink', ...ringMesh(DR - 0.05, DR + 0.05, 0), sizeOverLifetime: destPop, colorOverLifetime: flat(c.ink) }),
  sub({
    id: 'dest', ...ringMesh(DR - 0.025, DR + 0.025, 1), sizeOverLifetime: destPop,
    colorOverLifetime: bandsAt([[0, c.mid, 1], [u(LAST.T - 0.03), c.hi, 1], [u(LAST.T + 0.32), c.mid, 1]]),
  }),
];

/** On arrival: a tinted ripple runs out from the destination, and clean sparks flick up off it. */
const arrive: Emitter[] = [
  carrier('arrive', LAST.at, LAST.T - CARRY, ['ripple', 'sparks']),
  sub({
    id: 'ripple', lifetime: 0.42, ...ringMesh(DR - 0.02, DR + 0.02, -1),
    sizeOverLifetime: [[0, 1.05], [0.25, 1.4], [0.6, 1.62], [1, 1.72]],
    colorOverLifetime: bandsAt([[0, c.tint, 1], [0.5, c.tintDeep, 1], [0.8, c.tintDeep, 0.7]]),
  }),
  sub({
    id: 'sparks', lifetime: [0.3, 0.34], maxParticles: 8, bursts: [{ time: 0, count: 7 }], speed: [1.3, 1.5],
    shape: { type: 'circle', radius: 0.3 }, velocity: [0, 1.6, 0], size: [0.15, 0.17],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.7, 0.8], [1, 0]],
    colorOverLifetime: bandsAt([[0, c.hi, 1], [0.3, c.tint, 1], [0.65, c.tintDeep, 1]]),
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

// Back to front within each order: halos (-1) and the ripple, outline discs and the destination outline (0), bodies and
// the destination ring (1), pips (2), sparks (3). Carriers first; they draw nothing.
const emitters: Emitter[] = [
  ...carriers, arrive[0]!, ...halos, arrive[1]!, ...inks, dest[0]!, ...bodies, dest[1]!, ...pips, arrive[2]!,
];

export default defineEffect({
  id: 'world_ui/guide_path',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
