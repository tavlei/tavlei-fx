// cone/spray, toon (fire, ice, poison, water, wind): a wide spray of droplets. Intro: a lobed puff pops at the nozzle;
// loop: a fan of hard droplets (teardrops: dark big drops behind, saturated drops, pale small drops in front) shot in a wide wedge,
// each arcing down under gravity and shrinking out at the reach, over a short pale mist plume at the nozzle and a few
// flat mist puffs where the fan opens; outro: the spray stops and a few dark puffs drift. A wide fan of separate drops
// where cone/breath is rolling billows and cone/flamethrower a narrow jet. All alpha, hard masks. Forward is local +X
// (aimed at `to`). Numbers are art, tuned by eye on the factory renders; none is a target.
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
  mist: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  drops_back: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
  drops: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  drops_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  plume_back: bandsAt([[0, p[1], 1]]),
  plume: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  pop_back: bandsAt([[0, p[1], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  fade: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

/** Spray: forward and slightly up, wide random spread, gravity bends every drop down by the reach. */
const SPRAY = { velocity: [2.6, 1, 0] as [number, number, number], gravity: 5 };

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Flat mist puffs where the fan opens: hidden at the nozzle, then a quick lobed puff that shrinks out.
    id: 'mist', phase: 'loop', ...at, loop: true, maxParticles: 14, rate: 16, bursts: [],
    lifetime: [0.4, 0.46], speed: [0.3, 0.9], size: [0.44, 0.54], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [2.5, 0.25, 0],
    sizeOverLifetime: [[0, 0], [0.3, 0.2], [0.5, 0.9], [0.75, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Big dark drops: the outer band of the fan.
    id: 'drops_back', phase: 'loop', ...at, loop: true, maxParticles: 40, rate: 42, bursts: [{ time: 0, count: 5 }],
    lifetime: [0.54, 0.6], speed: [0.6, 1.5], size: [0.17, 0.21], ...SPRAY,
    shape: { type: 'sphere', radius: 0.04 },
    sizeOverLifetime: [[0, 0.4], [0.15, 1], [0.8, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Saturated drops: the body of the fan.
    id: 'drops', phase: 'loop', ...at, loop: true, maxParticles: 40, rate: 46, bursts: [{ time: 0, count: 6 }],
    lifetime: [0.5, 0.56], speed: [0.5, 1.4], size: [0.13, 0.16], ...SPRAY,
    shape: { type: 'sphere', radius: 0.04 },
    sizeOverLifetime: [[0, 0.4], [0.15, 1], [0.8, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Pale small drops near the axis, drawn on top.
    id: 'drops_hot', phase: 'loop', ...at, loop: true, maxParticles: 20, rate: 28, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.4, 0.46], speed: [0.2, 0.8], size: [0.1, 0.12], ...SPRAY,
    shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.5], [0.15, 1], [0.8, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Nozzle plume: a short pale cone of mist, outlined, the brightest value; it holds the start of the fan.
    id: 'plume_back', phase: 'loop', ...at, loop: true, maxParticles: 12, rate: 30, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.16, 0.18], speed: [0.1, 0.3], size: [0.34, 0.38], rotation: [0, 360],
    shape: { type: 'point' }, velocity: [2.4, 0.2, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'plume', phase: 'loop', ...at, loop: true, maxParticles: 12, rate: 30, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.14, 0.16], speed: [0.1, 0.3], size: [0.24, 0.27], rotation: [0, 360],
    shape: { type: 'point' }, velocity: [2.4, 0.2, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: one lobed puff pops at the nozzle (scale pop), outlined.
    id: 'pop_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.22, speed: 0, size: 0.8, rotation: 15, shape: { type: 'point' }, velocity: [1.2, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.22, speed: 0, size: 0.6, rotation: 15, shape: { type: 'point' }, velocity: [1.2, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: the spray stops; three dark puffs drift off and shrink out.
    id: 'fade', phase: 'outro', ...at, loop: false, maxParticles: 4, rate: 0, bursts: [{ time: 0.02, count: 3 }],
    lifetime: [0.4, 0.48], speed: [0.2, 0.4], size: [0.34, 0.42], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [1.5, 0.4, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'cone/spray',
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
