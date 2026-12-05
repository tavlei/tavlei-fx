// zone/puddle, toon (fire, ice, dark, holy, nature, poison, water): a liquid pool on the ground. Intro: the pool splats
// out past full size and settles; loop: a lobed pool in flat bands (dark rim, muted body, a lighter inner lobe, a crescent
// shine) holds still so its boundary always reads, while hard rings ripple out at random spots and outlined bubbles rise
// a little and pop; outro: the pool shrinks away into its centre. Defensive tier: muted, low saturation. Everything is a
// flat alpha layer (the ground layers lie horizontal), so it reads on both backgrounds. Elevated rig view. Numbers are
// art, tuned by eye on the factory renders; none is a target.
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
const still: [number, number][] = [[0, 1], [1, 1]];

const look = (p: Palette): Record<string, Gradient> => ({
  pool_back: bandsAt([[0, p[0], 0.95]]),
  pool: bandsAt([[0, p[1], 1]]),
  pool_mid: bandsAt([[0, p[2], 0.85]]),
  shine: bandsAt([[0, p[3], 0.9]]),
  ripples: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.6]]),
  bubbles: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  splat_back: bandsAt([[0, p[0], 0.95]]),
  splat: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  drain_back: bandsAt([[0, p[0], 0.95]]),
  drain: bandsAt([[0, p[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.poison!;
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });

// Draw order (one order, emitter order): the pool from its dark rim in, then ripples, bubbles on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    id: 'pool_back', phase: 'loop', ...at, ...cycle, size: 3.3, rotation: 10, sizeOverLifetime: still,
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pool', phase: 'loop', ...at, ...cycle, size: 3.05, rotation: 10, sizeOverLifetime: still,
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Inner lobe, turned against the pool so the bands do not echo its outline.
    id: 'pool_mid', phase: 'loop', ...at, ...cycle, size: 1.9, rotation: 40, sizeOverLifetime: still,
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // A crescent shine on the surface.
    id: 'shine', phase: 'loop', ...at, ...cycle, size: 1.1, rotation: 200, sizeOverLifetime: still,
    render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Ripples: hard rings spreading at random spots on the pool.
    id: 'ripples', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 3, bursts: [], maxParticles: 4,
    lifetime: [0.6, 0.7], speed: 0, size: [0.6, 0.75], shape: { type: 'circle', radius: 0.7 },
    sizeOverLifetime: [[0, 0.15], [0.4, 0.75], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Bubbles: outlined rings that rise a little off the pool and pop (scale pop, then gone).
    id: 'bubbles', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 5, bursts: [], maxParticles: 6,
    lifetime: [0.55, 0.7], speed: 0, size: [0.2, 0.28], shape: { type: 'circle', radius: 0.8 }, velocity: [0, 0.25, 0],
    sizeOverLifetime: [[0, 0.2], [0.7, 1], [0.82, 1.3], [0.86, 0], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the pool splats out past full size and settles.
    id: 'splat_back', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: 3.3, rotation: 10,
    sizeOverLifetime: [[0, 0.1], [0.55, 1.12], [0.8, 0.97], [1, 1]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'splat', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: 3.05, rotation: 10,
    sizeOverLifetime: [[0, 0.1], [0.55, 1.12], [0.8, 0.97], [1, 1]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: the pool shrinks into its centre.
    id: 'drain_back', phase: 'outro', ...at, ...once(), lifetime: END - LOOP_END, size: 3.3, rotation: 10,
    sizeOverLifetime: [[0, 1], [0.3, 0.8], [1, 0]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'drain', phase: 'outro', ...at, ...once(), lifetime: END - LOOP_END, size: 3.05, rotation: 10,
    sizeOverLifetime: [[0, 1], [0.3, 0.8], [1, 0]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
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
