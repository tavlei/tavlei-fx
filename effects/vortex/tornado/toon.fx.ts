// vortex/tornado, toon: a standing tornado that holds its place. Intro: the funnel spins up with a scale pop. Loop: a
// funnel of nested cones (dark outline, saturated body, dark swirl streaks and thin light streaks from hard noise
// thresholds scrolling around it), debris and stars flung up and out, flat dust puffs at the tip. Outro: the funnel
// narrows and drops its debris. Alpha blended, readable on a light background. Palette only changes per element.
// Numbers are art, tuned by eye on the render sheets.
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

const PALETTES = pick('wind', 'fire', 'lightning', 'ice');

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

const H = 1.8; // funnel height (m): the mesh grows up from the point (y = 1), so the top stays inside the frame
const INTRO = 0.3;
const LOOP_END = 2.3;
const END = 2.8;

const cone = (k: number, h = H) => ({ procedural: 'cone' as const, radiusBottom: 0.07 * k, radiusTop: 0.8 * k * (h / H), height: h, segments: 28 });
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, speed: 0 };

function funnel(phase: 'intro' | 'loop' | 'outro', life: number, s: [number, number][]): Layer[] {
  const loop = phase === 'loop';
  const base = { ...at, phase, loop, maxParticles: 4, lifetime: life, size: 1, rate: loop ? 2 : 0, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: s };
  // Stacked tiers: shorter, fatter cones nest over the tall one, so the funnel reads as hard horizontal bands; scrolling
  // diagonal swirl streaks (dark and light) run over the whole body.
  const m = (id: string, k: number, h: number, material: string, col: (p: P) => Gradient, alpha = 1): Layer => ({
    ...base, id: `${id}_${phase}`, col, render: { mode: 'mesh', mesh: cone(k, h), texture: 'noise', blend: 'alpha', intensity: alpha, material, cull: 'none' },
  });
  return [
    m('outline', 1.12, H, 'solid', (p) => bandsAt([[0, p[0], 0.85]])),
    m('body', 1.0, H, 'solid', (p) => bandsAt([[0, p[2], 1]])),
    m('tier1', 1.03, H * 0.72, 'solid', (p) => bandsAt([[0, p[3], 1]])),
    m('tier2', 1.06, H * 0.46, 'solid', (p) => bandsAt([[0, p[1], 1]])),
    m('tier3', 1.09, H * 0.22, 'solid', (p) => bandsAt([[0, p[3], 1]])),
    m('light', 1.12, H, 'streaks_hi', (p) => bandsAt([[0, p[3], 1]])),
  ];
}

const layers: Layer[] = [
  ...funnel('intro', 0.34, [[0, 0.1], [0.5, 1.04], [1, 1]]),
  ...funnel('loop', 1, [[0, 1], [1, 1]]),
  ...funnel('outro', 0.5, [[0, 1], [1, 0.05]]),
  {
    // Debris: streaks flung up and out, bright then saturated.
    ...at, id: 'debris', phase: 'loop', loop: true, maxParticles: 24, lifetime: [0.6, 0.9], size: [0.2, 0.3], rate: 16, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [1.1, 1.9, 0],
    noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.8, octaves: 1 },
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.1]],
    col: (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Stars (leaves, sparks) caught in the spin.
    ...at, id: 'stars', phase: 'loop', loop: true, maxParticles: 10, lifetime: [0.5, 0.7], size: [0.16, 0.26], rate: 6, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0.8, 1.6, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.7, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Dust puffs at the tip.
    ...at, id: 'dust', phase: 'loop', loop: true, maxParticles: 8, lifetime: [0.6, 0.8], size: [0.3, 0.45], rate: 6, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0.5, 0.3, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.5]],
    col: (p) => bandsAt([[0, p[2], 0.85], [0.5, p[1], 0.6], [0.8, p[0], 0.35]]), render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Ground contact: flat dust rings drop from the tip to the floor and spread there.
    ...at, id: 'ground_ring', phase: 'loop', loop: true, maxParticles: 6, lifetime: [0.5, 0.6], size: [0.6, 0.8], rate: 5, bursts: [{ time: 0, count: 1 }],
    space: 'world', velocity: [0, -3, 0], collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1.2], [1, 1.6]],
    col: (p) => bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.7], [0.8, p[1], 0.4]]), render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Dust column from tip to floor.
    ...at, id: 'dust_low', phase: 'loop', loop: true, maxParticles: 12, lifetime: [0.4, 0.6], size: [0.25, 0.4], rate: 14, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0.4, -1.6, 0], rotation: [0, 360],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 0.8]],
    col: (p) => bandsAt([[0, p[2], 0.9], [0.5, p[1], 0.7]]), render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Spin-up ring at the tip.
    ...at, id: 'pop', phase: 'intro', loop: false, maxParticles: 1, lifetime: 0.28, size: 1.1, rate: 0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.5, 1.3], [1, 1.5]],
    col: (p) => bandsAt([[0, p[2], 1], [0.5, p[1], 0.9]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'vortex/tornado',
  style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  materials: {
    // Hard-edged noise streaks scrolling around the funnel (threshold, no soft edge); the scroll covers a whole number
    // of noise cells per loop period (2 s) so the loop seams.
    solid: { nodes: [] },
    streaks_lo: {
      nodes: [
        { node: 'noise', scale: 5, scroll: [0.5, 0], octaves: 1, seed: 4 },
        { node: 'dissolve', from: 0.7, to: 0.7, edge: 0, edgeColor: '#ffffff' },
      ],
    },
    streaks_hi: {
      nodes: [
        { node: 'noise', scale: 4, scroll: [1, 0], octaves: 1, seed: 9 },
        { node: 'dissolve', from: 0.86, to: 0.86, edge: 0, edgeColor: '#ffffff' },
      ],
    },
  },
  ...assemble(layers, 'wind'),
  lights: [{ id: 'steady', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2], [0.5, 2.5], [1, 2]], range: 3 }],
});
