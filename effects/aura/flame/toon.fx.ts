// aura/flame, toon: a unit wrapped in a flame aura of its element (defensive intensity). Rebuilt from scratch after the
// 2026-12-06 audit (the old tongues were flat triangles that read as crystal spikes). Every tongue is a teardrop (the
// `streak` mask stood on its round end: a fat lobed base and a licking tip), popping big at birth and shrinking as it
// rises. Three streams burn from the inside out: small hot cores low and close to the body, mid tongues around them and
// larger outer tongues that hold the silhouette; each tongue also steps down in value as it climbs (hot base, darker
// tip), so the stack reads core-to-tip. Embers wink upward. It catches with a flare of big tongues (intro), holds as
// steady random streams (the loop is seamless) and dies with the tongues shrinking into a few pale, low-alpha puffs and
// embers (outro: lower value, saturation and opacity than the fire). One look, recoloured per element. Defensive tier:
// muted bands, the body shows between the tongues. Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};

/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;

/** Element colours, light to dark: core (near white), hi, band (saturated mid), shade (darker outer band); smoke is a
 * pale, greyed tint of the element for the outro puffs. Dark keeps the same value order (no inversion). */
const colours = (p: Palette) => ({
  core: p[4],
  hi: mute(p[3], 0.15),
  band: mute(p[2], 0.25),
  shade: mute(p[1], 0.3),
  smoke: mute(p[3], 0.65),
});

/** Teardrop tongue: the `streak` mask (round head, tapering tail) stood on its head, so the tip licks upward. */
const TONGUE = { render: { mode: 'billboard' as const, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 } };
/** Upright, with a little lean either way. */
const UPRIGHT: [number, number] = [-102, -78];
/** Tongue size over life: pops big at birth (overshoot), settles, shrinks to its tip. */
const LICK: [number, number][] = [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.75], [1, 0]];

type StreamOpts = { r: number; size: [number, number]; rise: number; rate: number; life: [number, number] };
const stream = (id: string, o: StreamOpts, phase: 'intro' | 'loop' = 'loop'): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 32, lifetime: o.life, speed: [0, 0.15], size: o.size,
  rate: o.rate, bursts: [], rotation: UPRIGHT, shape: { type: 'sphere', radius: o.r }, space: 'world', velocity: [0, o.rise, 0],
  colorOverLifetime: [], sizeOverLifetime: LICK, ...TONGUE,
});

const STREAMS: [string, StreamOpts][] = [
  ['outer', { r: 0.52, size: [0.72, 0.9], rise: 1.25, rate: 30, life: [0.42, 0.55] }],
  ['mid', { r: 0.4, size: [0.5, 0.62], rise: 1.1, rate: 30, life: [0.36, 0.46] }],
  ['core', { r: 0.28, size: [0.3, 0.38], rise: 0.9, rate: 26, life: [0.28, 0.36] }],
];
// Back to front: outer tongues, mid tongues, cores, embers. The streams also run through the intro (after the flare)
// so the fire is already up when the loop begins.
const emitters: Emitter[] = [
  ...STREAMS.map(([id, o]) => stream(`${id}_in`, o, 'intro')),
  ...STREAMS.map(([id, o]) => stream(id, o)),
  {
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.5, 0.7], speed: [0.1, 0.3],
    size: [0.08, 0.11], rate: 9, bursts: [], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.45 }, space: 'world',
    velocity: [0, 1.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // Intro: the aura catches with a flare of big tongues and a ring of cores, then the streams take over.
  {
    id: 'flare', phase: 'intro', anchor: 'source', loop: false, maxParticles: 12, lifetime: [0.32, 0.4], speed: [0.2, 0.5],
    size: [0.95, 1.15], rate: 0, bursts: [{ time: 0.02, count: 9 }], rotation: UPRIGHT, shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [0, 1.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1.25], [0.45, 1], [1, 0]], ...TONGUE,
  },
  {
    id: 'flare_core', phase: 'intro', anchor: 'source', loop: false, maxParticles: 10, lifetime: [0.26, 0.32], speed: [0.1, 0.3],
    size: [0.3, 0.38], rate: 0, bursts: [{ time: 0.04, count: 8 }], rotation: UPRIGHT, shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0, 1.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.5, 1], [1, 0]], ...TONGUE,
  },
  // Outro: last tongues shrink away, a few pale puffs and embers rise.
  {
    id: 'out_tongues', phase: 'outro', anchor: 'source', loop: false, maxParticles: 12, lifetime: [0.24, 0.32], speed: [0, 0.15],
    size: [0.5, 0.65], rate: 0, bursts: [{ time: 0, count: 10 }], rotation: UPRIGHT, shape: { type: 'sphere', radius: 0.42 },
    space: 'world', velocity: [0, 1.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0]], ...TONGUE,
  },
  {
    id: 'out_smoke', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6, lifetime: [0.4, 0.5], speed: [0.1, 0.25],
    size: [0.26, 0.34], rate: 0, bursts: [{ time: 0.12, count: 5 }], rotation: [0, 360], shape: { type: 'sphere', radius: 0.35 },
    space: 'world', velocity: [0, 1.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'out_embers', phase: 'outro', anchor: 'source', loop: false, maxParticles: 10, lifetime: [0.35, 0.5], speed: [0.3, 0.6],
    size: [0.08, 0.11], rate: 0, bursts: [{ time: 0.05, count: 8 }], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [0, 1.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  return {
    outer: bandsAt([[0, c.hi, 1], [0.15, c.band, 1], [0.6, c.shade, 1]]),
    mid: bandsAt([[0, c.core, 1], [0.12, c.hi, 1], [0.55, c.band, 1]]),
    core: bandsAt([[0, c.core, 1], [0.6, c.hi, 1]]),
    outer_in: bandsAt([[0, c.hi, 1], [0.15, c.band, 1], [0.6, c.shade, 1]]),
    mid_in: bandsAt([[0, c.core, 1], [0.12, c.hi, 1], [0.55, c.band, 1]]),
    core_in: bandsAt([[0, c.core, 1], [0.6, c.hi, 1]]),
    embers: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.75, c.band, 1]]),
    flare: bandsAt([[0, c.hi, 1], [0.12, c.band, 1], [0.6, c.shade, 1]]),
    flare_core: bandsAt([[0, c.core, 1], [0.4, c.hi, 1]]),
    out_tongues: bandsAt([[0, c.band, 1], [0.5, c.shade, 1]]),
    out_smoke: bandsAt([[0, c.smoke, 0.45], [0.6, c.smoke, 0.25]]),
    out_embers: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.75, c.band, 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'aura/flame',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [{ id: 'aura_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [1, 0.8]], range: 3 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
