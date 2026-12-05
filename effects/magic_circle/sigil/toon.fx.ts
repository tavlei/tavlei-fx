// magic_circle/sigil, toon: a defensive spell sigil drawn on the ground under the caster (defensive intensity).
// Anticipation: the sigil draws in from the outside: the outer ring pops past full size and settles, then the inner
// ring, then six spokes (the six-ray mask) and a four-point star in the middle. Hold: the sigil sits flat and pale
// (low saturation, mid bands of the ramp) over a soft low glow (the blurry halo), with small motes rising off it and
// the element's flavour layer (fire embers, dark smoke, arcane/holy/ice twinkles, nature leaves). Dissipation: the
// parts go out in reverse order, star first, outer ring last, each shrinking. Every flat shape lies on the ground
// (render mode horizontal); the rig shows it from the elevated view. Light-background read: rings and star are alpha
// with the darkest stop as a thin outline; the glow is the only additive layer. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const outline = (end: number) => bandsAt([[0, p[0], 0.9], [end, p[0], 0.45]]);
  // Pale flat bands: a light band while it holds, the mid band as it goes out.
  const pale = (end: number) => bandsAt([[0, p[3], 1], [end, p[2], 0.6]]);
  return {
    glow: [{ t: 0, color: p[2], a: 0 }, { t: 0.15, color: p[2], a: 0.3 }, { t: 0.8, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
    fl_smoke: only(el, ['fire', 'dark'], el === 'dark'
      ? bandsAt([[0, p[1], 0.8], [0.45, p[0], 0.6], [0.8, p[0], 0.3]])
      : bandsAt([[0, p[3], 0.8], [0.4, p[2], 0.65], [0.75, p[1], 0.35]])),
    outer_outline: outline(0.85),
    outer: pale(0.85),
    inner_outline: outline(0.84),
    inner: pale(0.84),
    spokes: bandsAt([[0, p[2], 0.85], [0.83, p[1], 0.5]]),
    star_outline: outline(0.82),
    star: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.82, p[2], 0.6]]),
    motes: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    fl_stars: only(el, ['arcane', 'holy', 'ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    fl_leaves: only(el, ['nature'], bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.arcane!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** Draw in: from nothing past full size and settle; hold; go out shrinking. `out` is where the out-shrink starts. */
const drawIn = (out: number): [number, number][] => [[0, 0], [0.07, 1.12], [0.12, 1], [out, 1], [1, 0.55]];
const flat = (texture: 'ring_hard' | 'flash' | 'star', rotation = 0) => ({
  rotation, render: { mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 },
});

// Draw order: batches draw in the order of their first emitter: soft glow, smoke puffs, flat rings, flat spokes, flat
// star, then the upright motes and twinkles.
const emitters: Emitter[] = [
  {
    // The blurry halo under the sigil: a soft flat disc, low and additive.
    id: 'glow', phase: 'anticipation', ...at, ...once(),
    lifetime: 1.5, size: 3.2, sizeOverLifetime: drawIn(0.85),
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 0.8 },
  },
  {
    // Flavour, fire / dark: small flat puffs rising off the circle (embers, smoke).
    id: 'fl_smoke', phase: 'hold', anchor: 'source', loop: true, rate: 9, bursts: [], maxParticles: 12,
    lifetime: [0.5, 0.65], speed: 0, size: [0.2, 0.28], rotation: [0, 360], shape: { type: 'sphere', radius: 1.0 },
    space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  { id: 'outer_outline', phase: 'anticipation', ...at, ...once(0), lifetime: 1.55, size: 2.78, sizeOverLifetime: drawIn(0.85), ...flat('ring_hard') },
  { id: 'outer', phase: 'anticipation', ...at, ...once(0), lifetime: 1.55, size: 2.7, sizeOverLifetime: drawIn(0.85), ...flat('ring_hard') },
  { id: 'inner_outline', phase: 'anticipation', ...at, ...once(0.06), lifetime: 1.42, size: 1.84, sizeOverLifetime: drawIn(0.84), ...flat('ring_hard') },
  { id: 'inner', phase: 'anticipation', ...at, ...once(0.06), lifetime: 1.42, size: 1.76, sizeOverLifetime: drawIn(0.84), ...flat('ring_hard') },
  // Six spokes reaching out to the outer ring.
  { id: 'spokes', phase: 'anticipation', ...at, ...once(0.11), lifetime: 1.3, size: 2.7, sizeOverLifetime: drawIn(0.83), ...flat('flash', 30) },
  // The star in the middle, outlined, last in and first out.
  { id: 'star_outline', phase: 'anticipation', ...at, ...once(0.15), lifetime: 1.18, size: 1.32, sizeOverLifetime: drawIn(0.82), ...flat('star', 45) },
  { id: 'star', phase: 'anticipation', ...at, ...once(0.15), lifetime: 1.18, size: 1.2, sizeOverLifetime: drawIn(0.82), ...flat('star', 45) },
  {
    // Motes rising off the sigil while it holds, small, popping in and shrinking away.
    id: 'motes', phase: 'hold', anchor: 'source', loop: true, rate: 12, bursts: [], maxParticles: 12,
    lifetime: [0.4, 0.55], speed: 0, size: [0.07, 0.1], shape: { type: 'sphere', radius: 1.1 }, space: 'world',
    velocity: [0, 1.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, arcane / holy / ice: four-point twinkles popping over the circle.
    id: 'fl_stars', phase: 'hold', anchor: 'source', loop: true, rate: 8, bursts: [], maxParticles: 8,
    lifetime: [0.3, 0.4], speed: 0, size: [0.18, 0.26], rotation: [-20, 20], shape: { type: 'sphere', radius: 1.1 },
    space: 'world', velocity: [0, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, nature: crescent leaves drifting up and tumbling.
    id: 'fl_leaves', phase: 'hold', anchor: 'source', loop: true, rate: 8, bursts: [], maxParticles: 8,
    lifetime: [0.5, 0.6], speed: 0, size: [0.2, 0.26], rotation: [0, 360], shape: { type: 'sphere', radius: 1.1 },
    space: 'world', velocity: [0.3, 0.7, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'magic_circle/sigil',
  style: 'toon',
  taxonomy: { role: 'magic_circle', attach: ['ground'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.24 },
    { name: 'hold', start: 0.24, end: 1.25 },
    { name: 'dissipation', start: 1.25, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
