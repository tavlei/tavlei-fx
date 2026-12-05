// zone/trap, toon (fire, ice, dark, holy, nature, poison, water): a set trap on the ground. Intro: the trap's ring
// snaps open past full size; loop: a toothed pit (twelve spikes poke out around a dark disc with a hard edge ring)
// holds still so the boundary reads for its whole life, a six-ray glyph sits in the middle, the glyph and teeth tense
// twice per cycle as a ring tightens from the edge into the centre, and small stars pop on the glyph; outro: the jaws
// snap shut into the centre. Defensive tier: muted. All flat alpha layers with dark backing, so it reads on both backgrounds.
// Elevated rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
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
const PERIOD = 1.6;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 0.4;
/** Trap diameter (m). */
const D = 3;
/** One particle per loop cycle, living a few frames into the next (same size at both ends: no seam). */
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05 };
const still: [number, number][] = [[0, 1], [1, 1]];
/** Teeth and glyph tense twice per cycle (a quick inward twitch), ends equal. */
const TENSE: [number, number][] = [[0, 1], [0.05, 0.93], [0.12, 1.02], [0.2, 1], [0.5, 1], [0.55, 0.93], [0.62, 1.02], [0.7, 1], [1, 1]];
/** Six six-ray spike layers, turned 30 degrees apart: twelve long teeth whose tips poke out past the edge ring. */
const TEETH = 6;

const look = (p: Palette): Record<string, Gradient> => ({
  ...Object.fromEntries(Array.from({ length: TEETH }, (_, i) => [`tooth_${i}`, bandsAt([[0, p[1], 1]])])),
  area: bandsAt([[0, p[0], 0.88]]),
  edge_back: bandsAt([[0, p[0], 0.9]]),
  edge: bandsAt([[0, p[2], 0.95]]),
  glyph_back: bandsAt([[0, p[0], 0.9]]),
  glyph: bandsAt([[0, p[3], 1]]),
  squeeze: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.6]]),
  stars: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  snap_open: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  shut: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });
const flat = (texture: 'disc' | 'ring_hard' | 'flash') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });

/** Spike layer `i` of TEETH: a six-ray sprite larger than the pit, under it, so only the ray tips show past the edge. */
const tooth = (i: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id: `tooth_${i}`, phase: 'loop', ...at, ...cycle, size: D * 1.22, rotation: 30 * i, sizeOverLifetime: TENSE,
  render: flat('flash'),
});

// Draw order (one order, emitter order): teeth, the dark pit over them, edge ring, glyph, the tightening ring, stars.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  ...Array.from({ length: TEETH }, (_, i) => tooth(i)),
  { id: 'area', phase: 'loop', ...at, ...cycle, size: D, sizeOverLifetime: still, render: flat('disc') },
  { id: 'edge_back', phase: 'loop', ...at, ...cycle, size: D + 0.14, sizeOverLifetime: still, render: flat('ring_hard') },
  { id: 'edge', phase: 'loop', ...at, ...cycle, size: D, sizeOverLifetime: still, render: flat('ring_hard') },
  { id: 'glyph_back', phase: 'loop', ...at, ...cycle, size: 1.5, rotation: 30, sizeOverLifetime: TENSE, render: flat('flash') },
  { id: 'glyph', phase: 'loop', ...at, ...cycle, size: 1.3, rotation: 30, sizeOverLifetime: TENSE, render: flat('flash') },
  {
    // A ring tightening from the edge into the glyph twice per cycle: the trap is live.
    id: 'squeeze', phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: 0, count: 1 }, { time: PERIOD / 2, count: 1 }],
    maxParticles: 2, speed: 0, lifetime: 0.5, size: D,
    sizeOverLifetime: [[0, 0.95], [0.7, 0.45], [1, 0.3]],
    render: flat('ring_hard'),
  },
  {
    id: 'stars', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 5, bursts: [], maxParticles: 4,
    lifetime: [0.26, 0.32], speed: 0, size: [0.2, 0.26], rotation: [-20, 20], shape: { type: 'circle', radius: 0.45 },
    sizeOverLifetime: [[0, 0.2], [0.25, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the teeth ring snaps open past full size.
    id: 'snap_open', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: D,
    sizeOverLifetime: [[0, 0.15], [0.55, 1.1], [0.8, 0.97], [1, 1]], render: flat('ring_hard'),
  },
  {
    // Outro: the jaws snap shut: a ring collapses into the centre, quickly.
    id: 'shut', phase: 'outro', ...at, ...once(), lifetime: 0.22, size: D,
    sizeOverLifetime: [[0, 1], [0.7, 0.25], [1, 0]], render: flat('ring_hard'),
  },
];

export default defineEffect({
  id: 'zone/trap',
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
