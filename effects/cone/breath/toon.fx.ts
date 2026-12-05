// cone/breath, toon (fire, ice, poison, water, wind): a channelled breath. Intro: a lobed puff pops at the mouth; loop:
// a wedge of lobed billows rolls forward, three flat bands from a dark outer billow to a pale core at the mouth, growing as
// they travel and shrinking out at the reach so the wedge ends on a clean edge; stars ride the stream and dark puffs roll
// off the far end; outro: the stream stops and a few dark puffs drift off. Everything is alpha with hard masks, so it holds
// on the light background. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the factory renders;
// none is a target.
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
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };

const look = (p: Palette): Record<string, Gradient> => ({
  smoke: bandsAt([[0, p[1], 1], [0.75, p[0], 1]]),
  outer: bandsAt([[0, p[2], 1], [0.3, p[1], 1]]),
  mid: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]),
  inner: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  stars: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
  pop_back: bandsAt([[0, p[1], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  fade: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

// Draw order (one order, emitter order): smoke at the back, then the stream from the outer band in, stars on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Dark puffs born inside the stream, hidden until the far half, then rolling off the end and shrinking out.
    id: 'smoke', phase: 'loop', ...at, loop: true, maxParticles: 24, rate: 14, bursts: [],
    lifetime: [0.62, 0.7], speed: [0.3, 0.7], size: [0.5, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [2.1, 0.3, 0],
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.62, 0.9], [0.85, 1.05], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Outer band: the wedge itself. Lobed billows that grow as they roll forward, then shrink out at the reach.
    id: 'outer', phase: 'loop', ...at, loop: true, maxParticles: 40, rate: 48, bursts: [{ time: 0, count: 6 }],
    lifetime: [0.5, 0.55], speed: [0.6, 1.3], size: [0.56, 0.66], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [2.6, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.12, 0.75], [0.72, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Middle band: shorter, smaller billows inside the outer ones.
    id: 'mid', phase: 'loop', ...at, loop: true, maxParticles: 32, rate: 48, bursts: [{ time: 0, count: 5 }],
    lifetime: [0.38, 0.42], speed: [0.4, 1], size: [0.42, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [2.6, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.12, 0.8], [0.7, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: a short pale plume at the mouth, the brightest value of the stream.
    id: 'inner', phase: 'loop', ...at, loop: true, maxParticles: 20, rate: 44, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.22, 0.25], speed: [0.1, 0.4], size: [0.3, 0.34], rotation: [0, 360],
    shape: { type: 'point' }, velocity: [2.6, 0, 0],
    sizeOverLifetime: [[0, 0.4], [0.15, 0.9], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Stars carried in the stream (embers, snowflakes, bubbles, droplets, leaves by tint): pop in, ride, shrink out.
    id: 'stars', phase: 'loop', ...at, loop: true, maxParticles: 12, rate: 9, bursts: [],
    lifetime: [0.48, 0.56], speed: [0.6, 1.3], size: [0.13, 0.17], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [2.6, 0.15, 0],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.25], [0.35, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: one lobed puff at the mouth overshoots and settles into the stream (scale pop), with a dark backing.
    id: 'pop_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.26, speed: 0, size: 0.95, rotation: 20, shape: { type: 'point' }, velocity: [1.4, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.26, speed: 0, size: 0.72, rotation: 20, shape: { type: 'point' }, velocity: [1.4, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: the stream stops; three dark puffs drift off forward and up and shrink out last.
    id: 'fade', phase: 'outro', ...at, loop: false, maxParticles: 4, rate: 0, bursts: [{ time: 0.02, count: 3 }],
    lifetime: [0.42, 0.5], speed: [0.2, 0.5], size: [0.42, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [1.6, 0.6, 0],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'cone/breath',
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
