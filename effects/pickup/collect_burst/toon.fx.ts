// pickup/collect_burst, toon: marks something to collect and confirms the pick-up. Loop (idle): a pulsing ring (dark
// outline, light band) with small glints that pop in and out on its rim, not in its middle (a star in a ring reads as a
// badge), and motes drifting up. Proc (collect): sparks gather in, then a near-white star flash on a blue ink star, a
// double ring that snaps out and fades over three frames, and stars that fly out and shrink away. Moving stars carry
// their own mid band instead of a dark copy (a separate dark particle drifts apart from its light one). Neutral is a
// cool slate blue with a warm-white core, not a grey ramp. Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
// taxonomy/element.yaml ramps, dark to light.
const ALL: Record<string, P> = {
  neutral: ['#1a2436', '#30527e', '#5f93d6', '#c2dcf6', '#fffbf0'],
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
    // Pulse ring: dark outline under a light band; steps up and down in size.
    ...at, id: 'pulse_dark', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.8, size: 0.8, rate: 1.25, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.06], [1, 0.9]],
    col: (p) => bandsAt([[0, p[1], 1]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    ...at, id: 'pulse', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.8, size: 0.73, rate: 1.25, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.06], [1, 0.9]],
    col: (p) => bandsAt([[0, p[3], 1]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Motes drifting up from the ring.
    ...at, id: 'motes', phase: 'loop', loop: true, maxParticles: 12, lifetime: [0.9, 1.2], size: [0.07, 0.09], rate: 5, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'circle', radius: 0.32 }, space: 'world', velocity: [0, 0.35, 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.75, 1], [1, 0.4]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.85, p[2], 0.5]]), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Glints on the ring's rim: a small star pops in big and shrinks out.
    ...at, id: 'glint', phase: 'loop', loop: true, maxParticles: 6, lifetime: 0.42, size: [0.2, 0.28], rate: 3, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'circle', radius: 0.36 }, space: 'local',
    sizeOverLifetime: [[0, 0], [0.18, 1.25], [0.4, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Gather: sparks fly in from a wide circle to the item and vanish into the pop.
    ...at, id: 'gather', phase: 'proc', loop: false, maxParticles: 8, lifetime: 0.16, speed: -6.6, size: 0.24, rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'circle', radius: 1.1 }, space: 'local', rotation: [-15, 15],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    col: (p) => bandsAt([[0, p[2], 1], [0.5, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Pop at 0.15 s, as the gather sparks arrive: a blue ink star under a near-white star, a thick snapping double ring.
    ...at, id: 'flash_dark', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.22, size: 1.16, rate: 0, bursts: [{ time: 0.15, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.4]],
    col: (p) => bandsAt([[0, p[1], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    ...at, id: 'ring_dark', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.36, size: 1.5, rate: 0, bursts: [{ time: 0.16, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.35, 1.05], [1, 1.2]],
    col: (p) => bandsAt([[0, p[1], 1], [0.5, p[1], 0.7], [0.75, p[1], 0.35]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    ...at, id: 'ring', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.36, size: 1.42, rate: 0, bursts: [{ time: 0.16, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.35, 1.05], [1, 1.2]],
    col: (p) => bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.5, p[2], 0.8], [0.75, p[2], 0.4]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    ...at, id: 'flash', phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.22, size: 0.98, rate: 0, bursts: [{ time: 0.15, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.4]],
    col: (p) => bandsAt([[0, p[4], 1], [0.55, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Burst stars fly out and shrink away; each steps from white to the light band to the mid band.
    ...at, id: 'stars', phase: 'proc', loop: false, maxParticles: 8, lifetime: [0.42, 0.52], speed: [2.2, 3.0], size: [0.3, 0.38], rate: 0, bursts: [{ time: 0.17, count: 7 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', rotation: [-15, 15], velocity: [0, 0.5, 0],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.5, 1], [1, 0.2]],
    col: (p) => bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.8, p[2], 0.5]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Sparkling tail: small stars drift up slowly; they shrink to a third and fade, no sub-pixel specks.
    ...at, id: 'tail', phase: 'proc', loop: false, maxParticles: 10, lifetime: [0.4, 0.55], speed: [0.2, 0.8], size: [0.16, 0.22], rate: 0, bursts: [{ time: 0.22, count: 8 }],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, 0.9, 0], rotation: [-10, 10],
    sizeOverLifetime: [[0, 0.2], [0.2, 1], [0.7, 0.75], [1, 0.35]],
    col: (p) => bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.6, p[2], 1], [0.82, p[2], 0.45]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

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
