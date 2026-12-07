// zone/wall, toon: a ring-shaped wall of the element standing on the ground (defensive intensity: medium size, hard
// edges throughout). Loop: a banded curtain of upward flame licks (copies of a short cylinder rise and are eaten into
// tall tongues by a fine scrolling noise: dark outline, mid band, light band, and a pale core band low on the wall)
// stands on a near-white-warm base band, the brightest value, round a faint two-band floor disc; the element's flavour
// layer drifts up off the wall (fire embers, ice flakes, dark smoke, holy twinkles, nature leaves, poison bubbles, water
// droplets). Rework (critic round 3): the wall is already standing on frame 1 (a one-frame intro seeds curtain copies at
// their steady-state ages and heights, through carriers), and it still stands on frame 12 (the outro keeps the curtain
// cadence going, then the last copies burn away and the base shrinks out after the last sampled frame), so f12 -> f1
// does not jump. Critic round 2 (rework-b-toon-2): a coarser noise that repeats only 3 times round the wall (tongue
// heights and gaps vary, no crown), 70 copies per loop (small copy-to-copy steps: smooth edges, no stair steps), a uv
// wobble that climbs the wall once per loop (the tips lick up and down, seamless) and a thin base band. Light-background read: alpha-blended bands with the element's darkest stop as the outline; no additive
// layers. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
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

/** A one-frame intro that only seeds the curtain; the loop period is LOOP_END - INTRO. */
const INTRO = 0.02;
const LOOP_END = 2.92;
const END = 3.32;
/** Wall radius and height (m). */
const R = 1.15;
const H = 0.46;

/** Curtain bands: copies of one short cylinder rise off the ground and are eaten by the same scrolling noise as they
 * go (dissolve threshold climbs over age), so the lower wall is solid and the top breaks into lobed tongues. A lower
 * threshold is a bigger band: outline outside, light inner band inside. */
const CUTS = { outline: [0.14, 0.84], fill: [0.22, 0.87], inner: [0.42, 0.92], core: [0.64, 0.97] } as const;
type Band = keyof typeof CUTS;
const BANDS: Band[] = ['outline', 'fill', 'inner', 'core'];
/** Critic round 2 (rework-b-toon-2): the value noise tiles every 1 unit of its input, and the old scale 7 repeated the
 * same tongues 7 times round the wall (a crown). Scale 3 with a second octave puts several tongues of different heights
 * and gaps into each repeat; its cells are about twice the old size, so the copies' steps (RISE * COPY_STEP) are a third
 * of a cell and the threshold edges read as smooth curves, not stair steps. The motion comes from `wobble`, a fine uv
 * distortion that climbs the wall exactly one noise period per loop period (so the loop stays seamless) and lifts and
 * drops the tongue tips as it passes. */
const PERIOD = LOOP_END - INTRO;
const wobble = { node: 'distortion' as const, strength: 0.02, scale: 12.4, scroll: [0, -1 / PERIOD] as [number, number] };
const noise = { node: 'noise' as const, scale: 3, scroll: [0, 0] as [number, number], octaves: 2 as const, seed: 3 };
/** Curtain copy life and rise speed; the seeds stand in for copies already this old when the loop starts. */
const CURTAIN_LIFE = 0.5;
const RISE = 1;
/** 70 copies per loop period (a whole number, so the seam frames match); short steps keep the copy-to-copy offset of
 * the noise small (smooth edges, no ledges). */
const COPY_STEP = (LOOP_END - INTRO) / 70;
const SEED_LIFE = 0.04;
const SEED_AGES = Array.from({ length: 11 }, (_, i) => i + 1).map((k) => SEED_LIFE + k * COPY_STEP);
const cut = (b: Band, age = 0) => {
  const [from, to] = CUTS[b];
  return { nodes: [wobble, noise, { node: 'dissolve' as const, from: from + ((to - from) * age) / CURTAIN_LIFE, to, edge: 0, edgeColor: '#000000' }] };
};
const materials: Record<string, MaterialStack> = Object.fromEntries(
  BANDS.flatMap((b) => [[`cut_${b}`, cut(b)], ...SEED_AGES.map((a, k) => [`cut_${b}_s${k}`, cut(b, a)])]),
);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const band: Record<Band, Gradient> = {
    outline: flatC(p[0], 1),
    fill: flatC(p[1], 1),
    inner: flatC(p[2], 1),
    core: flatC(p[3], 1),
  };
  const g: Record<string, Gradient> = {
    // Rework: a faint warm floor (the dark translucent floor went grey and muddy on the light background).
    // Two held loop copies are always up, so the single outro copy carries their summed coverage, 1 - (1 - a)^2.
    floor: flatC(p[2], 0.22),
    floor_out: flatC(p[2], 0.39),
    floor_core: flatC(p[3], 0.3),
    floor_core_out: flatC(p[3], 0.51),
    base_outline: flatC(p[0], 0.95),
    base: flatC(p[4], 1),
    fl_embers: only(el, ['fire', 'holy'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
    fl_flakes: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 0.8]])),
    fl_smoke: only(el, ['dark', 'poison'], bandsAt([[0, p[1], 0.85], [0.45, p[0], 0.7], [0.8, p[0], 0.35]])),
    fl_leaves: only(el, ['nature'], bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 0.9]])),
    fl_bubbles: only(el, ['poison', 'water'], bandsAt([[0, p[3], 1], [0.5, p[2], 0.9], [0.85, p[1], 0.6]])),
  };
  for (const b of BANDS) {
    for (const s of ['loop', 'out']) g[`${b}_${s}`] = band[b];
    SEED_AGES.forEach((_, k) => (g[`${b}_s${k}`] = band[b]));
  }
  g.base_outline_out = g.base_outline!;
  g.base_out = g.base!;
  g.fl_embers_seed = g.fl_embers!;
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

const cylinder = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: r, height: h, segments: 40 });
/** One thin middle row of the `disc` mask, held (fps ~0): opaque all the way round but a slit at the uv seam, and the
 * noise uvs span 1/31 of the height, so noise cells are about twice as tall as wide: steep tongue sides, where the
 * copies' small vertical offsets do not show as ledges. */
const sheet = { cols: 1, rows: 31, mode: 'fps' as const, fps: 0.0001, startFrame: 15 };
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, speed: 0, size: 1, colorOverLifetime: [] };
const once = (lifetime: number) => ({ loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime });
/** Loop copies: short-lived identical copies, 20 per second (50 per 2.5 s loop period, so both seam frames match). */
const held = { loop: true, rate: 20, bursts: [{ time: 0, count: 1 }], maxParticles: 3, lifetime: 0.1 };
/** Outro: held as long as the loop, past the last sampled frame (END * 23 / 24), then shrinks away. */
const OUT_LIFE = END - LOOP_END + 0.2;
const SHRINK: [number, number][] = [[0, 1], [0.6, 1], [0.7, 1.04], [1, 0]];

const wall = (r: number, h: number, mat: string) => ({
  textureSheet: sheet,
  // Draw order (rework): floor, then the curtain, then the base band over the curtain's foot, then the flavour layer.
  render: { mode: 'mesh' as const, mesh: cylinder(r, h), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, material: mat, cull: 'none' as const, order: -3 },
});
const solid = (r: number, h: number, order: number) => ({
  textureSheet: sheet,
  render: { mode: 'mesh' as const, mesh: cylinder(r, h), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order },
});

// The curtain bands from the outside in: outline (a hair wider), fill, inner, core. Same birth times, lifetime and
// drift, so the copies of the bands line up. Loop copies keep the wall; the intro seeds copies at the ages a running
// loop would have; the outro keeps the cadence for a few more copies, then the last ones rise and burn away.
const RADIUS: Record<Band, number> = { outline: R + 0.025, fill: R, inner: R - 0.012, core: R - 0.022 };
const rise = (b: Band, mat = `cut_${b}`) => ({
  ...at, space: 'world' as const, velocity: [0, RISE, 0] as [number, number, number], lifetime: CURTAIN_LIFE, maxParticles: 14,
  ...wall(RADIUS[b], H, mat),
});
const OUT_COPIES = Array.from({ length: 12 }, (_, k) => k).map((k) => ({ time: k * COPY_STEP, count: 1 }));
const curtain: Emitter[] = BANDS.flatMap((b) => [
  { id: `${b}_loop`, phase: 'loop' as const, ...rise(b), loop: true, rate: 1 / COPY_STEP, bursts: [{ time: 0, count: 1 }] },
  { id: `${b}_out`, phase: 'outro' as const, ...rise(b), loop: false, rate: 0, bursts: OUT_COPIES },
  ...SEED_AGES.map((a, k): Emitter => ({
    id: `${b}_s${k}`, sub: true, ...rise(b, `cut_${b}_s${k}`), loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: CURTAIN_LIFE - a, maxParticles: 1,
  })),
]);
/** Seed carriers: unseen points that rise to where a copy of age `a` would be and fire its band copies there. */
const seeds: Emitter[] = SEED_AGES.map((a, k) => ({
  id: `curtain_seed${k}`, phase: 'intro', anchor: 'source', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: SEED_LIFE, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world', velocity: carry([0, RISE * a, 0] as Vec3, SEED_LIFE),
  colorOverLifetime: [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }],
  subEmitters: BANDS.map((b) => ({ trigger: 'death' as const, emitter: `${b}_s${k}` })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
}));

const emitters: Emitter[] = [
  // The floor inside the wall: two flat hard-edged discs (warm outer band, lighter inner band), faint alpha.
  ...(['floor', 'floor_core'] as const).flatMap((id): Emitter[] => {
    const size = id === 'floor' ? 2.25 : 1.4;
    const render = { mode: 'horizontal' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: id === 'floor' ? -5 : -4 };
    return [
      { id, phase: 'loop', ...at, ...held, size, render },
      { id: `${id}_out`, phase: 'outro', ...at, ...once(OUT_LIFE), size, sizeOverLifetime: SHRINK, render },
    ];
  }),
  ...seeds,
  ...curtain,
  // The base band: short solid cylinder at the foot of the wall, the near-white-warm boundary, outlined below and above.
  { id: 'base_outline', phase: 'loop', ...at, ...held, ...solid(R + 0.03, 0.11, -1) },
  { id: 'base_outline_out', phase: 'outro', ...at, ...once(OUT_LIFE), sizeOverLifetime: SHRINK, ...solid(R + 0.03, 0.11, -1) },
  { id: 'base', phase: 'loop', ...at, ...held, ...solid(R + 0.01, 0.06, 0) },
  { id: 'base_out', phase: 'outro', ...at, ...once(OUT_LIFE), sizeOverLifetime: SHRINK, ...solid(R + 0.01, 0.06, 0) },
  {
    // Flavour, fire / holy, seed: embers already in flight when the wall starts (random heights and remaining lives).
    id: 'fl_embers_seed', phase: 'intro', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 14 }], maxParticles: 14,
    lifetime: [0.15, 0.75], speed: 0, size: [0.08, 0.13], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0, 1.15, 0], noise: { strength: 0.5, frequency: 2, scrollSpeed: 1, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, fire / holy: small embers popping up off the wall.
    id: 'fl_embers', phase: 'loop', anchor: 'source', loop: true, rate: 22, bursts: [], maxParticles: 24,
    lifetime: [0.6, 0.9], speed: 0, size: [0.08, 0.13], shape: { type: 'sphere', radius: R }, space: 'world',
    velocity: [0, 1.15, 0], noise: { strength: 0.5, frequency: 2, scrollSpeed: 1, octaves: 1 }, colorOverLifetime: [],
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
