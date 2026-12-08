// screen/dizzy, toon (neutral; basic): the view swirls softly with a wobble at the edges, a full-view cue that plays
// until it is turned off (a loop with an intro and an outro).
// Intro: the arcs pop out from the middle of the view (scale 0.4 -> 1.35 -> 1) and start to turn. Loop: two rings of
// tapered crescent arcs turn round the view, stepped on twos like cel animation. Each arc is three flat lavender steps:
// a dark outline band, a saturated mid body and a light rim on its outer edge (the outer rim is the lightest part of
// the effect). Three wide arcs turn clockwise; two thinner, darker arcs inside them turn the other way at half the
// speed, so the view seems to twist. Both rings pulse, a quick stretch out and squash back on every beat (the inner
// ring on the off-beat), and each arc sits a little in or out by where it is on its way round, so the edges wobble.
// About six outlined pale four-point stars twinkle in and around the rings: each pops, drifts clockwise with the
// swirl and steps down. Outro (stop()): the rings shrink in two steps and darken, inner ring first, all within 0.3 s.
// Every loop layer repeats a whole number of times per loop period, so the seam is invisible.
// Played at the centre of the view, facing the camera (the render rig's view: half-height 2.19 m, corners 3.09 m).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lavender toon ramp (neutral is a user tint; the element ramp's ink anchors the outline), dark to light. */
const N = {
  ink: '#241c3d', body: '#7e5fe0', rim: '#d2c4ff', inBody: '#5d43bd', inRim: '#a48ef0',
  bodyDk: '#5a44a8', inDk: '#43307f', star: '#f0e9ff', starDk: '#b6a3f2',
} as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string): Gradient => bandsAt([[0, c, 1]]);
const hidden = bandsAt([[0, N.ink, 0]]);

const INTRO = 0.25;
/** Loop period: 24 steps of 1/12 s (on twos). */
const STEP = 1 / 12;
const P = 24 * STEP;
const LOOP_END = INTRO + P;
const OUTRO = 0.3;
const END = LOOP_END + OUTRO;
const CARRY = 0.05;

type Phase = 'intro' | 'loop' | 'outro';
const deg = (d: number) => (d * Math.PI) / 180;
const at = (a: number, r: number): Vec3 => [r * Math.cos(deg(a)), r * Math.sin(deg(a)), 0];

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside it, so the mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type Arc = { radius: number; width: number; arc: number };
/** A crescent arc mesh facing the camera, its thick middle at `angle` (degrees counter-clockwise from +x in the view). */
const arcMesh = (a: Arc, angle: number, order: number) => ({
  textureSheet: FLAT, rotation3d: [90, angle, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: a.radius, width: a.width, arc: a.arc, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order, cull: 'none' as const,
  },
});
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  phase: 'loop', anchor: 'source', space: 'world', loop: false, maxParticles: 4, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, ...o,
});
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};
/** Burst times set 2 ms early so float sums never slip a burst to the next simulation step (a one-step gap). */
const at2ms = (times: number[]) => times.map((t) => ({ time: Math.max(0, +(t - 0.002).toFixed(4)), count: 1 }));
/** An unseen carrier that flies from the source to `to` and fires `subs` there at each of `times`. */
const carrier = (id: string, phase: Phase, to: Vec3, subs: string[], times: number[]): Emitter => em({
  id, phase, loop: phase === 'loop', lifetime: CARRY, size: 0.02, velocity: carry(to, CARRY), bursts: at2ms(times),
  colorOverLifetime: hidden, subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  // star texture and order 3: unseen, it joins the stars' batch instead of costing a draw call of its own
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
});

// ---- Swirl rings. Outer: 3 arcs, 120 degrees apart, one 15 degree step clockwise per STEP (360 degrees per loop).
// Inner: 2 arcs, 180 degrees apart, one 15 degree step counter-clockwise every 2 STEP (180 degrees per loop).
// Each of the 24 spots of a ring is one emitter per band (a mesh keeps the rotation it is born with); a spot fires
// whenever an arc stands on it, each particle lives one step and a hair, so the arcs never blink.
const OUT: Arc = { radius: 1.45, width: 0.3, arc: 80 };
const INN: Arc = { radius: 0.95, width: 0.2, arc: 96 };
const grow = (a: Arc, d: number, darc: number): Arc => ({ radius: a.radius + d, width: a.width + 2 * d, arc: a.arc + darc });
type Band = { id: string; arc: Arc; c: string; dk: string; order: number };
const OUT_BANDS: Band[] = [
  { id: 'out_ol', arc: grow(OUT, 0.05, 7), c: N.ink, dk: N.ink, order: 0 },
  { id: 'out', arc: OUT, c: N.body, dk: N.bodyDk, order: 1 },
  { id: 'out_rim', arc: { radius: OUT.radius, width: 0.09, arc: OUT.arc - 16 }, c: N.rim, dk: N.body, order: 2 },
];
const IN_BANDS: Band[] = [
  { id: 'in_ol', arc: grow(INN, 0.045, 8), c: N.ink, dk: N.ink, order: 0 },
  { id: 'in', arc: INN, c: N.inBody, dk: N.inDk, order: 1 },
  { id: 'in_rim', arc: { radius: INN.radius, width: 0.065, arc: INN.arc - 20 }, c: N.inRim, dk: N.inBody, order: 2 },
];
/** Beat pulse by step within the 8-step beat: stretch out, squash back, settle. */
const PULSE = [1.07, 1.03, 0.97, 0.99, 1, 1, 1, 1];
/** Wobble: a spot sits a little in or out by where it is on the way round (a lumpy edge the arcs ride over). */
const wobOut = (m: number) => (1 + 0.025 * Math.sin((2 * Math.PI * 2 * m) / 24) + 0.012 * Math.sin((2 * Math.PI * 5 * m) / 24 + 1)) * PULSE[m % 8]!;
const wobIn = (n: number) => (1 + 0.03 * Math.sin((2 * Math.PI * 3 * n) / 24 + 0.7)) * PULSE[(2 * n + 4) % 8]!;
const outAngle = (m: number) => 90 - 15 * m;
const inAngle = (n: number) => 45 + 15 * n;

const swirl: Emitter[] = [];
for (let m = 0; m < 24; m++) {
  // arc i at step k stands on spot (k + 8 i) mod 24: spot m is hit at steps k = m mod 8 + 8 j.
  const steps = [0, 1, 2].map((j) => (m % 8) + 8 * j);
  for (const b of OUT_BANDS)
    swirl.push(em({
      id: `${b.id}${m}`, loop: true, lifetime: STEP + 0.01, size: wobOut(m), bursts: at2ms(steps.map((k) => k * STEP)),
      colorOverLifetime: flat(b.c), ...arcMesh(b.arc, outAngle(m), b.order),
    }));
}
for (let n = 0; n < 24; n++) {
  // arc i at state s (= step / 2) stands on spot (s + 12 i) mod 24: spot n is hit once, at state n mod 12.
  const s = n % 12;
  for (const b of IN_BANDS)
    swirl.push(em({
      id: `${b.id}${n}`, loop: true, lifetime: 2 * STEP + 0.01, size: wobIn(n), bursts: at2ms([2 * s * STEP]),
      colorOverLifetime: flat(b.c), ...arcMesh(b.arc, inAngle(n), b.order),
    }));
}

// ---- Intro: the arcs of the first loop pose pop out from the middle of the view (0.4 -> 1.35 -> 1, flat colours);
// the same meshes as the loop, so they hand over without a jump. They die as the loop arcs are born.
const OUT_POP: Curve = [[0, 0.4], [0.38, 1.35], [0.72, 0.95], [1, 1]];
const IN_POP: Curve = [[0, 0.4], [0.45, 1.35], [0.8, 0.95], [1, 1]];
const intro: Emitter[] = [];
[0, 1, 2].forEach((i) => {
  for (const b of OUT_BANDS)
    intro.push(em({
      id: `${b.id}_on${i}`, phase: 'intro', lifetime: INTRO - 0.004, size: wobOut(8 * i), sizeOverLifetime: OUT_POP,
      colorOverLifetime: flat(b.c), ...arcMesh(b.arc, outAngle(8 * i), b.order),
    }));
});
[0, 1].forEach((i) => {
  for (const b of IN_BANDS)
    intro.push(em({
      id: `${b.id}_on${i}`, phase: 'intro', lifetime: INTRO - 0.004, size: wobIn(12 * i), sizeOverLifetime: IN_POP,
      colorOverLifetime: flat(b.c), ...arcMesh(b.arc, inAngle(12 * i), b.order),
    }));
});

// ---- Outro: the last loop pose shrinks in two steps and steps one band darker; inner ring first.
const outro: Emitter[] = [];
const shrink = (life: number): Curve => [[0, 1], [0.4, 1], [0.401, 0.86], [0.75, 0.86], [0.751, 0.72], [1, 0.72]];
[0, 1, 2].forEach((i) => {
  const life = 0.26 + 0.02 * i;
  for (const b of OUT_BANDS)
    outro.push(em({
      id: `${b.id}_off${i}`, phase: 'outro', lifetime: life, size: wobOut(8 * i), sizeOverLifetime: shrink(life),
      colorOverLifetime: bandsAt([[0, b.c, 1], [0.4, b.dk, 1]]), ...arcMesh(b.arc, outAngle(8 * i), b.order),
    }));
});
[0, 1].forEach((i) => {
  const life = 0.21 + 0.02 * i;
  for (const b of IN_BANDS)
    outro.push(em({
      id: `${b.id}_off${i}`, phase: 'outro', lifetime: life, size: wobIn(12 * i), sizeOverLifetime: shrink(life),
      colorOverLifetime: bandsAt([[0, b.c, 1], [0.4, b.dk, 1]]), ...arcMesh(b.arc, inAngle(12 * i), b.order),
    }));
});

// ---- Stars: outlined pale four-point stars twinkle in and around the rings (about six at a time): each pops,
// drifts clockwise with the swirl and steps down. Outline and body share one order (one batch); the outline emitter
// comes first, so its particles sit under the bodies.
/** [angle, radius] of twelve twinkle spots, in firing order (jumping round the view). */
const TWINKLE: [number, number][] = [
  [70, 1.2], [250, 1.88], [160, 1.85], [340, 1.2], [115, 1.9], [295, 1.22],
  [205, 1.2], [25, 1.86], [140, 1.22], [320, 1.9], [230, 1.85], [50, 1.22],
];
const TW_LIFE = 0.5;
const twSize: Curve = [[0, 0.4], [0.12, 1.3], [0.28, 1], [0.7, 1], [0.701, 0.78], [1, 0.78]];
const twVel = (a: number, r: number): Vec3 => [Math.sin(deg(a)) * 0.22 * r, -Math.cos(deg(a)) * 0.22 * r, 0];
const twinkles: Emitter[] = [
  ...TWINKLE.map(([a, r], i) => carrier(`tw${i}_go`, 'loop', at(a, r), [`tw${i}_ol`, `tw${i}`], [(i * P) / 24, (i * P) / 24 + P / 2])),
  ...TWINKLE.map(([a, r], i) => sub({
    id: `tw${i}_ol`, lifetime: TW_LIFE, size: 0.5, velocity: twVel(a, r), rotation: 15 * (i % 3) - 15, sizeOverLifetime: twSize,
    colorOverLifetime: flat(N.ink), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  })),
  ...TWINKLE.map(([a, r], i) => sub({
    id: `tw${i}`, lifetime: TW_LIFE, size: 0.36, velocity: twVel(a, r), rotation: 15 * (i % 3) - 15, sizeOverLifetime: twSize,
    colorOverLifetime: bandsAt([[0, N.star, 1], [0.7, N.starDk, 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  })),
];

// Draw order: outlines (0), bodies (1), rims (2), stars (3).
const emitters: Emitter[] = [...intro, ...swirl, ...outro, ...twinkles];

export default defineEffect({
  id: 'screen/dizzy',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
});
