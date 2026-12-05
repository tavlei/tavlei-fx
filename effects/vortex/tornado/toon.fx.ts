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

const INTRO = 0.3;
const LOOP_END = 2.3;
const END = 2.8;

const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, speed: 0 };

/**
 * The funnel is wind, not a solid: many hard crescent and streak particles leave the tip in a narrow upward cone and fan
 * out as they rise (radius grows with height), tumbling in noise; three flat bands (dark behind, mid, light on top).
 */
function funnel(phase: 'intro' | 'loop' | 'outro'): Layer[] {
  const loop = phase === 'loop';
  const mk = (id: string, tex: 'crescent' | 'streak', size: [number, number], rate: number, ci: number[], over: Partial<Layer> = {}): Layer => ({
    ...at, id: `${id}_${phase}`, phase, loop, maxParticles: 90, lifetime: [0.6, 0.72], speed: [1.1, 1.5], velocity: [0, 1.5, 0], size, rate: phase === 'outro' ? 0 : rate,
    bursts: [], shape: { type: 'cone', angle: 40, radius: 0.1 }, space: 'world', rotation: [0, 360],
    noise: { strength: 0.25, frequency: 1.1, scrollSpeed: 1.2, octaves: 1 },
    sizeOverLifetime: phase === 'outro' ? [[0, 1], [0.5, 0.6], [1, 0]] : [[0, 0.4], [0.3, 1], [0.8, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[ci[0]!]!, 1], [0.5, p[ci[1]!]!, 1], [0.8, p[ci[2]!]!, 1]]),
    render: tex === 'streak'
      ? { mode: 'stretched', stretch: 0.14, texture: 'streak', blend: 'alpha', intensity: 1 }
      : { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    ...over,
  });
  return [
    mk('wind_dark', 'crescent', [0.34, 0.46], 26, [1, 1, 0]),
    mk('wind', 'crescent', [0.28, 0.42], 30, [2, 2, 1]),
    mk('wind_hi', 'crescent', [0.16, 0.26], 20, [4, 3, 2]),
  ];
}

const layers: Layer[] = [
  ...funnel('intro'),
  ...funnel('loop'),
  ...funnel('outro'),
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
  ...assemble(layers, 'wind'),
  lights: [{ id: 'steady', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2], [0.5, 2.5], [1, 2]], range: 3 }],
});
