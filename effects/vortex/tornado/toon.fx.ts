// vortex/tornado, toon (wind, fire, lightning, ice, neutral): a standing tornado that holds its place. The funnel is
// cone meshes standing on the ground, narrow at the floor and wide at the top, built of wind bands with open gaps: the
// shared swirl-stripe flipbooks wrap them as helices that turn once per loop cycle. The far wall's bands show darker
// from inside, the near wall's bands carry a thin pale streak, and one thin tapered light column runs up the axis in
// front (the value focus). A hard ground band rings the foot. Intro: the funnel shoots up
// from the floor with a scale pop and a ring bursts out on the floor. Loop: a few crescent gusts and debris streaks are
// flung off the top, flat dust puffs churn and dust rings spread where the tip meets the floor. Outro: the funnel sinks
// steadily back into the floor and throws its last gusts. The cones are dropped onto the floor from the placement point
// (one fast step, then they sit on the ground plane by collision); one copy per loop cycle, and the stripes turn once
// per cycle, so the copy that takes over shows the same frame and the loop has no seam. Alpha blended flat bands,
// readable on a light background. Palette only changes per element. Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
// taxonomy/element.yaml ramps, dark to light; neutral is a cool slate (a pure grey reads colourless).
const PALETTES: Record<string, P> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  neutral: ['#283246', '#56688a', '#8ea4c8', '#cfdcf0', '#f6f9ff'],
};

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const solid = (c: string): Gradient => bandsAt([[0, c, 1]]);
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
const END = 3.1;

/** Swirl stripes: the shared code-drawn 8 x 8 flipbooks (tools/textures/procedural/whirl_stripes.py). A cell wraps the
 * whole cone mesh (u around, v up), so each stripe is a helix; 64 frames per loop cycle turn it once per cycle. */
const STRIPES = (w: 'wide' | 'thin') => ({ file: `textures/procedural/whirl_${w}_up.png` });
const PERIOD = LOOP_END - INTRO;
const turning = { cols: 8, rows: 8, mode: 'fps' as const, fps: 64 / PERIOD, startFrame: 0 };
/** One cell of the disc texture, held: a solid fill for a mesh (the disc's interior). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** Funnel cone (m): from the floor up, narrow at the floor. */
const H = 2.1;
const cone = (grow: number) =>
  ({ procedural: 'cone' as const, radiusBottom: 0.08 + grow, radiusTop: 0.78 + grow, height: H + grow, segments: 128 });

/** Dropped from the placement point (1 m up) onto the floor in one step, then held there by the ground collision. */
const DROP = { velocity: [0, -60, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };

/** One funnel layer in every phase: one particle per loop cycle (stripes turn once per cycle, so the copy that takes
 * over shows the same frame), a pop-up copy in the intro, a copy sinking into the floor in the outro. */
function funnelLayer(id: string, grow: number, order: number, col: (p: P) => Gradient, stripes?: 'wide' | 'thin', cull: 'back' | 'front' = 'back', scale = 1): Layer[] {
  const base = {
    anchor: 'source' as const, speed: 0, size: scale, maxParticles: 2, shape: { type: 'point' as const }, space: 'world' as const,
    ...DROP, textureSheet: stripes ? turning : FLAT, col,
    render: {
      mode: 'mesh' as const, mesh: cone(grow), texture: stripes ? STRIPES(stripes) : ('disc' as const), blend: 'alpha' as const,
      intensity: 1, order, cull,
    },
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, lifetime: INTRO + 0.05, rate: 0,
      bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 0], [0.05, 0], [0.06, 0.2], [0.5, 1.15], [0.75, 0.96], [0.9, 1], [1, 1]] },
    { ...base, id, phase: 'loop', loop: true, lifetime: PERIOD + 0.05, rate: 0, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 0], [0.008, 0], [0.009, 1], [1, 1]] },
    { ...base, id: `${id}_out`, phase: 'outro', loop: false, lifetime: END - LOOP_END, rate: 0,
      bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 0], [0.025, 0], [0.03, 1], [0.12, 1.04], [1, 0]] },
  ];
}

/** Thin solid core column up the funnel's axis. */
const CORE = { procedural: 'cone' as const, radiusBottom: 0.015, radiusTop: 0.075, height: H * 0.86, segments: 32 };

/** Gusts stay hidden while they rise through the funnel and show near and above its rim. */
const GUST_SIZE: [number, number][] = [[0, 0], [0.4, 0], [0.5, 1.05], [0.75, 1], [1, 0]];

const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'world' as const, speed: 0 };

const layers: Layer[] = [
  // The funnel is wind bands with open gaps, not a shell: the far wall's bands seen from inside (darker, a size in), the
  // near wall's bands, a thin pale streak riding each band (a size out, so the layers never share a depth), and a thin
  // light core column up the axis (the value focus).
  ...funnelLayer('far_bands', 0, 0, (p) => solid(p[1]), 'wide', 'front', 0.96),
  ...funnelLayer('bands', 0, 2, (p) => solid(p[2]), 'wide'),
  ...funnelLayer('streaks', 0, 3, (p) => solid(p[4]), 'thin', 'back', 1.015),
  ...funnelLayer('core', 0, 4, (p) => solid(p[3])).map((l) => ({ ...l, render: { ...l.render, mesh: CORE } })),
  // Ground band: a hard dark ring held on the floor round the foot.
  ...[['ground_band', 1.5, -3, 1]].map(([id, size, order, ci]) => ({
    ...at, id: id as string, phase: 'loop' as const, loop: true, maxParticles: 3, lifetime: 0.5, size: size as number, rate: 4,
    bursts: [{ time: 0, count: 1 }], ...DROP, sizeOverLifetime: [[0, 0], [0.03, 0], [0.04, 1], [1, 1]] as [number, number][],
    col: (p: P) => solid(p[ci as number]!),
    render: { mode: 'horizontal' as const, texture: 'ring_hard' as const, blend: 'alpha' as const, intensity: 1, order: order as number },
  })),
  {
    // Gusts: a few big crescents flung off the top rim, a dark back and a light face (born together, same path).
    ...at, id: 'gust_back', sub: true, loop: false, maxParticles: 8, lifetime: 0.55, size: 0.46, rate: 0, bursts: [{ time: 0, count: 1 }],
    rotation: [0, 360], sizeOverLifetime: GUST_SIZE,
    col: (p) => solid(p[1]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    ...at, id: 'gust', phase: 'loop', loop: true, maxParticles: 8, lifetime: 0.55, size: 0.4, rate: 3, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'circle', radius: 0.7 }, velocity: [0, 2.3, 0], rotation: [0, 360],
    sizeOverLifetime: GUST_SIZE, subEmitters: [{ trigger: 'birth', emitter: 'gust_back' }],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    // Debris: a few streaks flung up and out off the top, mid values (the light band stays the focus).
    ...at, id: 'debris', phase: 'loop', loop: true, maxParticles: 10, lifetime: [0.5, 0.7], size: [0.14, 0.2], rate: 8, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'circle', radius: 0.6 }, velocity: [1.4, 2.4, 0], gravity: 3,
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.1]],
    col: (p) => bandsAt([[0, p[2], 1], [0.5, p[1], 1]]), render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1, order: 6 },
  },
  {
    // Dust churning round the tip on the floor: flat puffs dropped onto the ground, swelling and shrinking away.
    ...at, id: 'dust', phase: 'loop', loop: true, maxParticles: 6, lifetime: [0.6, 0.8], size: [0.28, 0.38], rate: 5, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'circle', radius: 0.32 }, ...DROP, rotation: [0, 360],
    sizeOverLifetime: [[0, 0], [0.08, 0], [0.1, 0.5], [0.3, 1], [0.75, 0.9], [1, 0]],
    col: (p) => bandsAt([[0, p[2], 1], [0.5, p[1], 1]]), render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 7 },
  },
  {
    // Ground contact: flat dust rings spreading on the floor where the tip touches it.
    ...at, id: 'ground_ring', phase: 'loop', loop: true, maxParticles: 6, lifetime: 0.6, size: 0.7, rate: 4, bursts: [{ time: 0, count: 1 }],
    ...DROP, sizeOverLifetime: [[0, 0], [0.04, 0], [0.05, 0.6], [0.6, 1.4], [1, 1.8]],
    col: (p) => bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.75, p[2], 0.45]]), render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Spin-up: a hard ring bursts out on the floor as the funnel shoots up.
    ...at, id: 'pop', phase: 'intro', loop: false, maxParticles: 1, lifetime: 0.4, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }],
    ...DROP, sizeOverLifetime: [[0, 0], [0.03, 0], [0.04, 0.4], [0.45, 1.2], [1, 1.45]],
    col: (p) => bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.5]]), render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Outro: the last gusts thrown out as the funnel sinks.
    ...at, id: 'last_gust', phase: 'outro', loop: false, maxParticles: 6, lifetime: 0.45, size: [0.3, 0.4], rate: 0, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'circle', radius: 0.6 }, speed: [1.5, 2.2], velocity: [0, 1.6, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.05], [1, 0]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 5 },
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
});
