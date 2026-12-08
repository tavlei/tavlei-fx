// screen/dizzy, toon (neutral; basic): the view swirls softly with a wobble at the edges, a full-view cue that plays
// until it is turned off (a loop with an intro and an outro).
// Intro: the arcs pop out from the middle of the view (a scale overshoot, a near-white first beat, then they settle)
// and start to turn. Loop: two rings of tapered crescent arcs turn round the edge of the view, stepped on
// twos like cel animation: three wide light arcs (a light body on a dark outline band, the brightest part of the effect)
// turn clockwise; four thinner mid-grey arcs inside them turn the other
// way at half the speed, so the view seems to twist. Each arc sits a little in or out by where it is on its way round,
// so the swirl wobbles at the edges. Small lilac four-point stars (the one hue accent) twinkle between the rings, pop,
// drift with the swirl and step out. Outro (stop()): the swirl lets go; the inner arcs fly out and go first, the outer
// arcs fly out past the edge and step down in value, and sparks shoot off. The middle of the view stays clear.
// Every loop layer repeats a whole number of times per loop period, so the seam is invisible.
// Played at the centre of the view, facing the camera (the render rig's view: half-height 2.19 m, corners 3.09 m).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light, plus one low-saturation lilac accent (light and dark step). */
const N = { ink: '#26262b', dim: '#6b6b73', mid: '#a8a8b0', light: '#dcdce0', white: '#fafafc', lilac: '#c3b3ee', lilacDk: '#8a7cc0' } as const;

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
const OUTRO = 0.5;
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
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

// ---- Swirl rings. Outer: 3 arcs, 120 degrees apart, one 15 degree step clockwise per STEP (360 degrees per loop).
// Inner: 4 arcs, 90 degrees apart, one 15 degree step counter-clockwise every 2 STEP (180 degrees per loop).
// Each of the 24 spots of a ring is one emitter per band (a mesh keeps the rotation it is born with); a spot fires
// whenever an arc stands on it, each particle lives one step and a hair, so the arcs never blink.
const OUT: Arc = { radius: 1.88, width: 0.3, arc: 78 };
const INN: Arc = { radius: 1.3, width: 0.17, arc: 48 };
const grow = (a: Arc, d: number, darc: number): Arc => ({ radius: a.radius + d, width: a.width + 2 * d, arc: a.arc + darc });
type Band = { id: string; arc: Arc; c: string; order: number };
const OUT_BANDS: Band[] = [
  { id: 'out_ol', arc: grow(OUT, 0.055, 7), c: N.ink, order: 0 },
  { id: 'out', arc: OUT, c: N.light, order: 1 },
];
const IN_BANDS: Band[] = [
  { id: 'in_ol', arc: grow(INN, 0.05, 8), c: N.ink, order: 0 },
  { id: 'in', arc: INN, c: N.mid, order: 1 },
];
/** Wobble: a spot sits a little in or out by where it is on the way round (a fixed lumpy edge the arcs ride over). */
const wobOut = (m: number) => 1 + 0.045 * Math.sin((2 * Math.PI * 2 * m) / 24) + 0.02 * Math.sin((2 * Math.PI * 5 * m) / 24 + 1);
const wobIn = (n: number) => 1 + 0.05 * Math.sin((2 * Math.PI * 3 * n) / 24 + 0.7);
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
  // arc i at state s (= step / 2) stands on spot (s + 6 i) mod 24: spot n is hit at states s = n mod 6 + 6 j.
  const states = [0, 1].map((j) => (n % 6) + 6 * j);
  for (const b of IN_BANDS)
    swirl.push(em({
      id: `${b.id}${n}`, loop: true, lifetime: 2 * STEP + 0.01, size: wobIn(n), bursts: at2ms(states.map((s) => 2 * s * STEP)),
      colorOverLifetime: flat(b.c), ...arcMesh(b.arc, inAngle(n), b.order),
    }));
}

// ---- Intro: the arcs of the first loop pose pop out from the middle of the view (overshoot, settle), a near-white
// first beat on the bodies; the same meshes as the loop, so they share its batches and hand over without a jump.
const OUT_POP: Curve = [[0, 0.5], [0.4, 1.1], [0.7, 0.97], [1, 1]];
const IN_POP: Curve = [[0, 0.35], [0.5, 1.12], [0.8, 0.98], [1, 1]];
const intro: Emitter[] = [];
[0, 1, 2].forEach((i) => {
  const m = 8 * i;
  for (const b of OUT_BANDS)
    intro.push(em({
      id: `${b.id}_on${i}`, phase: 'intro', lifetime: INTRO + 0.01, size: wobOut(m), sizeOverLifetime: OUT_POP,
      colorOverLifetime: b.id === 'out' ? bandsAt([[0, N.white, 1], [0.4, N.light, 1]]) : flat(b.c), ...arcMesh(b.arc, outAngle(m), b.order),
    }));
});
[0, 1, 2, 3].forEach((i) => {
  const n = 6 * i;
  for (const b of IN_BANDS)
    intro.push(em({
      id: `${b.id}_on${i}`, phase: 'intro', lifetime: INTRO + 0.01, size: wobIn(n), sizeOverLifetime: IN_POP,
      colorOverLifetime: b.id === 'in' ? bandsAt([[0, N.light, 1], [0.5, N.mid, 1]]) : flat(b.c), ...arcMesh(b.arc, inAngle(n), b.order),
    }));
});

// ---- Outro: the swirl lets go. Each arc of the last loop pose flies out (scales up) and steps down; inner first.
const outro: Emitter[] = [];
const OUT_FLY: Curve = [[0, 1], [0.25, 1.06], [1, 1.32]];
const IN_FLY: Curve = [[0, 1], [0.3, 1.08], [1, 1.45]];
[0, 1, 2].forEach((i) => {
  const m = 8 * i;
  const life = 0.29 + 0.025 * i;
  for (const b of OUT_BANDS) {
    const look = b.id === 'out_ol' ? bandsAt([[0, N.ink, 1]]) : bandsAt([[0, N.light, 1], [0.35, N.mid, 1], [0.7, N.dim, 1]]);
    outro.push(em({
      id: `${b.id}_off${i}`, phase: 'outro', lifetime: life, size: wobOut(m), sizeOverLifetime: OUT_FLY,
      colorOverLifetime: look, ...arcMesh(b.arc, outAngle(m), b.order),
    }));
  }
});
[0, 1, 2, 3].forEach((i) => {
  const n = 6 * i;
  const life = 0.18 + 0.02 * i;
  for (const b of IN_BANDS)
    outro.push(em({
      id: `${b.id}_off${i}`, phase: 'outro', lifetime: life, size: wobIn(n), sizeOverLifetime: IN_FLY,
      colorOverLifetime: b.id === 'in_ol' ? flat(N.ink) : bandsAt([[0, N.mid, 1], [0.5, N.dim, 1]]),
      ...arcMesh(b.arc, inAngle(n), b.order),
    }));
});

// ---- Stars: small lilac four-point stars twinkle between the rings, pop, drift clockwise with the swirl, step out.
const TW_R = 1.58;
/** [angle, radius] of six twinkle spots, fired in an order that jumps round the view. */
const TWINKLE: [number, number][] = [[62, TW_R], [242, TW_R - 0.08], [152, TW_R + 0.04], [332, TW_R - 0.04], [112, TW_R - 0.1], [292, TW_R + 0.06]];
const TW_LIFE = 0.42;
const twinkleSubs = TWINKLE.flatMap(([a], i) => {
  // tangent, clockwise
  const v: Vec3 = [Math.sin(deg(a)) * 0.45, -Math.cos(deg(a)) * 0.45, 0];
  const size: Curve = [[0, 0.6], [0.14, 1.22], [0.3, 1], [0.7, 1], [0.701, 0.75], [1, 0.75]];
  const rot = 15 * (i % 3) - 15;
  return [
    sub({
      id: `tw${i}_ol`, lifetime: TW_LIFE, size: 0.4, velocity: v, rotation: rot, sizeOverLifetime: size,
      colorOverLifetime: flat(N.ink), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    }),
    sub({
      id: `tw${i}`, lifetime: TW_LIFE, size: 0.29, velocity: v, rotation: rot, sizeOverLifetime: size,
      colorOverLifetime: bandsAt([[0, N.white, 1], [0.14, N.lilac, 1], [0.7, N.lilacDk, 1]]),
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
    }),
  ];
});
const twinkles: Emitter[] = [
  ...TWINKLE.map(([a, r], i) => carrier(`tw${i}_go`, 'loop', at(a, r), [`tw${i}_ol`, `tw${i}`], [(i * P) / 12, (i * P) / 12 + P / 2])),
  ...twinkleSubs,
];

// ---- Sparks: clean little stars thrown off the outer ring when the swirl lets go.
// One sub per spot, so outline and body share a direction: a spot throws one spark straight out from the centre.
const SPARK_SPOTS = [30, 100, 165, 220, 285, 345];
const sparkSpot = (phase: Phase, t: number, r: number, tag: string): Emitter[] => SPARK_SPOTS.flatMap((a, i) => {
  const dir: Vec3 = [Math.cos(deg(a)) * 2.6, Math.sin(deg(a)) * 2.6, 0];
  const size: Curve = [[0, 0.5], [0.15, 1.15], [0.6, 1], [0.601, 0.6], [1, 0.6]];
  const life = 0.22 + 0.03 * (i % 2);
  return [
    carrier(`sp_${tag}${i}_go`, phase, at(a, r), [`sp_${tag}${i}_ol`, `sp_${tag}${i}`], [t + 0.012 * (i % 3)]),
    sub({
      id: `sp_${tag}${i}_ol`, lifetime: life, size: 0.24, velocity: dir, rotation: a, sizeOverLifetime: size,
      colorOverLifetime: flat(N.ink), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    }),
    sub({
      id: `sp_${tag}${i}`, lifetime: life, size: 0.17, velocity: dir, rotation: a, sizeOverLifetime: size,
      colorOverLifetime: bandsAt([[0, N.white, 1], [0.3, N.lilac, 1], [0.6, N.lilacDk, 1]]),
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
    }),
  ];
});
const sparks: Emitter[] = sparkSpot('outro', 0.02, OUT.radius - 0.1, 'off');

// Draw order: outlines (0), bodies (1), star outlines (3), star bodies (4).
const emitters: Emitter[] = [...intro, ...swirl, ...outro, ...twinkles, ...sparks];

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
