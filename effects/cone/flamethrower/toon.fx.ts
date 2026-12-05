// cone/flamethrower, toon (fire, ice, poison, water, wind): a pressurised jet. Intro: a hard flash at the nozzle and the
// first licks shoot out (scale pop); loop: a narrow, fast jet of tapered licks in three flat bands (dark outer, saturated
// middle, pale core at the nozzle) that balloons into a lobed billow at the reach, where dark puffs roll up and away;
// outro: the jet cuts off and a few dark puffs drift. Narrow and fast where
// cone/breath is wide and rolling. All alpha, hard masks. Forward is local +X (aimed at `to`). Numbers are art, tuned
// by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 2.75;
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };

const look = (p: Palette): Record<string, Gradient> => ({
  smoke: bandsAt([[0, p[1], 1], [0.7, p[0], 1]]),
  billow: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  billow_hot: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  licks_outer: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
  licks: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_back: bandsAt([[0, p[1], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  fade: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

/** Jet speed (m/s): licks cross the reach in about a third of a second. */
const V = 5;

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Dark puffs born in the jet, hidden until the billow, then rolling up and shrinking out.
    id: 'smoke', phase: 'loop', ...at, loop: true, maxParticles: 16, rate: 12, bursts: [],
    lifetime: [0.5, 0.56], speed: [0.2, 0.5], size: [0.42, 0.52], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [3, 0.9, 0], gravity: -2,
    sizeOverLifetime: [[0, 0], [0.42, 0], [0.55, 0.9], [0.8, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // The billow at the reach: lobed puffs hidden in the jet, then ballooning where the jet ends and shrinking out.
    id: 'billow', phase: 'loop', ...at, loop: true, maxParticles: 20, rate: 30, bursts: [],
    lifetime: [0.36, 0.4], speed: [0.3, 0.8], size: [0.52, 0.62], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, velocity: [3.8, 0.1, 0],
    sizeOverLifetime: [[0, 0], [0.45, 0.2], [0.65, 1], [0.85, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'billow_hot', phase: 'loop', ...at, loop: true, maxParticles: 16, rate: 26, bursts: [],
    lifetime: [0.32, 0.36], speed: [0.2, 0.6], size: [0.36, 0.44], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, velocity: [3.8, 0.1, 0],
    sizeOverLifetime: [[0, 0], [0.5, 0.2], [0.68, 1], [0.85, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Outer licks: tapered streaks, head leading, a tight cone; dark outer band of the jet.
    id: 'licks_outer', phase: 'loop', ...at, loop: true, maxParticles: 24, rate: 60, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.24, 0.28], speed: [0.3, 0.9], size: [0.44, 0.5],
    shape: { type: 'sphere', radius: 0.02 }, velocity: [V, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.25, 0.85], [0.85, 1.7], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'licks', phase: 'loop', ...at, loop: true, maxParticles: 20, rate: 60, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.2, 0.23], speed: [0.1, 0.5], size: [0.32, 0.36],
    shape: { type: 'point' }, velocity: [V, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.25, 0.85], [0.85, 1.5], [1, 0]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Core: a short pale jet out of the nozzle, the brightest value.
    id: 'core', phase: 'loop', ...at, loop: true, maxParticles: 14, rate: 56, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.12, 0.14], speed: [0, 0.2], size: [0.22, 0.24],
    shape: { type: 'point' }, velocity: [V, 0, 0],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: a six-ray flash at the nozzle pops past full size for ~3 frames, outlined.
    id: 'flash_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.14, speed: 0, size: 1.05, shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.14, speed: 0, size: 0.8, shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: the jet cuts off; three dark puffs drift up from where the billow was and shrink out.
    id: 'fade', phase: 'outro', ...at, loop: false, maxParticles: 4, rate: 0, bursts: [{ time: 0.02, count: 3 }],
    lifetime: [0.42, 0.5], speed: [0.2, 0.4], size: [0.36, 0.44], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [2.4, 0.8, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'cone/flamethrower',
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
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
