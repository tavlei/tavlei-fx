// cone/gust, toon (wind; damage tier): a channelled push of wind over a wedge in front of the caster. Intro: a bold bright
// ")" bow wave pops out of the mouth with a lobed puff. Loop: curved wind streaks shoot out along six fanned lanes, each a
// pale arc on a dark teal shell that pops in, grows as it flies and shrinks out at the reach, so the fan of streaks draws
// the wedge and its reach; small swirl curls and tumbling leaf crescents ride the gust a value band lower, and greyed dust
// puffs roll along the floor of the wedge at the back. Outro: the lanes stop, the last streaks fly off, then the curls,
// leaves and dust shrink out one after another. Everything is alpha with hard masks and flat bands, so it holds on the
// light background. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the factory renders; none is a
// target.
//
// The streak shells are exact: a lane's shell and its pale arc are two emitters with the same fixed spawn point, speed,
// rotation, rate and life, so every arc has its own shell; all shells draw in one batch under all arcs.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** sRGB hex mix: `t` = 0 gives `a`, 1 gives `b` (used to grey the dust down). */
function mix(a: string, b: string, t: number): string {
  const c = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}
const GREY = '#6a6670';

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 3.0;
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };

/** Streak lanes: angle above +X (degrees), emission rate, and which side the arc bulges (90 up, 270 down). */
const LANES: { deg: number; rate: number; yaw: number }[] = [
  { deg: 21, rate: 3.3, yaw: 90 },
  { deg: 10, rate: 3.8, yaw: 90 },
  { deg: 6, rate: 3.0, yaw: 270 },
  { deg: -6, rate: 3.5, yaw: 90 },
  { deg: -10, rate: 3.7, yaw: 270 },
  { deg: -21, rate: 3.2, yaw: 270 },
];
const FWD = 2.8;
const STREAK_LIFE = 0.6;
/** Pop in small with an overshoot at the mouth, grow while flying (the fan widens into a wedge), shrink out at the
 * reach. */
const STREAK_SIZE: Curve = [[0, 0.3], [0.14, 0.95], [0.3, 0.72], [0.8, 1.25], [1, 0]];

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    dust: bandsAt([[0, mix(p[2], GREY, 0.55), 1], [0.7, mix(p[1], GREY, 0.5), 1]]),
    curls: bandsAt([[0, p[2], 1], [0.3, p[1], 1]]),
    leaves: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
    bow_back: bandsAt([[0, p[1], 1]]),
    bow: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    pop: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    tail_curls: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
    tail_dust: bandsAt([[0, mix(p[2], GREY, 0.55), 1], [0.5, mix(p[1], GREY, 0.5), 1]]),
    pop_back: bandsAt([[0, p[1], 1]]),
  };
  LANES.forEach((_, i) => {
    g[`shell${i}`] = bandsAt([[0, p[1], 1]]);
    g[`streak${i}`] = bandsAt([[0, p[4], 1], [0.32, p[3], 1], [0.72, p[2], 1]]);
  });
  return g;
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.wind!;

/** A crescent mesh standing in the effect plane: `rotation3d` [90, yaw, 0] turns its bulge to `yaw` (90 up, 270 down,
 * 0 ahead). */
const arc = (radius: number, width: number, deg: number, order = 0) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const sprite = (texture: 'puff' | 'crescent') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

const lane = (i: number, band: 'shell' | 'streak'): Omit<Emitter, 'colorOverLifetime'> => {
  const { deg, rate, yaw } = LANES[i]!;
  const r = (deg * Math.PI) / 180;
  return {
    id: `${band}${i}`, phase: 'loop', ...at, loop: true, maxParticles: 4, rate, bursts: [{ time: 0, count: 1 }],
    lifetime: STREAK_LIFE, speed: 0, size: 1, shape: { type: 'point' }, rotation3d: [90, yaw + deg, 0],
    velocity: [FWD * Math.cos(r), FWD * Math.sin(r), 0], sizeOverLifetime: STREAK_SIZE,
    render: band === 'shell' ? arc(0.53, 0.16, 98) : arc(0.47, 0.07, 88),
  };
};

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Dust: greyed lobed puffs rolling low along the wedge, the back layer, lowest value.
    id: 'dust', phase: 'loop', ...at, loop: true, maxParticles: 12, rate: 8, bursts: [],
    lifetime: [0.7, 0.8], speed: [0.2, 0.5], size: [0.22, 0.28], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    velocity: [2.1, -0.2, 0], sizeOverLifetime: [[0, 0], [0.18, 0], [0.24, 0.9], [0.4, 1.15], [0.85, 1.3], [1, 0]],
    render: sprite('puff'),
  },
  {
    // Swirl curls: small open rings tumbling through the gust, one band under the streaks.
    id: 'curls', phase: 'loop', ...at, loop: true, maxParticles: 4, rate: 3.2, bursts: [],
    lifetime: [0.5, 0.56], speed: [0.1, 0.3], size: [1.3, 1.45], rotation3d: [90, [0, 360], 0],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [2.2, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.8, 1.1], [1, 0]], render: arc(0.15, 0.07, 250),
  },
  {
    // Leaves: dark crescents fluttering along the wedge.
    id: 'leaves', phase: 'loop', ...at, loop: true, maxParticles: 5, rate: 4, bursts: [],
    lifetime: [0.55, 0.65], speed: [0.3, 0.6], size: [0.15, 0.18], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    velocity: [2.4, 0.1, 0], noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 2, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.85, 1], [1, 0]], render: sprite('crescent'),
  },
  ...LANES.map((_, i) => lane(i, 'shell')),
  ...LANES.map((_, i) => lane(i, 'streak')),
  {
    // Intro: a bold ")" bow wave pops out of the mouth (dark shell under a pale band) with a lobed puff behind it.
    id: 'pop_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.56, speed: 0, size: 0.66, rotation: 20, shape: { type: 'point' }, velocity: [0.8, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.14, 1.2], [0.3, 0.95], [0.6, 0.8], [1, 0]], render: sprite('puff'),
  },
  {
    id: 'pop', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.52, speed: 0, size: 0.55, rotation: 20, shape: { type: 'point' }, velocity: [0.8, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.32, 0.95], [0.6, 0.75], [1, 0]], render: sprite('puff'),
  },
  {
    id: 'bow_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.46, speed: 0, size: 1, shape: { type: 'point' }, rotation3d: [90, 0, 0], velocity: [2.6, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.3], [0.42, 1], [0.75, 0.9], [1, 0]], render: arc(0.5, 0.2, 108, 1),
  },
  {
    id: 'bow', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.42, speed: 0, size: 1, shape: { type: 'point' }, rotation3d: [90, 0, 0], velocity: [2.6, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.22, 1.3], [0.46, 1], [0.8, 0.85], [1, 0]], render: arc(0.46, 0.12, 100, 1),
  },
  {
    // Outro: after the last streaks, a few curls and dust puffs drift off and shrink out, dust last.
    id: 'tail_curls', phase: 'outro', ...at, loop: false, maxParticles: 2, rate: 0, bursts: [{ time: 0.05, count: 2 }],
    lifetime: [0.42, 0.5], speed: [0.1, 0.3], size: [1.3, 1.4], rotation3d: [90, [0, 360], 0],
    shape: { type: 'sphere', radius: 0.3 }, velocity: [2.6, 0.3, 0],
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.36, 1.1], [0.5, 1], [1, 0]], render: arc(0.15, 0.07, 250),
  },
  {
    id: 'tail_dust', phase: 'outro', ...at, loop: false, maxParticles: 4, rate: 0, bursts: [{ time: 0.08, count: 4 }],
    lifetime: [0.5, 0.58], speed: [0.2, 0.4], size: [0.26, 0.32], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, velocity: [2.4, 0.15, 0],
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.36, 1.1], [0.5, 1], [1, 0]], render: sprite('puff'),
  },
];

export default defineEffect({
  id: 'cone/gust',
  style: 'toon',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
