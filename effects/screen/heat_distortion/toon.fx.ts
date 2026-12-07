// screen/heat_distortion, toon (fire; basic): a heat-state cue over the view. A warm stepped frame sits on the edges
// (deep red outer step, muted orange inner step: nothing at mid-edge, deeper in the corners) and its inner edge
// shimmers: rounded heat tongues lick in from all round, in two sets half a beat apart, so the edge wavers but never
// opens; the ones along the bottom are taller (heat rises). Thin wavy heat lines rise through the outer part of the
// view, and a few small embers drift up from the bottom edge. Basic tier: muted ramp, small, the centre stays clear.
// Intro: the frame and the tongues grow in from outside with a small overshoot; loop: seamless (every frame layer is born at the
// loop start and lives one period, its wobble closing on the period); outro: frame and tongues sink out in fading steps.
// Alpha-blended flat bands, dark outer step, so it reads on dark and light backgrounds; no additive layers.
//
// Sized for the render rig (camera 6 m from the effect, 40 degree vertical fov, square view: half-height 2.19 m,
// corners 3.1 m from the centre). In a game, play it at a point on the camera's view axis at that distance (or scale
// it to the view). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const FIRE = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;

/** Basic tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const F = FIRE.map((c) => mute(c, 0.42));

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const INTRO = 0.6;
const LOOP_END = INTRO + 2.4;
const END = LOOP_END + 0.8;
const P = LOOP_END - INTRO;
/** Outro fade: steps of coverage over several frames. */
const outG = (c: string): Gradient => bandsAt([[0, c, 1], [0.45, c, 0.75], [0.7, c, 0.45], [0.85, c, 0.2]]);
/** Heat beats per loop period: the tongues waver this many times a loop. */
const BEATS = 4;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc`, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type Rot = [[number, number], [number, number], [number, number]];
/** Meshes lie in XZ: spin round their own normal (y), then stand up to face the camera (x 90). */
const STAND: Rot = [[90, 90], [0, 0], [0, 0]];

const ring = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** A heat tongue: a crescent on a ring of `radius` whose inner edge bulges `width` toward the centre. */
const tongue = (radius: number, width: number, arc: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 24 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, speed: 0, textureSheet: FLAT };

/** Waver of one tongue set as a scale of its crescent (smaller = further in): `BEATS` cycles a period, stepped on
 * twos-like holds (in, hold, out, hold), phase `o` in cycles. f(0) = f(1), so the loop closes. */
const waver = (o: number, out: number, inn: number): Curve => {
  const shape = (f: number) => (f < 0.25 ? f / 0.25 : f < 0.5 ? 1 : f < 0.75 ? 1 - (f - 0.5) / 0.25 : 0);
  const pts: [number, number][] = [];
  const N = BEATS * 8;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const f = (t * BEATS + o) % 1;
    pts.push([+t.toFixed(4), +(out + (inn - out) * shape(f)).toFixed(4)]);
  }
  return pts;
};

type SetOpts = { radius: number; width: number; arc: number; color: string; angle: [number, number]; count: number; o: number; out: number; inn: number };
/** The scale at which a tongue sits fully outside the view. */
const HIDDEN = 1.38;
/** One tongue set in three phases: it grows in from outside with an overshoot (intro), wavers (loop, starting and
 * ending on the same scale `v0`), and sinks back out in fading steps (outro). */
const tongueSet = (id: string, k: SetOpts): Emitter[] => {
  const loopCurve = waver(k.o, k.out, k.inn);
  const v0 = loopCurve[0]![1];
  const base = {
    ...at, rate: 0, bursts: [{ time: 0, count: k.count }], maxParticles: 2 * k.count,
    rotation3d: [[90, 90], k.angle, [0, 0]] as Rot, size: 1, render: tongue(k.radius, k.width, k.arc),
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, lifetime: INTRO + 0.02, colorOverLifetime: flat(k.color),
      sizeOverLifetime: [[0, HIDDEN], [0.6, +(v0 - 0.035).toFixed(4)], [0.82, +(v0 + 0.01).toFixed(4)], [1, v0]] },
    { ...base, id, phase: 'loop', loop: true, lifetime: P + 0.02, colorOverLifetime: flat(k.color), sizeOverLifetime: loopCurve },
    { ...base, id: `${id}_out`, phase: 'outro', loop: false, lifetime: END - LOOP_END, colorOverLifetime: outG(k.color),
      sizeOverLifetime: [[0, v0], [0.25, +(v0 + 0.03).toFixed(4)], [0.6, +(v0 + 0.14).toFixed(4)], [1, HIDDEN]] },
  ];
};

/** Edge tongues all round (two sets, half a beat apart), and taller rounded tongues along the bottom at fixed angles
 * (heat rises), each with a lighter tip lobe on the same angle; neighbours alternate phase. Angles in the view plane,
 * 270 = bottom (checked on the render). */
const ALL = { radius: 2.75, angle: [0, 360] as [number, number], out: 1.05, inn: 0.97 };
const LOW_ANGLES = [241, 258, 275, 292];
/** Tongue depth that pokes `reach` m into the view past the bottom edge (2.19 m below the centre) at angle `a`. */
const depth = (a: number, reach: number) => 2.75 - 2.19 / Math.abs(Math.sin((a * Math.PI) / 180)) + reach;
const tongues: Emitter[] = [
  ...[0, 0.5].flatMap((o, i) => tongueSet(`tongues${i}`, { ...ALL, width: 0.28, arc: 15, color: F[2]!, count: 9, o })),
  ...LOW_ANGLES.flatMap((a, i) => {
    const k = { radius: 2.75, angle: [a, a] as [number, number], count: 1, o: (i % 2) * 0.5 + i * 0.07, out: 1.04, inn: 0.94 };
    return [
      ...tongueSet(`low${i}`, { ...k, width: +depth(a, 0.5).toFixed(3), arc: 12, color: F[2]! }),
      ...tongueSet(`low_tip${i}`, { ...k, width: +depth(a, 0.3).toFixed(3), arc: 6, color: F[3]! }),
    ];
  }),
];

/** The frame: deep outer step and a muted orange inner step; inner edge a circle a little wider than the view. */
const frame = (id: string, phase: 'intro' | 'loop' | 'outro', life: number, g: Gradient, inner: number, curve?: Curve): Emitter => ({
  ...at, id, phase, loop: phase === 'loop', rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
  lifetime: life, size: 1, rotation3d: STAND, colorOverLifetime: g, render: ring(inner, 3.8),
  ...(curve ? { sizeOverLifetime: curve } : {}),
});
const SNAP_IN: Curve = [[0, 1.22], [0.45, 0.96], [0.65, 1.01], [1, 1]];
const LET_GO: Curve = [[0, 1], [0.3, 1.04], [0.65, 1.18], [1, 1.45]];

// Draw order (one order, back to front): frame steps, tongues, heat lines, embers.
const emitters: Emitter[] = [
  frame('band_in', 'intro', INTRO, flat(F[2]!), 2.55, SNAP_IN),
  frame('edge_in', 'intro', INTRO, flat(F[1]!), 2.85, SNAP_IN),
  frame('band', 'loop', P + 0.02, flat(F[2]!), 2.55),
  frame('edge', 'loop', P + 0.02, flat(F[1]!), 2.85),
  frame('band_out', 'outro', END - LOOP_END, outG(F[2]!), 2.55, LET_GO),
  frame('edge_out', 'outro', END - LOOP_END, outG(F[1]!), 2.85, LET_GO),
  ...tongues,
  {
    // Wavy heat lines: bold orange ribbons rising through the outer view, wavering sideways, fading in steps.
    id: 'heat_lines', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 2, bursts: [{ time: 0, count: 3 }],
    maxParticles: 8, lifetime: [1.1, 1.4], speed: 0, size: 0.16, shape: { type: 'circle', radius: 2.0 },
    velocity: [0, 1.3, 0], noise: { strength: 0.3, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, F[2]!, 1], [0.65, F[2]!, 0.7], [0.82, F[2]!, 0.4]]),
    sizeOverLifetime: [[0, 0.2], [0.15, 1], [0.8, 1], [1, 0.5]],
    trail: { lifetime: 0.6, width: [[0, 0.3], [0.5, 1], [1, 0.3]], colorOverTrail: flat('#ffffff'), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // A few embers drifting up from the bottom edge.
    id: 'embers', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 3, bursts: [{ time: 0, count: 2 }],
    maxParticles: 8, lifetime: [1.0, 1.3], speed: 0, size: [0.07, 0.1], shape: { type: 'circle', radius: 2.1 },
    velocity: [0, 0.9, 0], noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.6, octaves: 1 },
    sizeOverLifetime: [[0, 0], [0.1, 1.25], [0.2, 1], [0.8, 0.9], [1, 0]],
    colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.3, F[3]!, 1], [0.65, F[2]!, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'screen/heat_distortion',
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
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  emitters,
});
