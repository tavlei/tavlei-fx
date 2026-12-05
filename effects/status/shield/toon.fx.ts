// status/shield, toon, neutral: a protective buff on a unit. A see-through hex barrier around the body, drawn as flat
// cel shapes: a mid-grey rim band inside a darker outline band with one thin pale highlight line, a muted steel-blue
// inner band (the one accent hue), a faint inner step and a faintly tinted face. Intro: the rim snaps in past full size
// and settles. Loop: a thin steel-blue hex pulse runs from the middle to the rim, small honeycomb cells blink, motes
// drift up. Proc (hit): the whole shell pops past full size and settles, its face floods light steel blue and the rim
// flashes white for one frame (the brightest frame), a hex ripple snaps out and short sparks fly off. Outro (break):
// the shell is gone within a frame, the rim flashes and blows outward while flat hex tiles burst off and shrink away.
// Light-background read: alpha-blended flat bands and a #6b6b73 outline band (no additive layer, no dark fill); pale
// greys only as thin bands. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const P = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** The one accent: a muted steel blue (light, mid, deep), only on secondary layers (inner band, pulse, cells, hit). */
const B = ['#a9bdd3', '#7890ad', '#56708f'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Hex rim circumradius (m) around the rig point (body centre). */
const H = 0.92;
/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A flat hexagon band (inner..outer as fractions of H), facing the camera. */
const hex = (inner: number, outer: number) =>
  ({ mode: 'mesh', mesh: { procedural: 'ring', inner: H * inner, outer: H * outer, segments: 6 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' }) as const;

const LOOP = { start: 0.3, end: 1.6 };
const END = 2.1;
/** Loop layers: short particles back to back (a steady shell that is gone within a frame or two of the break). */
const PERIOD = 0.1;
const LIFE = 0.108;
/** Flat colour for the whole life: the overlap is under one frame, so see-through bands never double up visibly. */
const steady = (color: string, a = 1): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];
/** Holds, then fades over the last 15% (intro layers hand over to the loop layers under them). */
const handOver = (color: string, a = 1): Gradient => [
  { t: 0, color, a }, { t: 0.85, color, a }, { t: 1, color, a: 0 },
];
/** Snap in past full size, settle. */
const POP: [number, number][] = [[0, 0.2], [0.3, 1.14], [0.5, 0.96], [0.65, 1], [1, 1]];
/** Proc time (s after the proc event): the hit lands just after the intro settles. */
const HIT = 0.34;
/** Hit: the shell overshoots, dips, settles. */
const HIT_POP: [number, number][] = [[0, 1], [0.15, 1.17], [0.35, 0.95], [0.55, 1.02], [1, 1]];

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', rotation3d: [90, 0, 0], textureSheet: FLAT, ...o,
});
const loopLayer = { phase: 'loop' as const, loop: true, lifetime: LIFE, rate: 1 / PERIOD, bursts: [] };
const emitters: Emitter[] = [
  // Intro: clear face tint, inner step, rim (dark outline band + light band) snap in together.
  em({ id: 'face_in', phase: 'intro', lifetime: 0.36, size: 1, colorOverLifetime: handOver(P[2], 0.07), sizeOverLifetime: POP, render: hex(0, 0.87) }),
  em({ id: 'step2_in', phase: 'intro', lifetime: 0.36, size: 1, colorOverLifetime: handOver(P[1], 0.16), sizeOverLifetime: POP, render: hex(0.6, 0.74) }),
  em({ id: 'step_in', phase: 'intro', lifetime: 0.36, size: 1, colorOverLifetime: handOver(B[1], 0.5), sizeOverLifetime: POP, render: hex(0.74, 0.86) }),
  em({ id: 'rim_in_back', phase: 'intro', lifetime: 0.36, size: 1, colorOverLifetime: handOver(P[1]), sizeOverLifetime: POP, render: hex(0.92, 1) }),
  em({
    id: 'rim_in', phase: 'intro', lifetime: 0.36, size: 1, sizeOverLifetime: POP, render: hex(0.86, 0.93),
    colorOverLifetime: [{ t: 0, color: P[3], a: 1 }, { t: 0.3, color: P[2], a: 1 }, { t: 0.85, color: P[2], a: 1 }, { t: 1, color: P[2], a: 0 }],
  }),
  // Loop: two-band rim, then steps of falling tint toward a nearly clear middle (a toon fresnel: reads as a bubble).
  em({ id: 'face', ...loopLayer, size: 1, colorOverLifetime: steady(P[2], 0.07), render: hex(0, 0.87) }),
  em({ id: 'step2', ...loopLayer, size: 1, colorOverLifetime: steady(P[1], 0.16), render: hex(0.6, 0.74) }),
  em({ id: 'step', ...loopLayer, size: 1, colorOverLifetime: steady(B[1], 0.5), render: hex(0.74, 0.86) }),
  em({ id: 'rim_back', ...loopLayer, size: 1, colorOverLifetime: steady(P[1]), render: hex(0.92, 1) }),
  em({ id: 'rim', ...loopLayer, size: 1, colorOverLifetime: steady(P[2]), render: hex(0.86, 0.93) }),
  em({ id: 'rim_hi', ...loopLayer, size: 1, colorOverLifetime: steady(P[3]), render: hex(0.895, 0.91) }),
  em({
    // Pulse: a thin hex wave runs from the middle out to the rim (energy flowing through the barrier), under a second.
    id: 'pulse_back', phase: 'loop', loop: true, lifetime: 0.6, size: 1, rate: 1.5, maxParticles: 2,
    colorOverLifetime: bandsAt([[0, B[2], 0], [0.12, B[2], 0.5], [0.7, B[2], 0.25]]),
    sizeOverLifetime: [[0, 0.2], [1, 0.86]],
    render: hex(0.86, 0.97),
  }),
  em({
    id: 'pulse', phase: 'loop', loop: true, lifetime: 0.6, size: 1, rate: 1.5, maxParticles: 2,
    colorOverLifetime: bandsAt([[0, B[0], 0], [0.12, B[0], 0.8], [0.7, B[1], 0.45]]),
    sizeOverLifetime: [[0, 0.2], [1, 0.86]],
    render: hex(0.89, 0.95),
  }),
  em({
    // Cells: small honeycomb hexes blink on the face (the barrier's cells catching energy).
    id: 'cells', phase: 'loop', loop: true, lifetime: [0.22, 0.3], size: [0.15, 0.19], rate: 6, maxParticles: 4,
    shape: { type: 'sphere', radius: 0.55 },
    colorOverLifetime: bandsAt([[0, B[0], 0.85], [0.5, B[1], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1.05], [1, 0.9]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.36, outer: 0.5, segments: 6 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }),
  em({
    // Motes: a few small light sparks drift up inside the shell.
    id: 'motes', phase: 'loop', loop: true, rotation3d: undefined, textureSheet: undefined, lifetime: [0.5, 0.7], size: [0.05, 0.07], rate: 4, maxParticles: 6,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 0.7, 0],
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.6, P[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.35, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Proc (hit), after the intro settles: the whole shell pops past full size and settles (order 1, over the loop
  // shell), its face floods steel blue and the rim flashes white for one frame (the brightest frame of the effect); a
  // steel-blue hex ripple snaps out from the middle and short sparks fly off.
  ...([
    ['hit_face', hex(0, 0.92), bandsAt([[0, B[0], 0.7], [0.2, B[1], 0.4], [0.55, B[1], 0.16]])],
    ['hit_rim_back', hex(0.92, 1), bandsAt([[0, P[1], 1], [0.6, P[1], 0.7]])],
    ['hit_rim', hex(0.86, 0.93), bandsAt([[0, P[4], 1], [0.15, P[3], 1], [0.4, P[2], 0.9]])],
  ] as const).map(([id, render, colorOverLifetime]) => em({
    id, phase: 'proc', lifetime: 0.4, size: 1, bursts: [{ time: HIT, count: 1 }], colorOverLifetime,
    sizeOverLifetime: HIT_POP, render: { ...render, order: 1 },
  })),
  em({
    id: 'ripple_back', phase: 'proc', lifetime: 0.3, size: 1, bursts: [{ time: HIT, count: 1 }],
    colorOverLifetime: bandsAt([[0, B[2], 1], [0.6, B[2], 0.5]]),
    sizeOverLifetime: [[0, 0.15], [0.4, 0.75], [1, 0.86]],
    render: { ...hex(0.62, 0.76), order: 1 },
  }),
  em({
    id: 'ripple', phase: 'proc', lifetime: 0.3, size: 1, bursts: [{ time: HIT, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.25, B[0], 1], [0.65, B[1], 0.7]]),
    sizeOverLifetime: [[0, 0.15], [0.4, 0.75], [1, 0.86]],
    render: { ...hex(0.66, 0.71), order: 1 },
  }),
  em({
    id: 'hit_sparks', phase: 'proc', lifetime: [0.18, 0.26], size: [0.06, 0.08], speed: [3, 4.5], maxParticles: 10,
    bursts: [{ time: HIT, count: 8 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', rotation3d: undefined,
    textureSheet: undefined,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.35, B[0], 1], [0.7, B[1], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  } as Emitter),
  // Outro (break): the face dims, the rim flashes (thin pale band over the dark outline) and blows outward, hex tiles
  // burst off mostly face-on and shrink away as they fall (no edge-on slivers left behind).
  em({
    id: 'face_out', phase: 'outro', lifetime: 0.14, size: 1,
    colorOverLifetime: bandsAt([[0, P[2], 0.2], [0.5, P[2], 0.1]]),
    sizeOverLifetime: [[0, 1], [1, 1.08]],
    render: hex(0, 0.87),
  }),
  em({
    id: 'rim_out_back', phase: 'outro', lifetime: 0.22, size: 1,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.4, P[1], 0.8], [0.7, P[1], 0.45]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.12], [1, 1.28]],
    render: hex(0.92, 1),
  }),
  em({
    id: 'rim_out', phase: 'outro', lifetime: 0.2, size: 1,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.3, P[2], 0.85], [0.65, P[2], 0.4]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.12], [1, 1.28]],
    render: hex(0.875, 0.925),
  }),
  em({
    id: 'tiles_back', phase: 'outro', lifetime: [0.36, 0.44], size: [0.2, 0.26], speed: [2, 3], maxParticles: 10,
    bursts: [{ time: 0.03, count: 8 }], shape: { type: 'sphere', radius: H * 0.85 }, space: 'world', gravity: 5,
    rotation3d: [[75, 105], [0, 360], [-20, 20]],
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.4, P[1], 1]]),
    sizeOverLifetime: [[0, 1.1], [0.2, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0, outer: 0.5, segments: 6 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }),
  em({
    id: 'tiles', phase: 'outro', lifetime: [0.32, 0.4], size: [0.13, 0.17], speed: [2.2, 3.2], maxParticles: 10,
    bursts: [{ time: 0.03, count: 7 }], shape: { type: 'sphere', radius: H * 0.85 }, space: 'world', gravity: 5,
    rotation3d: [[75, 105], [0, 360], [-20, 20]],
    colorOverLifetime: bandsAt([[0, B[0], 1], [0.4, B[1], 1]]),
    sizeOverLifetime: [[0, 1.1], [0.2, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0, outer: 0.5, segments: 6 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }),
].map((e) => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined)) as Emitter);

export default defineEffect({
  id: 'status/shield',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: LOOP.start },
    { name: 'loop', start: LOOP.start, end: LOOP.end },
    { name: 'outro', start: LOOP.end, end: END },
    { name: 'proc', start: 0, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
