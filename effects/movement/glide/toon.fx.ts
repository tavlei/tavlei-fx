// movement/glide, toon (wind; basic): the airflow round a gliding unit, seen from above (rigView elevated). The unit
// glides along +X, so everything it sheds flows back along -X. Two thin streaks trail off the wingtips without a break:
// long pointed slivers, a new one every 0.1 s per tip with a width pop (hardest on each bow beat), each a near-white
// band at the tip stepping down to pale and mid teal inside a dark outline (the brightest value of the effect). Two thinner, sparser airflow slivers run over the
// body one value band lower. Ahead of them a flat bow crescent of air pops at the nose every 0.3 s, slides back and
// opens out. Wind flavour: small swirl curls pop off the wingtips in turn and roll back, and a few leaves are carried
// past. Intro: the tip streaks snap on and the first bow crescent pops; outro: the streaks stop at the tips and the
// last curls and leaves blow away in turn. Basic tier: small (a unit's wingspan), muted, never over the body. Numbers
// are art, tuned by eye on the factory renders; none is a target.
//
// Every part is fired by an unseen carrier (`carry`) that flies from the attach point to its spawn point. Slivers are
// stretched lenses (outline placement below); bows and curls are crescent meshes whose outline is a concentric
// crescent (same centre, a little larger radius, width and arc), so it shows on every side.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const WIND: Palette = ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'];

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const crescent = (radius: number, width: number, deg: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order,
});
const LEAF = { file: 'textures/toon/leaf.png' };

const INTRO = 0.2;
const LOOP_END = 2.6;
const END = 3.05;
/** Loop period: every loop cadence divides it, so frames one period apart match. */
const P = LOOP_END - INTRO;
/** Carrier life: fires on its second step. */
const CL = 0.02;
/** Wingtips: a little behind the body centre, half a wingspan out. */
const TIP_X = 0;
const TIP_Z = 0.75;
const TIP_Y = 0.02;

// Palette: near-white only on the streak heads; mid and pale bands below it; ink for every outline.
const C = {
  ink: WIND[0],
  shade: mute(WIND[1], 0.25),
  mid: mute(WIND[2], 0.3),
  hi: mute(WIND[3], 0.15),
  core: WIND[4],
};

// Wingtip streaks: long thin slivers (a `disc` stretched along its velocity into a pointed lens), a new one every
// 0.1 s per tip, overlapping into one unbroken line. A stretched band keeps its head at its particle and trails behind
// it, so each sliver is spawned one sliver length behind its lane start (its tail then starts there), and its ink band
// half the width difference further ahead: with the same stretch the ink then shows on every side (spec/src/bands.ts).
// Width pops with an overshoot at birth; the slivers born on a bow beat pop hardest.
const STREAK_V = 3.4;
const STREAK_LIFE = 0.26;
const STRETCH = 0.165;
const INK = 0.045;

const POP_SOFT: Curve = [[0, 0.75], [0.07, 1.15], [0.18, 1], [0.85, 1], [1, 0.7]];
const POP_BEAT: Curve = [[0, 0.7], [0.07, 1.4], [0.13, 1.4], [0.24, 1], [0.85, 1], [1, 0.7]];
type Lane = { prefix: string; z: number; x: number; w: number; life: number; g: Gradient; order: number };
const slivers = (side: 1 | -1, tag: string, phase: 'intro' | 'loop', loop: boolean, times: number[], lane: Lane, pop: Curve): Emitter[] => {
  const ids = { ink: `${lane.prefix}_back_${tag}`, core: `${lane.prefix}_${tag}` };
  const v: [number, number, number] = [-STREAK_V, 0, side * 0.04];
  const len = lane.w + STREAK_V * STRETCH;
  const seed = (id: string, ahead: number, sub: string) => em({
    id, phase, loop, lifetime: CL, size: 0.01, maxParticles: 4, bursts: times.map((time) => ({ time, count: 1 })),
    velocity: carry([lane.x - len - ahead, TIP_Y, side * lane.z], CL), subEmitters: [{ trigger: 'death', emitter: sub }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  });
  const lens = (order: number) => ({ mode: 'stretched' as const, stretch: STRETCH, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order });
  const look = { sub: true, lifetime: lane.life, maxParticles: 6, velocity: v, sizeOverLifetime: pop };
  return [
    seed(`${lane.prefix}_seed_back_${tag}`, INK / 2, ids.ink),
    seed(`${lane.prefix}_seed_${tag}`, 0, ids.core),
    em({ ...look, id: ids.ink, size: lane.w + INK, colorOverLifetime: bandsAt([[0, C.ink, 1]]), render: lens(lane.order) }),
    em({ ...look, id: ids.core, size: lane.w, colorOverLifetime: lane.g, render: lens(lane.order + 1) }),
  ];
};
/** Wingtip lane: the primary, near-white at the tip. */
const TIP: Lane = { prefix: 'tip', z: TIP_Z, x: TIP_X, w: 0.065, life: STREAK_LIFE, order: 3,
  g: bandsAt([[0, C.core, 1], [0.25, C.hi, 1], [0.58, C.mid, 1]]) };
/** Airflow lanes over the body: thinner, one value band lower, sparser. */
const FLOW: Lane = { prefix: 'flow', z: 0.3, x: -0.3, w: 0.04, life: 0.24, order: -1,
  g: bandsAt([[0, C.mid, 1], [0.6, C.shade, 1]]) };

// Bow crescents: air parting round the nose, sliding back along the body and opening out.
const BOW_R = 0.42;
const BOW_EVERY = 0.3;
const BOW_LIFE = 0.48;
const bowSize: Curve = [[0, 0.55], [0.12, 1.12], [0.25, 1], [0.7, 1.3], [0.88, 1.15], [1, 0.75]];
const bows = (tag: string, phase: 'intro' | 'loop', loop: boolean, times: number[]): Emitter[] => {
  const ids = [`bow_back_${tag}`, `bow_${tag}`];
  const base = {
    sub: true, lifetime: BOW_LIFE, size: 1, maxParticles: 3, textureSheet: FLAT, velocity: [-1, 0, 0] as [number, number, number],
    sizeOverLifetime: bowSize,
  };
  return [
    em({
      id: `bow_seed_${tag}`, phase, loop, lifetime: CL, size: 0.01, maxParticles: 3, bursts: times.map((time) => ({ time, count: 1 })),
      velocity: carry([0, 0, 0], CL), subEmitters: ids.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({ ...base, id: ids[0]!, colorOverLifetime: bandsAt([[0, C.ink, 1]]), render: crescent(BOW_R + 0.022, 0.085, 128, 1) }),
    em({ ...base, id: ids[1]!, colorOverLifetime: bandsAt([[0, C.hi, 1], [0.25, C.mid, 1], [0.6, C.shade, 1]]),
      render: crescent(BOW_R, 0.042, 120, 2) }),
  ];
};

// Swirl curls: a small flat curl pops off a wingtip, rolls back and outward, and shrinks away.
const CURL_LIFE = 0.42;
const curlSize: Curve = [[0, 0.4], [0.15, 1.2], [0.3, 1], [0.7, 0.9], [0.88, 0.55], [1, 0.2]];
const curls = (tag: string, side: 1 | -1, phase: 'loop' | 'outro', loop: boolean, times: number[], spin: number): Emitter[] => {
  const ids = [`curl_back_${tag}`, `curl_${tag}`];
  const v: [number, number, number] = [-1.9, 0.08, side * 0.3];
  const look = { sub: true, lifetime: CURL_LIFE, size: 1, maxParticles: 3, textureSheet: FLAT, velocity: v, sizeOverLifetime: curlSize,
    rotation3d: [0, spin, 0] as [number, number, number] };
  return [
    em({
      id: `curl_seed_${tag}`, phase, loop, lifetime: CL, size: 0.01, maxParticles: 3, bursts: times.map((time) => ({ time, count: 1 })),
      velocity: carry([TIP_X - 0.32, TIP_Y + 0.02, side * (TIP_Z + 0.05)], CL),
      subEmitters: ids.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({ ...look, id: ids[0]!, colorOverLifetime: bandsAt([[0, C.ink, 1]]), render: crescent(0.19, 0.085, 250, 5) }),
    em({ ...look, id: ids[1]!, colorOverLifetime: bandsAt([[0, C.hi, 1], [0.3, C.mid, 1], [0.65, C.shade, 1]]), render: crescent(0.175, 0.055, 240, 6) }),
  ];
};

// Leaves carried past the unit, one at a time.
const leaves = (tag: string, phase: 'loop' | 'outro', loop: boolean, spots: [time: number, y: number, z: number][]): Emitter[] =>
  spots.flatMap(([time, y, z], i) => [
    em({
      id: `leaf_seed_${tag}${i}`, phase, loop, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
      velocity: carry([0.3, y, z], CL), subEmitters: [{ trigger: 'death', emitter: `leaf_${tag}${i}` }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: `leaf_${tag}${i}`, sub: true, lifetime: 0.62, size: 0.2, rotation: 40 + i * 95, velocity: [-2.6, 0.25 - (i % 2) * 0.4, z * 0.4],
      noise: { strength: 0.35, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: bandsAt([[0, C.mid, 1], [0.55, C.shade, 1]]),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.75, 0.9], [0.9, 0.55], [1, 0.2]],
      render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1, order: 7 },
    }),
  ]);

/** Times `k * every + off` in one loop period. */
const cadence = (every: number, off: number) => Array.from({ length: Math.round(P / every) }, (_, k) => +(k * every + off).toFixed(4));

const build = (): Emitter[] => [
  // Back to front: bow crescents (under the streaks), the wingtip streaks, the curls, the leaves.
  ...bows('i', 'intro', false, [0]),
  ...bows('l', 'loop', true, cadence(BOW_EVERY, 0.1)),
  ...slivers(1, 'a', 'loop', true, cadence(0.4, 0.12), FLOW, POP_SOFT),
  ...slivers(-1, 'b', 'loop', true, cadence(0.4, 0.32), FLOW, POP_SOFT),
  // Intro: the first slivers of each tip pop hard; then every third sliver (the one born on a bow beat) does.
  ...slivers(1, 'ai', 'intro', false, [0, 0.1], TIP, POP_BEAT),
  ...slivers(-1, 'bi', 'intro', false, [0.05, 0.15], TIP, POP_BEAT),
  ...slivers(1, 'a', 'loop', true, cadence(BOW_EVERY, 0.1), TIP, POP_BEAT),
  ...slivers(1, 'a2', 'loop', true, [...cadence(BOW_EVERY, 0), ...cadence(BOW_EVERY, 0.2)].sort((x, y) => x - y), TIP, POP_SOFT),
  ...slivers(-1, 'b', 'loop', true, cadence(BOW_EVERY, 0.15), TIP, POP_BEAT),
  ...slivers(-1, 'b2', 'loop', true, [...cadence(BOW_EVERY, 0.05), ...cadence(BOW_EVERY, 0.25)].sort((x, y) => x - y), TIP, POP_SOFT),
  ...curls('a', 1, 'loop', true, cadence(0.6, 0.05), 150),
  ...curls('b', -1, 'loop', true, cadence(0.6, 0.35), 30),
  ...curls('oa', 1, 'outro', false, [0.02], 150),
  ...curls('ob', -1, 'outro', false, [0.1], 30),
  ...leaves('l', 'loop', true, [[0.2, 0.35, 0.25], [1.0, -0.2, -0.35], [1.8, 0.15, 0.1]]),
  ...leaves('o', 'outro', false, [[0.05, 0.25, -0.2]]),
];

const emitters = build();

export default defineEffect({
  id: 'movement/glide',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 5,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: { wind: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  rigView: 'elevated',
});
