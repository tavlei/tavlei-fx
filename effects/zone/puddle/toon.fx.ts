// zone/puddle, toon (fire, ice, dark, holy, nature, poison, water): a liquid pool on the ground. Intro: the pool splats
// out past full size and settles; loop: a lobed pool in flat bands: a thin dark rim, a narrow body band and a wide
// lighter inner band that carries most of the area, with a crescent shine. Two copies of each band, turned against each
// other, swell and shrink out of step, so the lobed edge wobbles slowly. Filled bubbles (small domes) swell up at random
// spots and pop: each leaves a ring that spreads on the surface and a 2-frame splash of droplets. Outro: the pool shrinks
// away into its centre. Defensive tier: muted. Everything is a flat alpha layer, so it reads on both backgrounds.
// Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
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

const INTRO = 0.3;
const PERIOD = 2;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 0.5;
/** Pool layers: one particle per loop cycle, living a few frames into the next (same size at both ends: no seam). */
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05 };
/** Slow wobble: copy A swells while copy B shrinks, one full swing per cycle; ends equal. */
const WOB_A: [number, number][] = [[0, 1], [0.25, 1.045], [0.5, 1], [0.75, 0.96], [1, 1]];
const WOB_B: [number, number][] = [[0, 1], [0.25, 0.96], [0.5, 1], [0.75, 1.045], [1, 1]];

/** Bubble seeds: RAYS ground directions, SEED_V m/s, a random life, so bubbles start at random spots within ~0.65 m
 * of the centre in the ground plane (a circle shape would scatter them in the vertical XY plane). */
const RAYS = 7;
const SEED_V = 3;
const SEED_LIFE: [number, number] = [0.03, 0.21];
/** Bubble life (s): it pops at the end. */
const BUBBLE = 0.48;

const look = (p: Palette): Record<string, Gradient> => ({
  rim_a: bandsAt([[0, p[0], 0.95]]),
  rim_b: bandsAt([[0, p[0], 0.95]]),
  body_a: bandsAt([[0, p[1], 1]]),
  body_b: bandsAt([[0, p[1], 1]]),
  inner_a: bandsAt([[0, p[2], 1]]),
  inner_b: bandsAt([[0, p[2], 1]]),
  shine: bandsAt([[0, p[3], 0.9]]),
  ...Object.fromEntries(Array.from({ length: RAYS }, (_, k) => [`seeds_${k}`, bandsAt([[0, p[3], 0]])])),
  bubbles: bandsAt([[0, p[3], 1]]),
  pop_ring: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[3], 0.5]]),
  pop_drops: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  splat_back: bandsAt([[0, p[0], 0.95]]),
  splat: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  drain_back: bandsAt([[0, p[0], 0.95]]),
  drain: bandsAt([[0, p[1], 1]]),
  drain_inner: bandsAt([[0, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.poison!;
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });
const lobes = { mode: 'horizontal' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A pool band: copy A and copy B, turned apart and wobbling out of step. */
const band = (id: string, size: number, turn: number): Omit<Emitter, 'colorOverLifetime'>[] => [
  { id: `${id}_a`, phase: 'loop', ...at, ...cycle, size, rotation: turn, sizeOverLifetime: WOB_A, render: lobes },
  { id: `${id}_b`, phase: 'loop', ...at, ...cycle, size: size * 0.98, rotation: turn + 26, sizeOverLifetime: WOB_B, render: lobes },
];

// Draw order (one order, emitter order): the pool from its dark rim in, shine, seeds (never drawn), bubbles, then
// their pops on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  ...band('rim', 3.3, 10),
  ...band('body', 3.12, 10),
  ...band('inner', 2.62, 22),
  {
    // A crescent shine on the surface.
    id: 'shine', phase: 'loop', ...at, ...cycle, size: 1.05, rotation: 200, sizeOverLifetime: [[0, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  // Seeds (never drawn) slide out from the centre along fixed ground rays and die after a random time; each death
  // starts a bubble there, and its pop (ring and splash) when the bubble's life is up. Rays fire in turn (staggered
  // bursts, twice per cycle each), so bubbles come one after another.
  ...Array.from({ length: RAYS }, (_, k) => {
    const a = ((360 / RAYS) * k + 17) * (Math.PI / 180);
    return {
      id: `seeds_${k}`, phase: 'loop' as const, anchor: 'source' as const, space: 'world' as const, loop: true, rate: 0,
      bursts: [{ time: (k * PERIOD) / (2 * RAYS), count: 1 }, { time: (k * PERIOD) / (2 * RAYS) + PERIOD / 2, count: 1 }], maxParticles: 3, lifetime: SEED_LIFE, speed: [0.2, 0.5] as [number, number],
      size: 0.01, shape: { type: 'sphere' as const, radius: 0.01 }, velocity: [SEED_V * Math.cos(a), 0, SEED_V * Math.sin(a)] as [number, number, number],
      sizeOverLifetime: [[0, 0], [1, 0]] as [number, number][], render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
      subEmitters: [
        { trigger: 'death' as const, emitter: 'bubbles' }, { trigger: 'death' as const, emitter: 'pop_ring' }, { trigger: 'death' as const, emitter: 'pop_drops' },
      ],
    };
  }),
  {
    // Bubbles: small filled domes that swell up, then pop at BUBBLE (the ring and splash start then).
    id: 'bubbles', sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 8, lifetime: BUBBLE, speed: 0, size: [0.8, 1.15], shape: { type: 'point' },
    sizeOverLifetime: [[0, 0], [0.75, 1], [0.92, 1.12], [1, 1.12]], textureSheet: FLAT,
    render: { mode: 'mesh', mesh: { procedural: 'dome', radius: 0.16, segments: 16 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pop ring: a thin ring spreading on the surface where a bubble burst.
    id: 'pop_ring', sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: BUBBLE, count: 1 }],
    maxParticles: 8, lifetime: 0.32, speed: 0, size: 1, shape: { type: 'point' }, textureSheet: FLAT,
    sizeOverLifetime: [[0, 0.3], [0.4, 0.8], [1, 1.1]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.24, outer: 0.3, segments: 32 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Splash: a few droplets thrown up and out for about two frames.
    id: 'pop_drops', sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: BUBBLE, count: 4 }],
    maxParticles: 24, lifetime: [0.16, 0.2], speed: [0.9, 1.3], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.05 },
    velocity: [0, 1.6, 0], gravity: 9, sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the pool splats out past full size and settles.
    id: 'splat_back', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: 3.3, rotation: 10,
    sizeOverLifetime: [[0, 0.1], [0.55, 1.12], [0.8, 0.97], [1, 1]], render: lobes,
  },
  {
    id: 'splat', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: 3.12, rotation: 10,
    sizeOverLifetime: [[0, 0.1], [0.55, 1.12], [0.8, 0.97], [1, 1]], render: lobes,
  },
  {
    // Outro: the pool shrinks into its centre, the inner band first.
    id: 'drain_back', phase: 'outro', ...at, ...once(), lifetime: END - LOOP_END, size: 3.3, rotation: 10,
    sizeOverLifetime: [[0, 1], [0.5, 0.9], [0.85, 0.45], [1, 0]], render: lobes,
  },
  {
    id: 'drain', phase: 'outro', ...at, ...once(), lifetime: END - LOOP_END, size: 3.12, rotation: 10,
    sizeOverLifetime: [[0, 1], [0.5, 0.9], [0.85, 0.45], [1, 0]], render: lobes,
  },
  {
    id: 'drain_inner', phase: 'outro', ...at, ...once(), lifetime: (END - LOOP_END) * 0.8, size: 2.62, rotation: 22,
    sizeOverLifetime: [[0, 1], [0.4, 0.8], [0.8, 0.3], [1, 0]], render: lobes,
  },
];

export default defineEffect({
  id: 'zone/puddle',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
});
