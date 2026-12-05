// ground_slam/slam, toon: a heavy blow into the ground at the caster, seen from above (rigView elevated). Anticipation:
// a dark telegraph ring and dust motes pulled up. Impact: a star flash, a fat dust ring that snaps out, jagged cracks
// (dark backing with a bright seam on top) that pop wide and settle, rock chunks and shards thrown up under gravity,
// flat dust puffs. Linger: the cracks keep their glow for a beat, then dim; the weight comes from the pause and shake.
// Alpha hard masks with a dark backing, readable on a light background. Numbers are art, tuned by eye on the render
// sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
// taxonomy/element.yaml ramps, dark to light.
const ALL: Record<string, P> = {
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  void: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  blood: ['#1e0408', '#6e0a14', '#b8142a', '#f0506a', '#ffd0d6'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};
const pick = (...k: string[]): Record<string, P> => Object.fromEntries(k.map((x) => [x, ALL[x]!]));

const PALETTES = pick('earth', 'fire', 'lightning', 'ice');

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Each layer carries its colour as a function of the element palette; the default element is the base colour. */
function assemble(layers: Layer[], def: string) {
  const grads = (p: P) => Object.fromEntries(layers.map((l) => [l.id, l.col(p)]));
  return {
    defaultElement: def,
    elements: Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: grads(p) }])),
    emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(PALETTES[def]!) })) as Emitter[],
  };
}

const flat = { anchor: 'source' as const, loop: false, rate: 0, shape: { type: 'point' as const }, space: 'local' as const, speed: 0 };
const hz = (texture: 'ring_hard' | 'disc' | 'star' | 'puff' | 'flash'): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1 });
const bb = (texture: 'disc' | 'star' | 'puff' | 'streak' | 'crescent'): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1 });

const layers: Layer[] = [
  {
    ...flat, id: 'telegraph', phase: 'anticipation', maxParticles: 1, lifetime: 0.3, size: 3.2, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.6, 1], [1, 0.95]], col: (p) => bandsAt([[0, p[1], 0.9], [0.7, p[2], 1]]), render: hz('ring_hard'),
  },
  {
    // Cracks: two crossing sets of six-ray flashes, dark backing first, bright seam on top.
    ...flat, id: 'crack_dark', phase: 'impact', maxParticles: 2, lifetime: 1.2, size: 3.0, bursts: [{ time: 0, count: 1 }],
    rotation: [15, 15], sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.25, 1], [1, 1]],
    col: (p) => bandsAt([[0, p[0], 1], [0.7, p[0], 0.9], [0.9, p[0], 0.5]]), render: hz('flash'),
  },
  {
    ...flat, id: 'crack_dark2', phase: 'impact', maxParticles: 2, lifetime: 1.2, size: 2.4, bursts: [{ time: 0, count: 1 }],
    rotation: [45, 45], sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.25, 1], [1, 1]],
    col: (p) => bandsAt([[0, p[0], 1], [0.7, p[0], 0.9], [0.9, p[0], 0.5]]), render: hz('flash'),
  },
  {
    ...flat, id: 'crack_glow', phase: 'impact', maxParticles: 2, lifetime: 1.0, size: 2.6, bursts: [{ time: 0, count: 1 }],
    rotation: [15, 15], sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.25, 1], [1, 0.95]],
    col: (p) => bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 0.8]]), render: hz('flash'),
  },
  {
    // Dust ring: thick, snaps out and thins.
    ...flat, id: 'dust_dark', phase: 'impact', maxParticles: 1, lifetime: 0.5, size: 3.5, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.35, 1], [1, 1.05]], col: (p) => bandsAt([[0, p[0], 1], [0.6, p[0], 0.6], [0.85, p[0], 0.25]]), render: hz('ring_hard'),
  },
  {
    ...flat, id: 'dust_ring', phase: 'impact', maxParticles: 1, lifetime: 0.5, size: 3.2, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.35, 1], [1, 1.05]], col: (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[2], 0.4]]), render: hz('ring_hard'),
  },
  {
    // Dust puffs: flat lobed puffs rolling out.
    ...flat, id: 'dust', phase: 'impact', maxParticles: 14, lifetime: [0.55, 0.7], speed: [1.2, 2.0], size: [0.6, 0.9], velocity: [0, 0.7, 0], bursts: [{ time: 0.04, count: 10 }],
    shape: { type: 'circle', radius: 0.3 }, rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.25]],
    col: (p) => bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.75], [0.8, p[2], 0.35]]), render: hz('puff'),
  },
  {
    // Rock chunks thrown up and falling back (chunky billboard discs, light to mid).
    ...flat, id: 'chunks', phase: 'impact', maxParticles: 16, lifetime: [0.4, 0.55], speed: [2, 3.4], size: [0.2, 0.32], bursts: [{ time: 0.02, count: 12 }],
    shape: { type: 'cone', angle: 55, radius: 0.2 }, space: 'world', gravity: 9, velocity: [0, 3.2, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 1]]), render: bb('disc'),
  },
  {
    // Shards: bright streaks shot upward.
    ...flat, id: 'shards', phase: 'impact', maxParticles: 12, lifetime: [0.3, 0.45], speed: 0, size: [0.2, 0.3], bursts: [{ time: 0.02, count: 8 }],
    shape: { type: 'circle', radius: 1.0 }, space: 'world', velocity: [0, 3.4, 0],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.1]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    ...flat, id: 'flash_dark', phase: 'impact', maxParticles: 1, lifetime: 0.14, size: 2.2, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.7]], col: (p) => bandsAt([[0, p[0], 1]]), render: hz('star'),
  },
  {
    ...flat, id: 'flash', phase: 'impact', maxParticles: 1, lifetime: 0.12, size: 1.7, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.7]], col: (p) => bandsAt([[0, p[4], 1], [0.6, p[3], 1]]), render: hz('star'),
  },
];

export default defineEffect({
  id: 'ground_slam/slam',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['caster', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'impact', start: 0.3, end: 1.3 },
    { name: 'linger', start: 1.3, end: 1.6 },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  ...assemble(layers, 'earth'),
  lights: [{ id: 'hit', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 5], [0.25, 2.5], [1, 0]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.18, frequency: 22, seconds: 0.35 }], hitstop: { seconds: 0.08 } },
});
