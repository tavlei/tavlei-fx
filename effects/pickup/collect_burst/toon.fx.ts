// pickup/collect_burst, toon: marks something to collect and confirms the pick-up. Loop (idle glint): a dark-backed
// ring that pulses softly, stars that pop in and out around the item, motes that drift up. Proc (collect): a star flash
// with a dark backing, a thin double ring that snaps out, and stars that fly out and shrink away. Clean sparks and rings
// only (neutral): the light grey bands sit on a dark band so they read on a light background. Numbers are art, tuned by
// eye on the render sheets.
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

const PALETTES = pick('neutral');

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

const LOOP_END = 1.6;
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, speed: 0 };

const layers: Layer[] = [
  {
    // Pulse ring: thin, dark body with a light inner edge; steps up and down in size.
    ...at, id: 'pulse_dark', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.8, size: 0.78, rate: 1.25, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.06], [1, 0.9]],
    col: (p) => bandsAt([[0, p[1], 0.9]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    ...at, id: 'pulse', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.8, size: 0.68, rate: 1.25, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.06], [1, 0.9]],
    col: (p) => bandsAt([[0, p[2], 1]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Motes: tiny dots drifting up.
    ...at, id: 'motes', phase: 'loop', loop: true, maxParticles: 12, lifetime: [0.9, 1.2], size: [0.06, 0.08], rate: 6, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 0.35, 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.8, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[2], 1], [0.6, p[1], 0.9]]), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Glints: dark star backing + light star, popped in big.
    ...at, id: 'glint_dark', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.46, size: 0.56, rate: 1.5, bursts: [{ time: 0.15, count: 1 }],
    rotation: [0, 0],
    sizeOverLifetime: [[0, 0], [0.18, 1.25], [0.35, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[1], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Gather: dark-backed sparks fly in from a wide circle to the item, then vanish into the pop.
    ...at, id: 'gather_dark', phase: 'proc', loop: false, maxParticles: 8, lifetime: 0.17, speed: -6.2, size: 0.34, rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'circle', radius: 1.1 }, space: 'local', rotation: [-15, 15],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    ...at, id: 'gather', phase: 'proc', loop: false, maxParticles: 8, lifetime: 0.17, speed: -6.2, size: 0.22, rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'circle', radius: 1.1 }, space: 'local', rotation: [-15, 15],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.6, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Pop at 0.2 s: dark star backing, a near-white star, a thick snapping ring (dark outline, light band).
    ...at, id: 'flash_dark', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.2, size: 1.5, rate: 0, bursts: [{ time: 0.2, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.5]],
    col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    ...at, id: 'ring_dark', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.34, size: 1.5, rate: 0, bursts: [{ time: 0.2, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.35, 1.05], [1, 1.2]],
    col: (p) => bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    ...at, id: 'ring', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.34, size: 1.34, rate: 0, bursts: [{ time: 0.2, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.35, 1.05], [1, 1.2]],
    col: (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    ...at, id: 'flash', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.2, size: 0.95, rate: 0, bursts: [{ time: 0.2, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.5]],
    col: (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Burst sparks: dark-backed stars fly out and shrink to nothing (a steady shrink, no blinking).
    ...at, id: 'stars_dark', phase: 'proc', loop: false, maxParticles: 8, lifetime: [0.45, 0.55], speed: [2.2, 3.0], size: [0.46, 0.56], rate: 0, bursts: [{ time: 0.2, count: 7 }],
    shape: { type: 'circle', radius: 0.2 }, space: 'world', rotation: [-15, 15], velocity: [0, 0.5, 0],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.5, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    ...at, id: 'stars', phase: 'proc', loop: false, maxParticles: 8, lifetime: [0.45, 0.55], speed: [2.2, 3.0], size: [0.3, 0.38], rate: 0, bursts: [{ time: 0.2, count: 7 }],
    shape: { type: 'circle', radius: 0.2 }, space: 'world', rotation: [-15, 15], velocity: [0, 0.5, 0],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.5, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Sparkling tail: small light stars drift up slowly and shrink away after the pop.
    ...at, id: 'tail', phase: 'proc', loop: false, maxParticles: 12, lifetime: [0.45, 0.7], speed: [0.2, 0.9], size: [0.15, 0.22], rate: 0, bursts: [{ time: 0.26, count: 10 }],
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0, 0.9, 0], rotation: [-10, 10],
    sizeOverLifetime: [[0, 0.2], [0.2, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
].map((l) => ({ ...l, loop: l.loop })) as Layer[];
// Light star of the glint sits on the dark backing; defined after so it draws on top.
layers.splice(4, 0, {
  ...at, id: 'glint', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.46, size: 0.4, rate: 1.5, bursts: [{ time: 0.15, count: 1 }],
  rotation: [0, 0],
  sizeOverLifetime: [[0, 0], [0.18, 1.25], [0.35, 1], [1, 0]],
  col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
});

export default defineEffect({
  id: 'pickup/collect_burst',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point', 'unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.9 },
  ],
  motion: { kind: 'none' },
  ...assemble(layers, 'neutral'),
});
