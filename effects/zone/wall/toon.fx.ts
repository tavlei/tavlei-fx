// zone/wall, toon: a ring-shaped wall of the element standing on the ground (defensive intensity: medium size, low
// saturation, soft edges on the glow only). Intro: the wall pops up out of the ground, overshoots and settles. Loop: a
// banded curtain (a cylinder cut by scrolling noise into lobes: dark outline, mid band, light inner band) stands on a
// light solid base band that keeps the boundary readable; flat rings rise along the curtain and step darker as they go,
// and the element's flavour layer drifts up (fire embers, ice flakes, dark smoke, holy twinkles, nature leaves, poison
// bubbles, water droplets). Outro: the curtain burns away in hard noise steps and the base sinks.
// Loop layers repeat identical copies (constant colour and size), so a new copy over an old one changes nothing and
// the loop has no seam. Light-background read: alpha-blended bands with the element's darkest stop as the outline; the
// only additive layer is the low ground glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.35;
const LOOP_END = 2.85;
const END = 3.25;
/** Wall radius and height (m). */
const R = 1.15;
const H = 0.4;

/** Curtain bands: copies of one short cylinder rise off the ground and are eaten by the same scrolling noise as they
 * go (dissolve threshold climbs over age), so the lower wall is solid and the top breaks into lobed tongues. A lower
 * threshold is a bigger band: outline outside, light inner band inside. */
const CUTS = { outline: [0.14, 0.85], fill: [0.22, 0.92], inner: [0.5, 1] } as const;
type Band = keyof typeof CUTS;
const BANDS: Band[] = ['outline', 'fill', 'inner'];
const noise = { node: 'noise' as const, scale: 2, scroll: [0.01, 0.05] as [number, number], octaves: 1 as const, seed: 7 };
const materials: Record<string, MaterialStack> = Object.fromEntries(
  BANDS.map((b) => [`cut_${b}`, { nodes: [noise, { node: 'dissolve', from: CUTS[b][0], to: CUTS[b][1], edge: 0, edgeColor: '#000000' }] }]),
);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const band: Record<Band, Gradient> = {
    outline: flatC(p[0], 1),
    fill: flatC(p[1], 1),
    inner: flatC(p[2], 1),
  };
  const g: Record<string, Gradient> = {
    glow: [{ t: 0, color: p[2], a: 0.22 }, { t: 1, color: p[2], a: 0.22 }],
    glow_in: [{ t: 0, color: p[2], a: 0 }, { t: 1, color: p[2], a: 0.22 }],
    glow_out: [{ t: 0, color: p[2], a: 0.22 }, { t: 1, color: p[2], a: 0 }],
    base_outline: flatC(p[0], 0.95),
    base: flatC(p[3], 1),
    rings: bandsAt([[0, p[3], 0.9], [0.35, p[2], 0.8], [0.7, p[1], 0.55]]),
    pop_ring: bandsAt([[0, p[4], 1], [0.3, p[3], 0.9], [0.65, p[2], 0.5]]),
    fl_embers: only(el, ['fire', 'holy'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]])),
    fl_flakes: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 0.8]])),
    fl_smoke: only(el, ['dark', 'poison'], bandsAt([[0, p[1], 0.85], [0.45, p[0], 0.7], [0.8, p[0], 0.35]])),
    fl_leaves: only(el, ['nature'], bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 0.9]])),
    fl_bubbles: only(el, ['poison', 'water'], bandsAt([[0, p[3], 1], [0.5, p[2], 0.9], [0.85, p[1], 0.6]])),
  };
  for (const b of BANDS) for (const s of ['in', 'loop']) g[`${b}_${s}`] = band[b];
  for (const s of ['in', 'out']) {
    g[`base_outline_${s}`] = g.base_outline!;
    g[`base_${s}`] = g.base!;
  }
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

const cylinder = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: r, height: h, segments: 40 });
/** One thin middle row of the `disc` mask, held (fps ~0): opaque all the way round but a slit at the uv seam, and the
 * noise uvs span 1/15 of the height, so its cells are taller than wide. */
const sheet = { cols: 1, rows: 15, mode: 'fps' as const, fps: 0.0001, startFrame: 7 };
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, speed: 0, size: 1, colorOverLifetime: [] };
const once = (lifetime: number) => ({ loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime });
/** Loop copies: short-lived identical copies, 20 per second (50 per 2.5 s loop period, so both seam frames match). */
const held = { loop: true, rate: 20, bursts: [{ time: 0, count: 1 }], maxParticles: 3, lifetime: 0.1 };
/** Intro pop: from small up past full size, settle; outro: a small swell, then sink. */
const POP: [number, number][] = [[0, 0.2], [0.5, 1.1], [0.75, 0.97], [0.9, 1], [1, 1]];
const SINK: [number, number][] = [[0, 1], [0.15, 1.04], [1, 0.55]];

const wall = (r: number, h: number, mat: string) => ({
  textureSheet: sheet,
  render: { mode: 'mesh' as const, mesh: cylinder(r, h), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, material: mat, cull: 'none' as const },
});
const solid = (r: number, h: number) => ({
  textureSheet: sheet,
  render: { mode: 'mesh' as const, mesh: cylinder(r, h), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});

// The curtain bands from the outside in: outline (a hair wider), fill, inner. Same birth times, lifetime and drift, so
// the copies of the three bands line up. Intro copies start the wall; loop copies keep it; in the outro nothing new
// starts and the last copies rise and burn away.
const RADIUS: Record<Band, number> = { outline: R + 0.025, fill: R, inner: R - 0.015 };
const rise = (b: Band) => ({
  ...at, space: 'world' as const, velocity: [0, 0.9, 0] as [number, number, number], lifetime: 0.5, maxParticles: 6,
  ...wall(RADIUS[b], H, `cut_${b}`),
});
const curtain: Emitter[] = BANDS.flatMap((b) => [
  { id: `${b}_in`, phase: 'intro' as const, ...rise(b), loop: true, rate: 8, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 0.85], [0.3, 1.04], [0.6, 1]] as [number, number][] },
  { id: `${b}_loop`, phase: 'loop' as const, ...rise(b), loop: true, rate: 8, bursts: [] },
]);

const emitters: Emitter[] = [
  // Low soft glow on the ground inside the wall: the blurry part of the defensive tier, the only additive layer.
  { id: 'glow_in', phase: 'intro', ...at, ...once(INTRO + 0.04), size: 2.9, sizeOverLifetime: POP, render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1 } },
  { id: 'glow', phase: 'loop', ...at, ...held, size: 2.9, render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1 } },
  { id: 'glow_out', phase: 'outro', ...at, ...once(END - LOOP_END), size: 2.9, sizeOverLifetime: SINK, render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1 } },
  // Intro: a hard ring snaps out along the ground as the wall comes up.
  {
    id: 'pop_ring', phase: 'intro', ...at, ...once(0.45), size: 2 * R + 0.5,
    sizeOverLifetime: [[0, 0.3], [0.35, 1.05], [1, 1.15]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  ...curtain,
  // The base band: short solid cylinder at the foot of the wall, the light boundary line, outlined below and above.
  { id: 'base_outline_in', phase: 'intro', ...at, ...once(INTRO + 0.04), sizeOverLifetime: POP, ...solid(R + 0.03, 0.2) },
  { id: 'base_outline', phase: 'loop', ...at, ...held, ...solid(R + 0.03, 0.2) },
  { id: 'base_outline_out', phase: 'outro', ...at, ...once(END - LOOP_END), sizeOverLifetime: SINK, ...solid(R + 0.03, 0.2) },
  { id: 'base_in', phase: 'intro', ...at, ...once(INTRO + 0.04), sizeOverLifetime: POP, ...solid(R + 0.01, 0.14) },
  { id: 'base', phase: 'loop', ...at, ...held, ...solid(R + 0.01, 0.14) },
  { id: 'base_out', phase: 'outro', ...at, ...once(END - LOOP_END), sizeOverLifetime: SINK, ...solid(R + 0.01, 0.14) },
  {
    // Flat rings rising along the curtain, a little narrower as they climb, stepping darker.
    id: 'rings', phase: 'loop', anchor: 'source', loop: true, rate: 2.4, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 0.9, speed: 0, size: 2 * R + 0.12, shape: { type: 'point' }, space: 'world', velocity: [0, 0.95, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.92]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, fire / holy: small embers popping up off the wall.
    id: 'fl_embers', phase: 'loop', anchor: 'source', loop: true, rate: 10, bursts: [], maxParticles: 12,
    lifetime: [0.6, 0.9], speed: 0, size: [0.05, 0.08], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0, 1.3, 0], noise: { strength: 0.5, frequency: 2, scrollSpeed: 1, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: four-point flakes drifting up and turning.
    id: 'fl_flakes', phase: 'loop', anchor: 'source', loop: true, rate: 8, bursts: [], maxParticles: 10,
    lifetime: [0.7, 0.9], speed: 0, size: [0.12, 0.16], rotation: [0, 90], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0, 0.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, dark / poison: lobed puffs rising off the wall.
    id: 'fl_smoke', phase: 'loop', anchor: 'source', loop: true, rate: 6, bursts: [], maxParticles: 8,
    lifetime: [0.8, 1], speed: 0, size: [0.26, 0.34], rotation: [0, 360], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0, 0.9, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, nature: crescent leaves tumbling up.
    id: 'fl_leaves', phase: 'loop', anchor: 'source', loop: true, rate: 7, bursts: [], maxParticles: 9,
    lifetime: [0.7, 0.9], speed: 0, size: [0.16, 0.2], rotation: [0, 360], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0.3, 0.9, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, poison / water: hard bubbles and droplets that pop at the end.
    id: 'fl_bubbles', phase: 'loop', anchor: 'source', loop: true, rate: 8, bursts: [], maxParticles: 10,
    lifetime: [0.6, 0.8], speed: 0, size: [0.1, 0.14], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0, 0.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.85, 1.1], [0.9, 1.35], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'zone/wall',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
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
  materials,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id] ?? e.colorOverLifetime })),
  rigView: 'elevated',
});
