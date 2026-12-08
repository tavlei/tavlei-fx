// screen/ink_splat, toon (poison, water; basic): dark splats hit the view and drip away, a short full-screen cue.
// Anticipation: a dark glob flies up to the first splat spot, growing as it comes at the camera. Impact: three splats land one after
// another, each a lobed puff in flat bands (dark outline, dark body, a mid inner lobe, a near-white gloss highlight, the
// brightest spot) with a scale pop, splash spokes with a round drop at each tip, and loose droplets around it.
// Dissipation: drips run down from each splat and stretch as they speed up; bubbles (poison) or foam beads (water) swell
// and pop on the ink; then the highlight goes, the inner lobe goes and each splat steps down in size and is cut, the
// first splat first; the drips go last. The last frame is clean.
// poison: bubbles, drips (greens). water: droplets, foam (blues). Basic tier: three small splats, the middle of the
// view stays clear. In a game the layers sit on a camera-facing plane at the source (the render rig's view: about
// 2.19 m from the centre to an edge, centre 1 m above the source).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { capsule, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const T_IMPACT = 0.125;
const T_DISS = 0.45;
const END = 1.5;
const CARRY = 0.05;
const E = 0.003;

const hidden = bandsAt([[0, '#000000', 0]]);
type Look = (p: Palette) => Gradient;
type Item = { e: Emitter; look: Look };
const items: Item[] = [];
const put = (e: Omit<Emitter, 'colorOverLifetime'>, look: Look) => items.push({ e: { ...e, colorOverLifetime: [] } as Emitter, look });

const base = { anchor: 'source' as const, loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const };
const PHASES = [
  { name: 'anticipation' as const, start: 0, end: T_IMPACT },
  { name: 'impact' as const, start: T_IMPACT, end: T_DISS },
  { name: 'dissipation' as const, start: T_DISS, end: END },
];
/** A burst fires only inside its phase (the web runtime plays each phase for its own length): pick the phase by time. */
const phaseOf = (t: number) => PHASES.find((p) => t >= p.start && t < p.end) ?? PHASES[0]!;
let nCarrier = 0;
/** An unseen carrier that fires `subs` at `at` (m from the source) at absolute time `t`. */
const fireAt = (t: number, at: Vec3, subs: string[], life = CARRY) => {
  const b = Math.max(0, t - life - 0.012);
  const ph = phaseOf(b);
  return put({
    ...base, id: `c${nCarrier++}`, phase: ph.name, maxParticles: 1, lifetime: life, size: 0.01,
    bursts: [{ time: +(b - ph.start).toFixed(4), count: 1 }], velocity: carry(at, life),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }, () => hidden);
};
const sub = (e: Omit<Emitter, 'colorOverLifetime' | 'sub' | 'maxParticles'> & { maxParticles?: number }, look: Look) =>
  put({ ...base, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...e, sub: true } as Emitter, look);

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], 0];
const polar = (r: number, deg: number): Vec3 => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180), 0];
const r4 = (x: number) => +x.toFixed(4);
/** Pop (0.4 -> 1.35 -> 1) over `pop` seconds from birth `t0`, hold, then hard steps at the absolute times `cuts`
 * (sizes `steps`). A cut at the end of life just ends it. */
function popCurve(t0: number, life: number, pop: number, cuts: number[], steps: number[], from = 0.4, peak = 1.35, pk = 0.45): Curve {
  const u = (t: number) => r4(Math.min(Math.max(t / life, 0), 1));
  const c: [number, number][] = [[0, from], [u(pop * pk), peak], [u(pop), 1]];
  let v = 1;
  cuts.forEach((t, i) => {
    const a = u(t - t0);
    if (a >= 1 - E || a <= c[c.length - 1]![0]) return;
    c.push([a, v]);
    v = steps[i] ?? 0;
    c.push([r4(a + E), v]);
  });
  if (c[c.length - 1]![0] < 1) c.push([1, v]);
  return c;
}

const disc = { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 };
const puff = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
const ringT = { mode: 'billboard' as const, texture: 'ring_hard' as const, blend: 'alpha' as const, intensity: 1 };
const O_OL = -3;
const O_BODY = -2;
const O_IN = -1;
const O_HI = 0;

type Splat = {
  at: Vec3; size: number; t: number; end: number; rot: number;
  spokes: [deg: number, len: number][]; drops: [deg: number, dist: number, size: number][];
  drips: [dx: number, w: number, extra: number][]; bubbles: [dx: number, dy: number, size: number, t: number][];
};
/** Three splats, landing one after another; `size` is the puff size (its lobes span about 0.86 of it). */
const SPLATS: Splat[] = [
  {
    at: [-1.2, 2.02, 0], size: 1.15, t: T_IMPACT, end: 1.1, rot: 15,
    spokes: [[150, 0.78], [205, 0.66], [40, 0.7], [95, 0.6], [300, 0.62]],
    drops: [[178, 0.95, 0.15], [70, 0.84, 0.13], [15, 0.9, 0.12], [255, 0.78, 0.12]],
    drips: [[-0.1, 0.15, 0.22], [0.17, 0.12, 0.12]],
    bubbles: [[-0.12, 0.12, 0.2, 0.2], [0.2, -0.05, 0.16, 0.3], [0.0, -0.2, 0.14, 0.38]],
  },
  {
    at: [1.18, 1.55, 0], size: 0.95, t: 0.27, end: 1.2, rot: 60,
    spokes: [[20, 0.72], [80, 0.62], [130, 0.66], [335, 0.6], [235, 0.56]],
    drops: [[105, 0.85, 0.13], [355, 0.9, 0.14], [165, 0.8, 0.12]],
    drips: [[0.08, 0.14, 0.15], [-0.14, 0.11, 0.08]],
    bubbles: [[0.1, 0.12, 0.17, 0.25], [-0.14, -0.08, 0.13, 0.35]],
  },
  {
    at: [0.4, 0.15, 0], size: 0.8, t: 0.4, end: 1.28, rot: 110,
    spokes: [[340, 0.66], [60, 0.58], [190, 0.62], [120, 0.55]],
    drops: [[25, 0.85, 0.12], [150, 0.82, 0.12], [225, 0.78, 0.11]],
    drips: [[0.04, 0.13, 0.08]],
    bubbles: [[-0.08, 0.08, 0.15, 0.2], [0.14, -0.06, 0.12, 0.3]],
  },
];

SPLATS.forEach((s, si) => {
  const B = s.size;
  const R = B * 0.43; // visual radius of the puff
  const life = s.end - s.t;
  const tag = `s${si}`;
  // Exit: three hard steps, one frame apart (frames are 0.125 s apart on the sheet).
  const cuts = [s.end - 0.36, s.end - 0.24, s.end - 0.12, s.end];
  const steps = [0.78, 0.55, 0.3, 0];
  const main = popCurve(s.t, life, 0.27, cuts, steps, 0.4, 1.35, 0.55);

  // ---- Anticipation: a glob flies up from the source to the spot, growing as it comes at the camera; the splat
  // replaces it where it lands.
  const GLOB = 0.11;
  const g0 = s.t - GLOB;
  const ph = phaseOf(g0);
  const gv: Vec3 = [s.at[0] / GLOB, s.at[1] / GLOB, 0];
  const grow: Curve = [[0, 0.35], [0.5, 0.65], [1, 1.05]];
  const glob = (id: string, size: number, order: number, look: Look) =>
    put({ ...base, id, phase: ph.name, maxParticles: 1, lifetime: GLOB, size, velocity: gv, sizeOverLifetime: grow,
      bursts: [{ time: r4(g0 - ph.start), count: 1 }], render: { ...disc, order } }, look);
  glob(`${tag}_glob_ol`, B * 0.62, O_OL, (p) => bandsAt([[0, p[0], 1]]));
  glob(`${tag}_glob`, B * 0.5, O_BODY, (p) => bandsAt([[0, p[1], 1]]));

  // ---- The splat puff: outline, body, inner lobe (up-left of the centre), gloss highlight.
  fireAt(s.t, s.at, [`${tag}_ol`, `${tag}_body`]);
  sub({ id: `${tag}_ol`, lifetime: life, size: B * 1.12, rotation: s.rot, sizeOverLifetime: main, render: { ...puff, order: O_OL } },
    (p) => bandsAt([[0, p[0], 1]]));
  sub({ id: `${tag}_body`, lifetime: life, size: B, rotation: s.rot, sizeOverLifetime: main, render: { ...puff, order: O_BODY } },
    (p) => bandsAt([[0, p[1], 1]]));
  const inAt = add(s.at, [-0.1 * B, 0.08 * B, 0]);
  const inLife = cuts[1]! - s.t;
  fireAt(s.t, inAt, [`${tag}_in`]);
  sub({ id: `${tag}_in`, lifetime: inLife, size: B * 0.58, rotation: s.rot + 40, sizeOverLifetime: popCurve(s.t, inLife, 0.27, [cuts[0]!, inLife + s.t], [0.78, 0], 0.4, 1.35, 0.55), render: { ...puff, order: O_IN } },
    (p) => bandsAt([[0, p[2], 1]]));
  // Highlight: one bigger and one small gloss disc; the bigger steps down a band, then both are cut before the exit.
  const hiLife = cuts[0]! - 0.02 - s.t;
  const hiCurve = popCurve(s.t + 0.02, hiLife, 0.16, [s.t + 0.02 + hiLife * 0.8], [0.7, 0], 0.2, 1.4);
  fireAt(s.t + 0.02, add(s.at, [-0.2 * B, 0.17 * B, 0]), [`${tag}_hi`]);
  sub({ id: `${tag}_hi`, lifetime: hiLife, size: B * 0.24, sizeOverLifetime: hiCurve, render: { ...disc, order: O_HI } },
    (p) => bandsAt([[0, p[4], 1], [0.62, p[3], 1]]));
  fireAt(s.t + 0.04, add(s.at, [-0.04 * B, 0.26 * B, 0]), [`${tag}_hi2`]);
  sub({ id: `${tag}_hi2`, lifetime: hiLife - 0.06, size: B * 0.12, sizeOverLifetime: hiCurve, render: { ...disc, order: O_HI } },
    (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]]));

  // ---- Splash spokes: a capsule from inside the puff out to a round drop at its tip.
  s.spokes.forEach(([deg, len], k) => {
    const w = B * 0.085;
    const wOl = w + 0.05;
    const a = add(s.at, polar(R * 0.5, deg));
    const b = add(s.at, polar(B * len, deg));
    const reach = wOl / 2;
    const sLife = s.end - 0.42 - 0.03 * k - (s.t + 0.02);
    const sCurve = popCurve(s.t + 0.02, sLife, 0.12, [s.t + 0.02 + sLife - 0.12, s.t + 0.02 + sLife], [0.6, 0], 0.6, 1.4);
    const cOl = capsule(a, b, wOl, { drift: 0.02, reach });
    const cBody = capsule(a, b, w, { drift: 0.02, reach });
    fireAt(s.t + 0.02, cOl.head, [`${tag}_sp${k}_ol`, `${tag}_sp${k}`]);
    sub({ id: `${tag}_sp${k}_ol`, lifetime: sLife, size: wOl, velocity: cOl.velocity, sizeOverLifetime: sCurve, render: { mode: 'stretched', stretch: cOl.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: O_OL } },
      (p) => bandsAt([[0, p[0], 1]]));
    sub({ id: `${tag}_sp${k}`, lifetime: sLife, size: w, velocity: cBody.velocity, sizeOverLifetime: sCurve, render: { mode: 'stretched', stretch: cBody.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: O_BODY } },
      (p) => bandsAt([[0, p[1], 1]]));
    // Tip drop.
    const d = B * 0.2;
    fireAt(s.t + 0.02, b, [`${tag}_tip${k}_ol`, `${tag}_tip${k}`]);
    sub({ id: `${tag}_tip${k}_ol`, lifetime: sLife, size: (d + 0.05) / 0.9, sizeOverLifetime: sCurve, render: { ...disc, order: O_OL } }, (p) => bandsAt([[0, p[0], 1]]));
    sub({ id: `${tag}_tip${k}`, lifetime: sLife, size: d / 0.9, sizeOverLifetime: sCurve, render: { ...disc, order: O_BODY } }, (p) => bandsAt([[0, p[1], 1]]));
  });

  // ---- Loose droplets around the splat, mid band, they go before the spokes.
  s.drops.forEach(([deg, dist, size], k) => {
    const t0 = s.t + 0.03 + 0.015 * k;
    const dLife = s.end - 0.5 - 0.035 * k - t0;
    const dCurve = popCurve(t0, dLife, 0.12, [t0 + dLife - 0.12, t0 + dLife], [0.75, 0], 0.6, 1.45);
    fireAt(t0, add(s.at, polar(B * dist, deg)), [`${tag}_dr${k}_ol`, `${tag}_dr${k}`]);
    sub({ id: `${tag}_dr${k}_ol`, lifetime: dLife, size: (size + 0.05) / 0.9, sizeOverLifetime: dCurve, render: { ...disc, order: O_OL } }, (p) => bandsAt([[0, p[0], 1]]));
    sub({ id: `${tag}_dr${k}`, lifetime: dLife, size: size / 0.9, sizeOverLifetime: dCurve, render: { ...disc, order: O_BODY } }, (p) => bandsAt([[0, p[2], 1], [0.55, p[1], 1]]));
  });

  // ---- Drips: a stretched band that runs down and lengthens as it speeds up, a round drop at its head.
  s.drips.forEach(([dx, w, extra], k) => {
    const t0 = s.t + 0.12 + 0.05 * k;
    const dLife = Math.min(s.end + extra, 1.37) - t0;
    const v: Vec3 = [0, -0.35, 0];
    const g = 1.0;
    const exit = popCurve(t0, dLife, 0.1, [t0 + dLife - 0.26, t0 + dLife - 0.13, t0 + dLife], [0.8, 0.62, 0], 0.5, 1.25);
    const at = add(s.at, [dx * B, -R * 0.62, 0]);
    fireAt(t0, at, [`${tag}_dp${k}_ol`, `${tag}_dp${k}`, `${tag}_db${k}_ol`, `${tag}_db${k}`]);
    const strip = (order: number) => ({ mode: 'stretched' as const, stretch: 0.6, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order });
    sub({ id: `${tag}_dp${k}_ol`, lifetime: dLife, size: w + 0.05, velocity: v, gravity: g, sizeOverLifetime: exit, render: strip(O_OL) }, (p) => bandsAt([[0, p[0], 1]]));
    sub({ id: `${tag}_dp${k}`, lifetime: dLife, size: w, velocity: v, gravity: g, sizeOverLifetime: exit, render: strip(O_BODY) }, (p) => bandsAt([[0, p[1], 1]]));
    sub({ id: `${tag}_db${k}_ol`, lifetime: dLife, size: (w * 1.5 + 0.05) / 0.9, velocity: v, gravity: g, sizeOverLifetime: exit, render: { ...disc, order: O_OL } }, (p) => bandsAt([[0, p[0], 1]]));
    sub({ id: `${tag}_db${k}`, lifetime: dLife, size: (w * 1.5) / 0.9, velocity: v, gravity: g, sizeOverLifetime: exit, render: { ...disc, order: O_BODY } },
      (p) => bandsAt([[0, p[2], 1], [0.5, p[1], 1]]));
  });

  // ---- Bubbles (poison) / foam beads (water): swell on the ink, pop (a last bigger frame, then cut).
  s.bubbles.forEach(([dx, dy, size, dt], k) => {
    const bLife = 0.4 + 0.04 * k;
    const bCurve: Curve = [[0, 0.3], [0.14, 1.3], [0.3, 1], [0.7, 1.05], [0.72, 1.4], [0.85, 1.4], [0.853, 0], [1, 0]];
    fireAt(s.t + dt, add(s.at, [dx * B, dy * B, 0]), [`${tag}_bb${k}_ol`, `${tag}_bb${k}_in`, `${tag}_bb${k}`]);
    const common = { lifetime: bLife, velocity: [0, 0.1, 0] as Vec3, sizeOverLifetime: bCurve };
    sub({ ...common, id: `${tag}_bb${k}_ol`, size: (size + 0.04) / 0.9, render: { ...disc, order: 1 } }, (p) => bandsAt([[0, p[0], 1]]));
    sub({ ...common, id: `${tag}_bb${k}_in`, size: (size * 0.8) / 0.9, render: { ...disc, order: 2 } }, (p) => bandsAt([[0, p[1], 1]]));
    sub({ ...common, id: `${tag}_bb${k}`, size: size / 0.9, render: { ...ringT, order: 2 } }, (p) => bandsAt([[0, p[3], 1], [0.72, p[4], 1]]));
  });
});

const look = (p: Palette): Record<string, Gradient> => Object.fromEntries(items.map((it) => [it.e.id, it.look(p)]));
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.poison!;

export default defineEffect({
  id: 'screen/ink_splat',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: ELEMENTS.poison! }, water: { gradients: ELEMENTS.water! } },
  emitters: items.map((it) => ({ ...it.e, colorOverLifetime: BASE[it.e.id]! })),
});
