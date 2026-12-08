// movement/glide, toon (wind; basic): the airflow round a gliding unit, seen from above (rigView elevated). The unit
// glides along +X, so everything it sheds flows back along -X. Two dashed speed lines trail off the wingtips: blades with
// a round head toward the tip, a new one every 0.16 s per tip (dashes never touch) that pops from small to an overshoot and settles, each a
// near-white band at first stepping down to pale and mid teal inside a dark outline (the brightest value of the
// effect). Two thinner, sparser airflow dashes run over the body one value band lower. Ahead of them a flat bow
// crescent of air pops at the nose every 0.3 s, slides back and opens out. Wind flavour: small swirl curls pop off
// beside the trailing ends of the lines (under them) and roll outward, and a few leaves are carried past. Intro: the
// tip dashes and the first bow crescent pop in; outro: the dashes run on a moment, then the last curls and leaves
// blow away in turn. Basic tier: small (a unit's wingspan), muted, never over the body. Numbers are art, tuned by eye
// on the factory renders; none is a target.
//
// Every part is fired by an unseen carrier (`carry`) that flies from the attach point to its spawn point. Dashes are
// billboard blades (outline below); bows and curls are crescent meshes whose outline is a concentric crescent (same
// centre, a little larger radius, width and arc), so it shows on every side.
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

// Wingtip streaks: `streak` blades (round head at the tip end, tapering back), a new one every 0.08 s per tip, overlapping
// into one unbroken line. A billboard scales about its centre, so each blade pops in length and width together (small,
// overshoot, settle) and its ink band is the same blade a third larger on the same centre (shows on every side). The
// rig view looks along -Z, so world X is screen horizontal and the unrotated blades lie along the flight line.
const STREAK_V = 3.4;
const STREAK_LIFE = 0.4;
const INK = 1.35;
const STREAK_EVERY = 0.16;

const POP: Curve = [[0, 0.4], [0.1, 1.3], [0.18, 1.3], [0.3, 1], [0.78, 1], [0.78, 0.8], [0.9, 0.8], [0.9, 0.55], [1, 0.55]];
type Lane = { prefix: string; z: number; x: number; w: number; life: number; g: Gradient; order: number };
const slivers = (side: 1 | -1, tag: string, phase: 'intro' | 'loop' | 'outro', loop: boolean, times: number[], lane: Lane): Emitter[] => {
  const ids = [`${lane.prefix}_back_${tag}`, `${lane.prefix}_${tag}`];
  const blade = (order: number) => ({ mode: 'billboard' as const, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order });
  const look = { sub: true, lifetime: lane.life, maxParticles: 6, velocity: [-STREAK_V, 0, side * 0.04] as [number, number, number], sizeOverLifetime: POP };
  return [
    em({
      id: `${lane.prefix}_seed_${tag}`, phase, loop, lifetime: CL, size: 0.01, maxParticles: 4, bursts: times.map((time) => ({ time, count: 1 })),
      // Blade centre a little behind the lane start, so the head sits at the tip.
      velocity: carry([lane.x - lane.w * 0.45, TIP_Y, side * lane.z], CL),
      subEmitters: ids.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({ ...look, id: ids[0]!, size: lane.w * INK, colorOverLifetime: bandsAt([[0, C.ink, 1]]), render: blade(lane.order) }),
    em({ ...look, id: ids[1]!, size: lane.w, colorOverLifetime: lane.g, render: blade(lane.order + 1) }),
  ];
};
/** Wingtip lane: the primary, near-white at the tip. */
const TIP: Lane = { prefix: 'tip', z: TIP_Z, x: TIP_X, w: 0.38, life: STREAK_LIFE, order: 3,
  g: bandsAt([[0, C.core, 1], [0.25, C.hi, 1], [0.58, C.mid, 1]]) };
/** Airflow lanes over the body: thinner, one value band lower, sparser. */
const FLOW: Lane = { prefix: 'flow', z: 0.3, x: -0.3, w: 0.28, life: 0.24, order: -1,
  g: bandsAt([[0, C.mid, 1], [0.6, C.shade, 1]]) };

// Bow crescents: air parting round the nose, sliding back along the body and opening out.
const BOW_R = 0.42;
const BOW_EVERY = 0.3;
const BOW_LIFE = 0.3;
const bowSize: Curve = [[0, 0.4], [0.12, 1.35], [0.28, 1], [0.66, 1.08], [0.66, 0.85], [0.83, 0.85], [0.83, 0.6], [1, 0.6]];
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
const curlSize: Curve = [[0, 0.4], [0.12, 1.35], [0.26, 1], [0.66, 1], [0.66, 0.8], [0.83, 0.8], [0.83, 0.6], [1, 0.6]];
const curls = (tag: string, side: 1 | -1, phase: 'loop' | 'outro', loop: boolean, times: number[], spin: number): Emitter[] => {
  const ids = [`curl_back_${tag}`, `curl_${tag}`];
  const v: [number, number, number] = [-1.3, 0, side * 0.35];
  const look = { sub: true, lifetime: CURL_LIFE, size: 1, maxParticles: 3, textureSheet: FLAT, velocity: v, sizeOverLifetime: curlSize,
    rotation3d: [0, spin, 0] as [number, number, number] };
  return [
    em({
      id: `curl_seed_${tag}`, phase, loop, lifetime: CL, size: 0.01, maxParticles: 3, bursts: times.map((time) => ({ time, count: 1 })),
      velocity: carry([TIP_X - 0.9, TIP_Y, side * (TIP_Z + 0.36)], CL),
      subEmitters: ids.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({ ...look, id: ids[0]!, colorOverLifetime: bandsAt([[0, C.ink, 1]]), render: crescent(0.19, 0.085, 250, 1) }),
    em({ ...look, id: ids[1]!, colorOverLifetime: bandsAt([[0, C.hi, 1], [0.3, C.mid, 1], [0.65, C.shade, 1]]), render: crescent(0.175, 0.055, 240, 2) }),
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
      id: `leaf_${tag}${i}`, sub: true, lifetime: 0.62, size: 0.4, rotation: 40 + i * 95, velocity: [-2.6, 0.25 - (i % 2) * 0.4, z * 0.4],
      noise: { strength: 0.15, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: bandsAt([[0, C.hi, 1], [0.55, C.mid, 1]]),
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
  ...slivers(1, 'a', 'loop', true, cadence(0.4, 0.12), FLOW),
  ...slivers(-1, 'b', 'loop', true, cadence(0.4, 0.32), FLOW),
  ...slivers(1, 'ai', 'intro', false, [0], TIP),
  ...slivers(-1, 'bi', 'intro', false, [0.08], TIP),
  ...slivers(1, 'a', 'loop', true, cadence(STREAK_EVERY, 0), TIP),
  ...slivers(-1, 'b', 'loop', true, cadence(STREAK_EVERY, 0.08), TIP),
  // Outro: the streaks keep coming for a moment after the loop, then the trail runs out behind the unit.
  ...slivers(1, 'ao', 'outro', false, [0, 0.16], TIP),
  ...slivers(-1, 'bo', 'outro', false, [0.08, 0.24], TIP),
  ...curls('a', 1, 'loop', true, cadence(0.6, 0.05), 150),
  ...curls('b', -1, 'loop', true, cadence(0.6, 0.35), 30),
  ...curls('oa', 1, 'outro', false, [0.02], 150),
  ...curls('ob', -1, 'outro', false, [0.1], 30),
  ...leaves('l', 'loop', true, [[0.2, 0.1, 0.05], [1.0, -0.05, -0.12], [1.8, 0.05, 0.1]]),
  ...leaves('o', 'outro', false, [[0.05, 0.05, -0.05]]),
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
