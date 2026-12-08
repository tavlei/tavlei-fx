// portal/mirror, toon (ice, water; idle): an upright mirror gate that stays open. A flat dark-to-mid surface disc in
// hard bands sits in a fat outlined rim; small hard rings (ripples) open at random spots on the surface and fade out in
// steps, a slanted glint streak pops across it, a few crescents drift in the glass, and stars (snowflakes, droplets)
// pop on the rim and blink out. Pops open with a scale overshoot (intro), loops as steady short lives, snaps shut
// (outro). Alpha-blended flat bands with a dark outline, so it reads on dark and light backgrounds. Idle: small, muted.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
// taxonomy/element.yaml ramps, dark to light.
const PALETTES: Record<string, P> = {
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
function assemble(layers: Layer[], def: string) {
  const grads = (p: P) => Object.fromEntries(layers.map((l) => [l.id, l.col(p)]));
  return {
    defaultElement: def,
    elements: Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: grads(p) }])),
    emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(PALETTES[def]!) })) as Emitter[],
  };
}

const INTRO = 0.3;
const LOOP_END = 3.3;
const END = 3.6;
const D = 1.2; // mirror diameter (m): small, idle

/** The frame and the glass for one phase: `s` is the size curve, `life` the particle life. */
function body(phase: 'intro' | 'loop' | 'outro', life: number, s: [number, number][]): Layer[] {
  const loop = phase === 'loop';
  const base = {
    phase, anchor: 'source' as const, loop, maxParticles: 4, lifetime: life, speed: 0, rate: loop ? 10 : 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const }, space: 'local' as const, sizeOverLifetime: s,
  };
  const a = (id: string, size: number, tex: 'disc' | 'ring_hard', col: (p: P) => Gradient, order: number): Layer => ({
    ...base, id: `${id}_${phase}`, size, col, render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, order },
  });
  return [
    a('rim_dark', D * 1.1, 'ring_hard', (p) => bandsAt([[0, p[0], 1]]), 0),
    a('glass_dark', D * 0.98, 'disc', (p) => bandsAt([[0, p[0], 0.95]]), 0),
    a('glass', D * 0.88, 'disc', (p) => bandsAt([[0, p[1], 0.9]]), 1),
    a('glass_lit', D * 0.6, 'disc', (p) => bandsAt([[0, p[2], 0.45]]), 1),
    a('rim_body', D, 'ring_hard', (p) => bandsAt([[0, p[2], 1]]), 2),
    a('rim_light', D * 0.93, 'ring_hard', (p) => bandsAt([[0, p[3], 1]]), 3),
  ];
}

const layers: Layer[] = [
  ...body('intro', 0.32, [[0, 0.15], [0.55, 1.22], [0.8, 0.95], [1, 1]]),
  ...body('loop', 0.14, [[0, 1], [1, 1]]),
  ...body('outro', 0.3, [[0, 1], [0.3, 1.1], [1, 0.05]]),
  {
    // Ripples: hard rings open at random spots on the glass and fade in steps.
    id: 'ripples', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.9, 1.1], speed: 0, size: [0.5, 0.65], rate: 2.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'circle', radius: 0.18 }, space: 'local',
    sizeOverLifetime: [[0, 0.1], [0.25, 0.7], [1, 1]],
    col: (p) => bandsAt([[0, p[3], 0.85], [0.45, p[2], 0.65], [0.75, p[2], 0.35]]),
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Glint: a slanted streak pops in on the glass and snaps out (scale pop, then stretch away).
    id: 'glint', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: [0.4, 0.5], speed: 0, size: [0.4, 0.5], rate: 1.2, bursts: [{ time: 0.2, count: 1 }],
    shape: { type: 'circle', radius: 0.2 }, space: 'local', rotation: [40, 50],
    sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.5, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.7]]),
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Crescents drifting slowly in the glass.
    id: 'drift', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
    lifetime: [0.7, 0.9], speed: 0, size: [0.28, 0.38], rate: 3, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'circle', radius: 0.3 }, space: 'local', rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.6, 0.95], [1, 0.1]],
    col: (p) => bandsAt([[0, p[3], 0.7], [0.5, p[2], 0.55]]),
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Stars (snowflakes, droplets) that pop in around the rim and blink out.
    id: 'stars', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.4, 0.55], speed: [0.03, 0.1], size: [0.1, 0.17], rate: 5, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'sphere', radius: 0.62 }, space: 'local', velocity: [0, 0.3, 0], rotation: [-15, 15],
    sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.45, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    // Closing puffs: the last mist leaves as flat lobed puffs.
    id: 'close_puffs', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: [0.3, 0.4], speed: [0.2, 0.5], size: [0.25, 0.35], rate: 0, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'local', rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.2]],
    col: (p) => bandsAt([[0, p[2], 0.8], [0.5, p[1], 0.6]]),
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 5 },
  },
];

export default defineEffect({
  id: 'portal/mirror',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  ...assemble(layers, 'ice'),
});
