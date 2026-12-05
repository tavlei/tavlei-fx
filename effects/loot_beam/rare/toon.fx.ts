// loot_beam/rare, toon: a light pillar over a dropped item. Intro: the column shoots up with a ring pop on the ground.
// Loop: one hard-edged mesh column per band (dark outline, mid body, light core with slow rising streaks), planted on
// a flat ground disc and ring, stars rising inside and a glint at the base. Outro: the whole column shrinks to the
// ground as one shape. Neutral palette: value structure carries the rarity (near-white core, mid body, dark
// outline). Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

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
const H = 1.9;
const colMesh = (r: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: r * 0.8, height: H, segments: 24 });

const flat = (c: string): Gradient => [{ t: 0, color: c, a: 1 }, { t: 1, color: c, a: 1 }];
const bandsEq = (stops: string[]): Gradient => {
  const n = stops.length;
  return stops.flatMap((c, i) => [{ t: i / n, color: c, a: 1 }, { t: (i + 1) / n, color: c, a: 1 }]);
};
const materials = (p: P): Record<string, MaterialStack> => ({
  // Flat bands: slow-varying noise through a hard ramp; the streaks inside the column rise.
  outline: { nodes: [{ node: 'noise', scale: 0.4, scroll: [0, 0], octaves: 1, seed: 3 }, { node: 'ramp', input: 'mask', gradient: flat(p[0]) }] },
  core: { nodes: [{ node: 'noise', scale: 0.7, scroll: [0, 0.5], octaves: 1, seed: 9 }, { node: 'ramp', input: 'mask', gradient: bandsEq([p[2], p[3], p[4], p[3]]) }] },
});

/** One column of three nested hard cylinders; `phase` picks the scale curve (pop up, hold, shrink to the ground). */
function column(phase: 'intro' | 'loop' | 'outro'): Layer[] {
  const life = phase === 'intro' ? INTRO : phase === 'loop' ? LOOP_END - INTRO : END - LOOP_END;
  const curve: [number, number][] =
    phase === 'intro' ? [[0, 0.05], [0.55, 1.12], [1, 1]] : phase === 'loop' ? [[0, 1], [0.5, 1.03], [1, 1]] : [[0, 1], [1, 0]];
  const mk = (id: string, r: number, mat: string, blend: 'alpha'): Layer => ({
    ...at, id: `${id}_${phase}`, phase, loop: phase === 'loop', maxParticles: 1, lifetime: life, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: curve, col: () => flat('#ffffff'),
    render: { mode: 'mesh', mesh: colMesh(r), texture: 'noise', blend, intensity: 1, material: mat },
  });
  return [mk('outline', 0.44, 'outline', 'alpha'), mk('core', 0.3, 'core', 'alpha')];
}

const ground = (id: string, size: number, tex: 'disc' | 'ring_hard', order: number): Layer => ({
  ...at, id, phase: 'loop', loop: true, maxParticles: 1, lifetime: 1.0, size, rate: 0, bursts: [{ time: 0, count: 1 }], space: 'local',
  sizeOverLifetime: [[0, 1], [0.5, 1.05], [1, 1]], col: () => flat('#ffffff'),
  render: { mode: 'horizontal', texture: tex, blend: 'alpha', intensity: 1, order },
});

const layers: Layer[] = [
  { ...ground('ground_dark', 1.4, 'disc', -1), col: (p) => flat(p[0]) },
  { ...ground('ground_ring', 1.2, 'ring_hard', -1), col: (p) => flat(p[3]) },
  ...column('intro'),
  ...column('loop'),
  ...column('outro'),
  {
    // Rising stars inside and beside the column.
    ...at, id: 'rising', phase: 'loop', loop: true, maxParticles: 24, lifetime: [0.8, 1.1], size: [0.16, 0.24], rate: 12, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'circle', radius: 0.22 }, velocity: [0, 1.4, 0], rotation: [-10, 10],
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.7, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.6, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Base glint at the item: a dark star backing and a light star, popping on a steady beat.
    ...at, id: 'base_dark', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.7, size: 0.7, rate: 1.5, bursts: [{ time: 0, count: 1 }], space: 'local',
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.8]],
    col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    ...at, id: 'base', phase: 'loop', loop: true, maxParticles: 4, lifetime: 0.7, size: 0.5, rate: 1.5, bursts: [{ time: 0, count: 1 }], space: 'local',
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.8]],
    col: (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Opening ring pop on the ground.
    ...at, id: 'pop', phase: 'intro', loop: false, maxParticles: 1, lifetime: 0.28, size: 1.2, rate: 0, bursts: [{ time: 0, count: 1 }], space: 'local',
    sizeOverLifetime: [[0, 0.3], [0.5, 1.2], [1, 1.5]],
    col: (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 0.85]]), render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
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
  materials: materials(PALETTES.neutral!),
  lights: [
    { id: 'steady', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2], [0.5, 2.4], [1, 2]], range: 3 },
  ],
});
