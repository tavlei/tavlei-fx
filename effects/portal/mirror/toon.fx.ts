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

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P, el: string) => Gradient };
const HIDE: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
/** Show a layer for one element only: the other element gets an invisible gradient. */
const only = (el: string, col: (p: P) => Gradient) => (p: P, e: string) => (e === el ? col(p) : HIDE);
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
function assemble(layers: Layer[], def: string) {
  const grads = (p: P, el: string) => Object.fromEntries(layers.map((l) => [l.id, l.col(p, el)]));
  return {
    defaultElement: def,
    elements: Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: grads(p, k) }])),
    emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(PALETTES[def]!, def) })) as Emitter[],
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
    phase, anchor: 'source' as const, loop, maxParticles: 4, lifetime: life, speed: 0, rate: 0,
    bursts: loop ? [0, 0.75, 1.5, 2.25].map((time) => ({ time, count: 1 })) : [{ time: 0, count: 1 }], shape: { type: 'point' as const }, space: 'local' as const, sizeOverLifetime: s,
  };
  const a = (id: string, size: number, tex: 'disc' | 'ring_hard', col: (p: P, el: string) => Gradient, order: number): Layer => ({
    ...base, id: `${id}_${phase}`, size, col, render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, order },
  });
  return [
    a('rim_dark', D * 1.1, 'ring_hard', (p) => bandsAt([[0, p[0], 1]]), 0),
    a('glass_dark', D * 0.98, 'disc', (p) => bandsAt([[0, p[0], 0.95]]), 0),
    a('glass', D * 0.88, 'disc', (p) => bandsAt([[0, p[1], 0.9]]), 1),
    a('glass_lit', D * 0.6, 'disc', (p) => bandsAt([[0, p[1], 1]]), 1),
    a('glass_core', D * 0.34, 'disc', (p, el) => bandsAt([[0, el === 'ice' ? p[2] : p[1], 0.6]]), 1),
    a('rim_body', D, 'ring_hard', (p) => bandsAt([[0, p[2], 1]]), 2),
    a('rim_light', D * 0.93, 'ring_hard', (p) => bandsAt([[0, p[3], 1]]), 3),
  ];
}

const layers: Layer[] = [
  ...body('intro', 0.32, [[0, 0.15], [0.55, 1.22], [0.8, 0.95], [1, 1]]),
  // Loop: a beat every 0.75 s, a quick +15% overshoot that settles (scale pop), then a slow low swell.
  ...body('loop', 0.8, [[0, 0.9], [0.08, 1.22], [0.2, 0.96], [0.35, 1], [0.7, 1.02], [1, 1]]),
  ...body('outro', 0.3, [[0, 1], [0.35, 1.12], [1, 0.8]]),
  {
    // Ripples: hard rings pull inward on the glass (a drain), one after another, fading in steps.
    id: 'ripples', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: [0.7, 0.7], speed: 0, size: [0.7, 0.7], rate: 0, bursts: [0, 0.5, 1, 1.5, 2, 2.5].map((time) => ({ time, count: 1 })),
    shape: { type: 'point' }, space: 'local',
    sizeOverLifetime: [[0, 1], [0.2, 0.9], [1, 0.12]],
    col: (p) => bandsAt([[0, p[2], 0.7], [0.5, p[2], 0.45], [0.8, p[1], 0.4]]),
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Glint: a small slanted streak pops on the glass, dimmer than the rim.
    id: 'glint', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
    lifetime: [0.4, 0.4], speed: 0, size: [0.3, 0.3], rate: 0, bursts: [0.3, 1.8].map((time) => ({ time, count: 1 })),
    shape: { type: 'point' }, space: 'local', rotation: [-45, -45], velocity: [0.15, 0.15, 0],
    sizeOverLifetime: [[0, 0.2], [0.2, 1.1], [0.7, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[2], 0.9]]),
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
  },
  ...(['intro', 'loop'] as const).flatMap((ph) => [0, 1, 2, 3].map((i): Layer => ({
    // Swirl: a crescent at the centre, each step turned 90 deg further the same way, so the glass reads as turning.
    id: `swirl_${ph}_${i}`, phase: ph, anchor: 'source', loop: true, maxParticles: 2,
    lifetime: ph === 'intro' ? [0.3, 0.3] : [0.5, 0.5], speed: 0, size: [0.62, 0.62], rate: 0,
    bursts: (ph === 'intro' ? [i * 0.06] : [0, 0.75, 1.5, 2.25].map((t) => t + i * 0.1875)).map((time) => ({ time, count: 1 })),
    shape: { type: 'point' }, space: 'local', rotation: [i * 90, i * 90],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.7, 0.95], [1, 0.2]],
    col: (p) => bandsAt([[0, p[3], 0.95], [0.5, p[2], 0.9]]),
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 4 },
  }))),
  {
    // Stars (snowflakes, droplets) that pop in around the rim and blink out.
    id: 'stars', phase: 'loop', anchor: 'source', loop: true, maxParticles: 5,
    lifetime: [0.4, 0.55], speed: 0, size: [0.09, 0.14], rate: 2.5, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'sphere', radius: 0.56 }, space: 'local', rotation: [-15, 15],
    sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.45, 1], [1, 0]],
    col: only('ice', (p) => bandsAt([[0, p[4], 1], [0.55, p[3], 1]])),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    // Ice only: hard crystal shards (streaks) pop around the rim like facets.
    id: 'shards', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: [0.45, 0.6], speed: 0, size: [0.12, 0.18], rate: 2, bursts: [{ time: 0.2, count: 1 }],
    shape: { type: 'sphere', radius: 0.6 }, space: 'local', rotation: [0, 180],
    sizeOverLifetime: [[0, 0], [0.2, 1.3], [0.5, 1], [1, 0]],
    col: only('ice', (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    // Water only: droplets hop up off the rim and fall back (squash then shrink).
    id: 'drops', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: [0.4, 0.5], speed: 0, size: [0.07, 0.11], rate: 3, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'sphere', radius: 0.45 }, space: 'local', velocity: [0, 0.1, 0],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.3], [0.6, 1], [1, 0]],
    col: only('water', (p) => bandsAt([[0, p[3], 1], [0.6, p[2], 1]])),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    // Water only: a foam ring pops on the surface, a wider and heavier ripple than the ice ones.
    id: 'foam', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
    lifetime: [0.7, 0.8], speed: 0, size: [0.5, 0.5], rate: 0.8, bursts: [{ time: 0.4, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    sizeOverLifetime: [[0, 0.2], [0.2, 1.1], [1, 1]],
    col: only('water', (p) => bandsAt([[0, p[3], 0.8], [0.5, p[2], 0.6]])),
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Closing puffs: the last mist leaves as flat lobed puffs.
    id: 'close_puffs', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: [0.3, 0.4], speed: [0.02, 0.06], size: [0.14, 0.2], rate: 0, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'local', rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.2]],
    col: (p) => bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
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
