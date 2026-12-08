// level_up/stat_up, toon (nature, neutral; basic tier): small arrows rise off the body with a quick glint.
// Anticipation: a hard ring pinches in round the feet. Impact: the ring snaps out and three flat-banded arrows pop up
// out of the body one after another with overshoot (the centre one first, biggest and lightest; two smaller side arrows
// one value band lower, tilted out). Hold: the arrows keep rising, fast in, slow out; a near-white glint pops at the
// centre tip; sparks (neutral) or leaves and spores (nature) drift up with them. Dissipation: each arrow steps down a
// value band and shrinks away in turn (sides first, centre last); the ground glow goes last.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Arrows are flat procedural meshes (a cone head on a cylinder shaft) in concentric bands: dark outline, body, light
// core. All parts of one arrow share its origin (head base; the shaft is flipped to hang below it) so they scale and
// move together. Unseen carriers (`carry`) place each arrow's parts at their points.
import { carried, carry } from '../../../spec/src/bands';
import type { Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'nature' | 'neutral';
/** taxonomy/element.yaml ramps, dark to light. Neutral's light end sits near the light rig sky, so its middle bands sit
 * one step darker (judgment); the near-white core is kept. */
const RAMPS: Record<El, Palette> = {
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  neutral: ['#26262b', '#4c4c54', '#8a8a92', '#c2c2c8', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
type Tex = 'disc' | 'ring_hard' | 'star' | 'flash';
const B = (texture: Tex | { file: string }, order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const LEAF = { file: 'textures/toon/leaf.png' };
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A flat cone mesh; `order` stacks the bands (outline 0, body 1, core 2). */
const cone = (radiusBottom: number, radiusTop: number, height: number, order = 0) =>
  ({ mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom, radiusTop, height, segments: 24 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) });

const HIT = 0.12;
const DUR = 1.5;
const CL = 0.04; // carrier life
const O = 0.035; // outline width

/** Arrow pop: overshoot in, settle, hold, a small bump, then stepped shrink away. */
const POP: Curve = [[0, 0.15], [0.06, 1.32], [0.12, 0.88], [0.18, 1.06], [0.24, 1], [0.74, 1], [0.79, 1.08], [0.85, 0.82], [0.92, 0.5], [0.97, 0.18], [1, 0]];

/** One arrow kind: the centre arrow, or the side pair (one set of emitters fired at two points). */
type Arrow = {
  id: string; at: Vec3[]; time: number[]; life: number;
  r: number; h: number; rs: number; ls: number; core: boolean;
};
/** Rise: up speed V0, slowed by G (fast in, slow out; still drifting up at the end). */
const V0 = 2.2;
const G = 1.4;
const ARROWS: Arrow[] = [
  { id: 'c', at: [[0, 0.62, 0.05]], time: [0], life: 1.3, r: 0.2, h: 0.3, rs: 0.07, ls: 0.42, core: true },
  { id: 's', at: [[-0.46, 0.5, 0], [0.46, 0.42, 0]], time: [0.08, 0.15], life: 1.05, r: 0.14, h: 0.21, rs: 0.05, ls: 0.3, core: false },
];

/** Unseen carrier: flies to `at` and fires `subs` there on death. */
const carrier = (id: string, phase: 'anticipation' | 'impact' | 'linger', times: number[], at: Vec3, subs: string[]): Emitter =>
  em({
    id, phase, lifetime: CL, size: 0.01, maxParticles: 4, bursts: times.map((time) => ({ time, count: 1 })),
    velocity: carry(at, CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: B('disc'),
  });

const arrowParts = (a: Arrow): Emitter[] => {
  const base = { lifetime: a.life, size: 1, sub: true, maxParticles: 3, velocity: [0, V0, 0] as Vec3, gravity: G, sizeOverLifetime: POP, textureSheet: FLAT };
  const shaft = { ...base, rotation3d: [180, 0, 0] as [number, number, number] };
  const parts: Emitter[] = [
    ...a.at.flatMap((at, i) => [
      carrier(`${a.id}${i}_ac`, 'impact', [a.time[i]!], at, [`${a.id}_shaft_out`, `${a.id}_shaft`, `${a.id}_head`, ...(a.core ? [`${a.id}_core`] : [])]),
      carrier(`${a.id}${i}_oc`, 'impact', [a.time[i]!], [at[0], at[1] - O, at[2] - 0.01], [`${a.id}_head_out`]),
    ]),
    em({ id: `${a.id}_shaft_out`, ...shaft, render: cone(a.rs + O, a.rs + O, a.ls + O) }),
    em({ id: `${a.id}_head_out`, ...base, render: cone(a.r + O * 1.6, 0, a.h + O * 3.2) }),
    em({ id: `${a.id}_shaft`, ...shaft, render: cone(a.rs, a.rs, a.ls, 1) }),
    em({ id: `${a.id}_head`, ...base, render: cone(a.r, 0, a.h, 1) }),
  ];
  if (a.core) parts.push(em({ id: `${a.id}_core`, ...base, render: cone(a.r * 0.46, 0, a.h * 0.6, 2) }));
  return parts;
};

// The glint: at the centre tip, a short way into its rise.
const GLINT_T = 0.3; // after the centre arrow is born
const C = ARROWS[0]!;
const cAt = carried([0, V0, 0], GLINT_T, G);
const GLINT_AT: Vec3 = [C.at[0]![0], C.at[0]![1] + cAt[1] + C.h * 0.95, 0.3];

const emitters: Emitter[] = [
  // ---- Ground: ring pinches in (anticipation), snaps out (impact), a low glow that goes last.
  em({
    id: 'ground_glow', phase: 'impact', lifetime: DUR - HIT - 0.2, size: 1.1,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.1], [0.15, 1], [0.6, 0.9], [0.85, 0.6], [1, 0.3]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'gather', phase: 'anticipation', lifetime: HIT + 0.02, size: 1.9,
    sizeOverLifetime: [[0, 1.08], [0.35, 0.8], [0.7, 0.55], [1, 0.42]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'ground_ring', phase: 'impact', lifetime: 0.4, size: 1.9,
    sizeOverLifetime: [[0, 0.3], [0.25, 0.85], [0.6, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // ---- Secondary: sparks (neutral) or leaves and spores (nature) drift up with the arrows.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.55, 0.8], size: [0.1, 0.15], speed: [0.2, 0.5], maxParticles: 16,
    bursts: [{ time: 0.02, count: 4 }, { time: 0.12, count: 3 }, { time: 0.22, count: 3 }],
    shape: { type: 'circle', radius: 0.5 }, velocity: [0, 1.7, 0], gravity: 1.2, rotation: [-20, 20],
    sizeOverLifetime: [[0, 0.2], [0.12, 1.25], [0.25, 1], [0.7, 0.85], [0.85, 0.5], [1, 0]], render: B('star'),
  }),
  em({
    id: 'leaves', phase: 'impact', lifetime: [0.8, 1.0], size: [0.16, 0.2], speed: [0.3, 0.6], maxParticles: 10,
    bursts: [{ time: 0.03, count: 3 }, { time: 0.15, count: 3 }], shape: { type: 'circle', radius: 0.5 },
    velocity: [0, 1.4, 0], gravity: 1.1, rotation: [0, 360], noise: { strength: 0.35, frequency: 1.3, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.2], [0.12, 1.2], [0.25, 1], [0.75, 0.85], [0.88, 0.5], [1, 0]], render: B(LEAF),
  }),
  em({
    id: 'spores', phase: 'linger', lifetime: [0.5, 0.65], size: [0.06, 0.09], maxParticles: 12,
    bursts: [{ time: 0, count: 3 }, { time: 0.15, count: 2 }, { time: 0.3, count: 2 }, { time: 0.45, count: 2 }],
    shape: { type: 'circle', radius: 0.45 }, velocity: [0, 1.0, 0], noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.3, 1], [0.75, 0.8], [0.9, 0.45], [1, 0]], render: B('disc'),
  }),
  // ---- The arrows: centre first, then left and right.
  ...ARROWS.flatMap(arrowParts),
  // ---- The glint on the centre tip: a dark-backed flash star pops and closes fast.
  carrier('glint_c', 'impact', [GLINT_T], GLINT_AT, ['glint_back', 'glint']),
  em({ id: 'glint_back', sub: true, lifetime: 0.24, size: 0.78, rotation: 0, sizeOverLifetime: [[0, 0.2], [0.18, 1.25], [0.35, 1], [0.6, 0.7], [0.8, 0.35], [1, 0]], render: B('star', 3) }),
  em({ id: 'glint', sub: true, lifetime: 0.24, size: 0.64, rotation: 0, sizeOverLifetime: [[0, 0.2], [0.18, 1.3], [0.35, 1], [0.6, 0.65], [0.8, 0.3], [1, 0]], render: B('star', 3) }),
];

const look = (el: El): Record<string, Gradient> => {
  const p = RAMPS[el];
  const g: Record<string, Gradient> = {
    ground_glow: bandsAt([[0, p[2], 0.1], [0.4, p[2], 0.06], [0.75, p[1], 0.05]]),
    gather: bandsAt([[0, p[2], 1], [0.6, p[3], 1]]),
    ground_ring: bandsAt([[0, p[2], 1], [0.35, p[1], 1]]),
    sparks: only(el, 'neutral', bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]])),
    leaves: only(el, 'nature', bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.75, p[1], 1]])),
    spores: only(el, 'nature', bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
    glint_back: bandsAt([[0, p[1], 1]]),
    glint: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  };
  for (const a of ARROWS) {
    const main = a.core;
    g[`${a.id}_shaft_out`] = bandsAt([[0, p[0], 1]]);
    g[`${a.id}_head_out`] = bandsAt([[0, p[0], 1]]);
    g[`${a.id}_shaft`] = main ? bandsAt([[0, p[3], 1], [0.08, p[2], 1], [0.8, p[1], 1]]) : bandsAt([[0, p[2], 1], [0.78, p[1], 1]]);
    g[`${a.id}_head`] = main ? bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.8, p[2], 1]]) : bandsAt([[0, p[3], 1], [0.1, p[2], 1], [0.78, p[1], 1]]);
    if (main) g[`${a.id}_core`] = bandsAt([[0, p[4], 1], [0.8, p[3], 1]]);
  }
  for (const e of emitters) if (!(e.id in g)) g[e.id] = HIDDEN;
  return g;
};

const ELEMENTS: Record<El, Record<string, Gradient>> = { nature: look('nature'), neutral: look('neutral') };

export default defineEffect({
  id: 'level_up/stat_up',
  style: 'toon',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HIT },
    { name: 'impact', start: HIT, end: 0.5 },
    { name: 'linger', start: 0.5, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.neutral[e.id]! })),
});
