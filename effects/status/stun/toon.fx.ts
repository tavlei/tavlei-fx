// status/stun, toon, neutral: a stunned unit. Loop: five bright stars circle a tilted orbit over the head. The orbit is
// a flat banded ring (a cobalt outline band under a sky-blue band with a thin pale inner edge), tipped toward the
// camera and rolled a little, so it reads as an ellipse from the side. The stars step round it on twos (twenty spots,
// one step every 1/12 s); each star is a pale sky star on a cobalt outline star with a near-white centre, the far-side
// ones smaller and drawn under the ring. Tiny mid-blue motes (the accent, dimmer than the stars) drop off the ring now
// and then. Every loop layer repeats a whole number of times per loop period and the intro fires the same layers at
// once (prewarm), so the seam is invisible and the stars never blink out. Proc (stun starts or is re-applied, the only
// pop): a near-white six-ray flash on a cobalt flash at the head, the ring snaps out past full size, sparks fly.
// Outro: the ring shrinks away and the stars spin off and fall. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Saturated cobalt-to-sky toon ramp (neutral is "white or user tint"; a pure grey reads as colourless), dark to light. */
const C = { ink: '#16286e', deep: '#2f5fd0', mid: '#5fa4f2', sky: '#b4e2ff', core: '#f6fcff' } as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
const hidden = flat(C.deep, 0);

const INTRO = 0.05;
/** Loop period: the stars go round in 20 steps of 1/12 s (5/3 s); P holds 6 spot beats of 1/3 s and 4 ring beats. */
const P = 2.0;
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.5;

/** Orbit centre above the body centre (the source), its radius, and its tilt (mesh Euler XYZ, degrees). */
const HEAD = 0.78;
const R = 0.56;
const TILT: [number, number, number] = [22, 0, 10];
const CARRY = 0.05;

/** A point of the flat XZ circle at angle `a` (rad), tilted like the ring mesh (three.js XYZ: Rx·Ry·Rz), over the head. */
function onOrbit(a: number, r = R): Vec3 {
  const [x0, z0] = [r * Math.cos(a), r * Math.sin(a)];
  const rz = (TILT[2] * Math.PI) / 180;
  const rx = (TILT[0] * Math.PI) / 180;
  // Rz on (x0, 0, z0)
  const x1 = x0 * Math.cos(rz);
  const y1 = x0 * Math.sin(rz);
  const z1 = z0;
  // Rx
  return [x1, HEAD + y1 * Math.cos(rx) - z1 * Math.sin(rx), y1 * Math.sin(rx) + z1 * Math.cos(rx)];
}

type Phase = 'intro' | 'loop' | 'outro' | 'proc';
/** An unseen carrier that flies from the source to `at` and fires `subs` there, at each of `times` (set 2 ms early so
 * float sums never slip a burst to the next simulation step and leave a one-step gap between stars). */
const carrier = (id: string, phase: Phase, at: Vec3, subs: string[], times: number[]): Emitter => ({
  id, phase, anchor: 'source', space: 'world', loop: phase === 'loop', maxParticles: 4, lifetime: CARRY, speed: 0,
  size: 0.05, rate: 0, bursts: times.map((time) => ({ time: Math.max(0, +(time - 0.002).toFixed(4)), count: 1 })), shape: { type: 'point' },
  velocity: carry(at, CARRY), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 4, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, ...o,
});
const every = (offset: number, step: number) =>
  Array.from({ length: Math.round(P / step) }, (_, k) => offset + k * step);

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside it, so the mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringMesh = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT, rotation3d: TILT,
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, order, cull: 'none' as const,
  },
});
const CENTRE = onOrbit(0, 0);

// ---- The orbit: three flat bands, back to front. One particle per band every RING_BEAT (a whole number per period),
// living a little longer than the beat, so the ring never blinks; the intro lays the first one at once.
const RING_BEAT = P / 4;
const BANDS = [
  { id: 'ring_ol', inner: R - 0.075, outer: R + 0.075, c: C.ink, order: 0 },
  { id: 'ring_band', inner: R - 0.05, outer: R + 0.05, c: C.mid, order: 0 },
  { id: 'ring_hi', inner: R - 0.05, outer: R - 0.025, c: C.sky, order: 0 },
];
const ringIds = BANDS.map((b) => b.id);
const ring: Emitter[] = [
  carrier('ring_pre', 'intro', CENTRE, ringIds, [0]),
  carrier('ring_carrier', 'loop', CENTRE, ringIds, every(RING_BEAT - CARRY, RING_BEAT)),
  ...BANDS.map((b) => sub({
    id: b.id, maxParticles: 3, lifetime: RING_BEAT + 0.06, size: 1, colorOverLifetime: flat(b.c), ...ringMesh(b.inner, b.outer, b.order),
  })),
];

// ---- Stars: twenty spots round the orbit; five stars four spots apart step one spot every STEP (on twos), so every
// spot fires every 4 STEP. Near-half spots draw over the ring, far-half spots under it and smaller.
const SPOTS = 20;
const STEP = 1 / 12;
const STAR_LIFE = STEP + 0.008;
const starLayers = (side: 'near' | 'far') => {
  const k = side === 'near' ? 1 : 0.78;
  const o = side === 'near' ? 2 : -1;
  return [
    sub({
      id: `star_${side}_ol`, lifetime: STAR_LIFE, size: 0.44 * k, rotation: 0,
      colorOverLifetime: flat(C.ink), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: o },
    }),
    sub({
      id: `star_${side}`, lifetime: STAR_LIFE, size: 0.33 * k, rotation: 0,
      colorOverLifetime: flat(C.sky), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: o + 1 },
    }),
    sub({
      id: `star_${side}_core`, lifetime: STAR_LIFE, size: 0.1 * k,
      colorOverLifetime: flat(C.core), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: o + 2 },
    }),
  ];
};
const stars: Emitter[] = [
  ...Array.from({ length: SPOTS }, (_, j) => {
    // Spot angle: z = +R sin a is toward the camera (near half for 0 < a < pi); stars run left to right in front.
    const a = Math.PI - (j / SPOTS) * 2 * Math.PI;
    const at = onOrbit(a);
    const side = at[2] >= 0 ? 'near' : 'far';
    const ids = [`star_${side}_ol`, `star_${side}`, `star_${side}_core`];
    const beat = j % 4;
    return [
      ...(beat === 0 ? [carrier(`star_pre${j}`, 'intro', at, ids, [0])] : []),
      carrier(`star_carrier${j}`, 'loop', at, ids, every(beat * STEP + STEP - CARRY, 4 * STEP)),
    ];
  }).flat(),
  ...starLayers('far'),
  ...starLayers('near'),
];

// ---- Motes: tiny mid-blue stars (the accent, dimmer and smaller than the main stars) drop off the ring.
const motes: Emitter[] = [
  carrier('mote_carrier', 'loop', onOrbit(Math.PI * 0.35), ['motes'], every(0.2, P / 4)),
  carrier('mote_carrier2', 'loop', onOrbit(Math.PI * 1.1), ['motes'], every(0.45, P / 4)),
  sub({
    id: 'motes', maxParticles: 8, lifetime: [0.4, 0.5], size: [0.08, 0.1], speed: [0.15, 0.35], bursts: [{ time: 0, count: 1 }],
    shape: { type: 'sphere', radius: 0.05 }, gravity: 1.4, rotation: [-30, 30],
    colorOverLifetime: bandsAt([[0, C.mid, 1], [0.6, C.deep, 1]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

// ---- Proc: the hit at the head (the only pop): flash, the ring snapping out past full size, sparks.
const HIT: Vec3 = [0, HEAD + 0.05, 0.1];
const proc: Emitter[] = [
  carrier('hit_carrier', 'proc', HIT, ['hit_flash_ol', 'hit_flash', 'hit_sparks'], [0]),
  carrier('pop_carrier', 'proc', CENTRE, ['pop_ring_ol', 'pop_ring'], [0]),
  sub({
    id: 'hit_flash_ol', lifetime: 0.2, size: 1.25, rotation: 15,
    colorOverLifetime: bandsAt([[0, C.mid, 1], [0.45, C.deep, 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 6 },
  }),
  sub({
    id: 'hit_flash', lifetime: 0.17, size: 0.9, rotation: 15,
    colorOverLifetime: bandsAt([[0, C.core, 1], [0.45, C.sky, 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 7 },
  }),
  sub({
    id: 'hit_sparks', maxParticles: 8, lifetime: [0.28, 0.38], speed: [2.2, 3], size: [0.13, 0.17], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.15 }, gravity: 3, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, C.core, 1], [0.35, C.sky, 1], [0.7, C.mid, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
  }),
  // The ring snaps out: it overshoots and settles on the orbit over three frames, then gives way to the loop ring.
  sub({
    id: 'pop_ring_ol', maxParticles: 1, lifetime: 0.3, size: 1, colorOverLifetime: bandsAt([[0, C.ink, 1], [0.8, C.ink, 0]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 1.22], [0.7, 1.05], [1, 1]], ...ringMesh(R - 0.09, R + 0.09, 3),
  }),
  sub({
    id: 'pop_ring', maxParticles: 1, lifetime: 0.3, size: 1, colorOverLifetime: bandsAt([[0, C.core, 1], [0.35, C.sky, 1], [0.8, C.sky, 0]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 1.22], [0.7, 1.05], [1, 1]], ...ringMesh(R - 0.055, R + 0.055, 4),
  }),
];

// ---- Outro: the ring shrinks away and five stars spin off the orbit and fall.
const outro: Emitter[] = [
  carrier('off_carrier', 'outro', CENTRE, ['off_ring_ol', 'off_ring'], [0]),
  sub({
    id: 'off_ring_ol', maxParticles: 1, lifetime: 0.3, size: 1, colorOverLifetime: flat(C.ink),
    sizeOverLifetime: [[0, 1], [0.3, 1.08], [1, 0]], ...ringMesh(R - 0.075, R + 0.075, 0),
  }),
  sub({
    id: 'off_ring', maxParticles: 1, lifetime: 0.3, size: 1, colorOverLifetime: flat(C.mid),
    sizeOverLifetime: [[0, 1], [0.3, 1.08], [1, 0]], ...ringMesh(R - 0.05, R + 0.05, 1),
  }),
  // Each falling star is an outline star and a sky star born together at one orbit spot, thrown out from the centre.
  ...[0, 1, 2, 3, 4].flatMap((i) => {
    const a = Math.PI * (0.1 + 0.4 * i);
    const at = onOrbit(a);
    const out: [number, number, number] = [(at[0] - CENTRE[0]) * 2.4, 1.0 + 0.15 * (i % 2), (at[2] - CENTRE[2]) * 2.4];
    const spin = i % 2 ? 25 : -25;
    return [
      carrier(`off_star_carrier${i}`, 'outro', at, [`off_star${i}_ol`, `off_star${i}`], [0.02 * i]),
      ...([[`off_star${i}_ol`, 0.36, C.ink, 2], [`off_star${i}`, 0.26, C.sky, 3]] as const).map(([id, size, c, order]) => sub({
        id, maxParticles: 1, lifetime: 0.46 - 0.02 * i, size, velocity: out, gravity: 7, rotation: spin,
        colorOverLifetime: bandsAt([[0, c, 1], [0.7, c, 0.6]]),
        sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0.3]],
        render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
      })),
    ];
  }),
];

export default defineEffect({
  id: 'status/stun',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  feel: { hitstop: { seconds: 0.06 } },
  // Draw order: far stars (-1..1), ring (0), motes (1), near stars (2-4), proc flash and sparks (3-7).
  emitters: [...ring, ...stars, ...motes, ...proc, ...outro],
});
