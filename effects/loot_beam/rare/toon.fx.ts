// loot_beam/rare, toon: a light pillar over a dropped item. Intro: the column shoots up thin and fat, with a ring pop
// at the base. Loop: a banded column made of dense streams of hard discs that rise and taper (dark outline, dark
// sleeve, mid body, a thin light core), stars rising along it and a glint at the base. Outro: it narrows and fades.
// Flat alpha discs only, so it reads on a light background and has no shaded gradient; neutral palette (the rarity
// tint comes from the element). Numbers are art, tuned by eye on the render sheets.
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

const INTRO = 0.3;
const LOOP_END = 2.3;
const END = 2.8;
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'world' as const, speed: 0 };

/** One stream of discs: `w` is the disc width (m), `k` scales the column in the intro and outro. */
function column(phase: 'intro' | 'loop' | 'outro', k: number): Layer[] {
  const stream = (id: string, w: number, rate: number, col: (p: P) => Gradient): Layer => ({
    ...at, id: `${id}_${phase}`, phase, loop: true, maxParticles: 80, lifetime: 0.6, size: w * k, rate, bursts: [{ time: 0, count: 10 }],
    velocity: [0, 3.2, 0], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0.45]],
    col, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  });
  return [
    stream('outline', 0.62, 110, (p) => bandsAt([[0, p[0], 0.9]])),
    stream('sleeve', 0.5, 100, (p) => bandsAt([[0, p[1], 1]])),
    stream('body', 0.34, 90, (p) => bandsAt([[0, p[2], 1]])),
    stream('core', 0.14, 70, (p) => bandsAt([[0, p[3], 1]])),
  ];
}

const layers: Layer[] = [
  ...column('intro', 0.7),
  ...column('loop', 1),
  ...column('outro', 0.5),
  {
    // Rising stars along the column.
    ...at, id: 'rising', phase: 'loop', loop: true, maxParticles: 24, lifetime: [0.7, 1.0], size: [0.14, 0.22], rate: 14, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.6, 0], rotation: [-10, 10],
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.7, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Base glint at the item: a dark star backing and a light star, popping on a steady beat.
    ...at, id: 'base_dark', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.7, size: 0.55, rate: 1.5, bursts: [{ time: 0, count: 1 }], space: 'local',
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.8]],
    col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    ...at, id: 'base', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.7, size: 0.4, rate: 1.5, bursts: [{ time: 0, count: 1 }], space: 'local',
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.8]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Opening ring pop at the base.
    ...at, id: 'pop', phase: 'intro', loop: false, maxParticles: 1, lifetime: 0.28, size: 1.0, rate: 0, bursts: [{ time: 0, count: 1 }], space: 'local',
    sizeOverLifetime: [[0, 0.3], [0.5, 1.2], [1, 1.4]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 0.8]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'loot_beam/rare',
  style: 'toon',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  ...assemble(layers, 'neutral'),
  lights: [
    { id: 'steady', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2], [0.5, 2.4], [1, 2]], range: 3 },
  ],
});
