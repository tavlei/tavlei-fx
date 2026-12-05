// zone/surface, toon (fire, ice, dark, holy, nature, poison, water): a coated patch of ground (burning ground, ice
// sheet, blight, a holy floor). Intro: the coat spreads out from the centre past full size; loop: a wide flat disc in
// muted bands (dark rim, a muted coat, a faint six-ray crack pattern, an edge ring) holds still so the boundary reads, lobed
// patches well up and sink back across it, tapered licks sprout from random spots on it (flames, shards, sprouts, wisps by tint) and four-point glints pop;
// outro: the coat shrinks into its centre. Wider and flatter than zone/puddle, with sprouting licks instead of bubbles.
// Defensive tier: muted. All flat alpha layers, so it reads on both backgrounds. Elevated rig view. Numbers are art,
// tuned by eye on the factory renders; none is a target.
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
/** Surface diameter (m). */
const D = 3.5;
/** One particle per loop cycle, living a few frames into the next (same size at both ends: no seam). */
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05 };
const still: [number, number][] = [[0, 1], [1, 1]];

const look = (p: Palette): Record<string, Gradient> => ({
  rim: bandsAt([[0, p[0], 0.9]]),
  coat: bandsAt([[0, p[1], 0.8]]),
  cracks: bandsAt([[0, p[2], 0.5]]),
  patches: bandsAt([[0, p[2], 0.75]]),
  edge: bandsAt([[0, p[2], 0.9]]),
  licks: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
  glints: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  spread_rim: bandsAt([[0, p[0], 0.9]]),
  spread: bandsAt([[0, p[2], 0.9], [0.6, p[1], 0.8]]),
  shrink_rim: bandsAt([[0, p[0], 0.9]]),
  shrink: bandsAt([[0, p[1], 0.8]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });
const flat = (texture: 'disc' | 'ring_hard' | 'flash') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });

// Draw order (one order, emitter order): rim disc, coat, cracks, edge ring, patches, then licks and glints on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  { id: 'rim', phase: 'loop', ...at, ...cycle, size: D + 0.15, sizeOverLifetime: still, render: flat('disc') },
  { id: 'coat', phase: 'loop', ...at, ...cycle, size: D, sizeOverLifetime: still, render: flat('disc') },
  { id: 'cracks', phase: 'loop', ...at, ...cycle, size: D * 0.95, rotation: 10, sizeOverLifetime: still, render: flat('flash') },
  { id: 'edge', phase: 'loop', ...at, ...cycle, size: D, sizeOverLifetime: still, render: flat('ring_hard') },
  {
    // Lobed patches welling up and sinking back at random spots on the coat (scale in, hold, scale out).
    id: 'patches', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 3, bursts: [{ time: 0, count: 2 }],
    maxParticles: 6, lifetime: [1.1, 1.3], speed: 0, size: [0.55, 0.8], rotation: [0, 360], shape: { type: 'circle', radius: 1 },
    sizeOverLifetime: [[0, 0], [0.15, 1.08], [0.25, 1], [0.8, 1], [1, 0]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Licks sprouting from random spots on the surface: tapered streaks that shoot up a little, pop and shrink out.
    id: 'licks', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 14, bursts: [], maxParticles: 10,
    lifetime: [0.4, 0.5], speed: 0, size: [0.2, 0.26], shape: { type: 'circle', radius: 1.35 }, velocity: [0, 1.1, 0],
    sizeOverLifetime: [[0, 0.2], [0.2, 1.15], [0.45, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'glints', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 6, bursts: [], maxParticles: 4,
    lifetime: [0.24, 0.3], speed: 0, size: [0.2, 0.26], rotation: [-20, 20], shape: { type: 'circle', radius: 1.3 },
    sizeOverLifetime: [[0, 0.2], [0.25, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the coat spreads from the centre past full size and settles.
    id: 'spread_rim', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: D + 0.15,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.08], [0.85, 0.98], [1, 1]], render: flat('disc'),
  },
  {
    id: 'spread', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: D,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.08], [0.85, 0.98], [1, 1]], render: flat('disc'),
  },
  {
    // Outro: the coat shrinks into its centre.
    id: 'shrink_rim', phase: 'outro', ...at, ...once(), lifetime: END - LOOP_END, size: D + 0.15,
    sizeOverLifetime: [[0, 1], [0.3, 0.8], [1, 0]], render: flat('disc'),
  },
  {
    id: 'shrink', phase: 'outro', ...at, ...once(), lifetime: END - LOOP_END, size: D,
    sizeOverLifetime: [[0, 1], [0.3, 0.8], [1, 0]], render: flat('disc'),
  },
];

export default defineEffect({
  id: 'zone/surface',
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
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
});
