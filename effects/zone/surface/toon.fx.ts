// zone/surface, toon (fire, ice, dark, holy, nature, poison, water): a coated patch of ground that is alive with its
// element: burning ground (frost spikes, shadow flames, holy light, sprouts, poison wisps, water spouts by tint). Intro:
// the coat spreads out from the centre past full size and the first tongues spring up; loop: a low, see-through stain on
// the ground (two lobed layers turned against each other, slowly swelling out of step, inside a thin boundary ring)
// carries a crowd of small flame tongues that spring up all over it, flicker and die at random, each a saturated tongue
// with a pale core, the brightest values of the effect; embers rise off it and a few greyed wisps drift up. Outro: the
// tongues stop, the last ones die down and the stain fades out in steps. Flat and wide with standing tongues, where
// zone/puddle is a liquid pool with bubbles. Defensive tier. All alpha. Elevated rig view. Numbers are art, tuned by eye
// on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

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
/** sRGB hex mix: `t` = 0 gives `a`, 1 gives `b` (used to grey the wisps down). */
function mix(a: string, b: string, t: number): string {
  const c = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}
const GREY = '#7a7680';

const INTRO = 0.3;
const PERIOD = 2;
const LOOP_END = INTRO + PERIOD;
const OUT = 0.5;
const END = LOOP_END + OUT;
/** Patch radius (m). */
const R = 1.55;
/** Stain layers: one particle per loop cycle, living a few frames into the next (same size at both ends: no seam). */
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05 };
const WOB_A: [number, number][] = [[0, 1], [0.25, 1.04], [0.5, 1], [0.75, 0.965], [1, 1]];
const WOB_B: [number, number][] = [[0, 1], [0.25, 0.965], [0.5, 1], [0.75, 1.04], [1, 1]];
/** A tongue springs up past full height, flickers, then dies down. */
/** Seeds (never drawn) slide out from the centre along RAYS fixed ground directions at SEED_V and die after a random
 * time, so each tongue starts at a random distance along a ray, jittered sideways by a small random speed: a spread of
 * spots in the ground plane. (A circle shape would scatter them in the vertical XY plane.) */
const RAYS = 8;
const SEED_V = 4.6;
const SEED_LIFE: [number, number] = [0.05, (R * 0.86) / SEED_V];
const TONGUE_LIFE = 0.45;
const TONGUE: [number, number][] = [[0, 0.2], [0.18, 1.15], [0.35, 0.9], [0.55, 1.05], [0.8, 0.85], [1, 0]];
/** Outro: a layer fades in steps over this alpha ladder. */
const fadeOut = (color: string, a: number): Gradient => bandsAt([[0, color, a], [0.5, color, a * 0.6], [0.8, color, a * 0.3]]);

const look = (p: Palette): Record<string, Gradient> => ({
  stain_a: bandsAt([[0, p[1], 0.07]]),
  stain_b: bandsAt([[0, p[1], 0.07]]),
  heat: bandsAt([[0, p[2], 0.06]]),
  ...Object.fromEntries(Array.from({ length: RAYS }, (_, k) => [[`seeds_${k}`, bandsAt([[0, p[2], 0]])], [`seeds_in_${k}`, bandsAt([[0, p[2], 0]])]]).flat()),
  edge: bandsAt([[0, p[2], 0.85]]),
  wisps: bandsAt([[0, mix(p[1], GREY, 0.65), 0.6], [0.5, mix(p[0], GREY, 0.6), 0.45]]),
  tongues: bandsAt([[0, p[2], 1], [0.8, p[1], 1]]),
  tongue_core: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  spread: bandsAt([[0, p[2], 0.3], [0.6, p[1], 0.15]]),
  spread_edge: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  out_stain: fadeOut(p[1], 0.07),
  out_edge: fadeOut(p[2], 0.85),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });
const lobes = { mode: 'horizontal' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ring = (inner: number, outer: number) => ({
  size: 1, textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 72 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** A tongue: the blade streak turned head down, so it stands as a teardrop flame (round base, pointed tip up). */
const tongue = { mode: 'billboard' as const, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 };

/** Seed stream `k`: one ray (rates differ a little per ray, so the rays do not fire in step); intro seeds start the
 * tongues before the loop. */
const seeds = (id: string, phase: 'intro' | 'loop', k: number): Omit<Emitter, 'colorOverLifetime'> => {
  const a = ((360 / RAYS) * k + 11) * (Math.PI / 180);
  return {
    id, phase, anchor: 'source', space: 'world', loop: phase === 'loop', rate: phase === 'loop' ? (30 / RAYS) * (0.8 + (0.4 * k) / (RAYS - 1)) : 0,
    bursts: [{ time: phase === 'loop' ? 0 : 0.08, count: 1 }], maxParticles: 6, lifetime: SEED_LIFE, speed: [0.3, 0.7], size: 0.01,
    shape: { type: 'sphere', radius: 0.01 }, velocity: [SEED_V * Math.cos(a), 0, SEED_V * Math.sin(a)],
    sizeOverLifetime: [[0, 0], [1, 0]], render: tongue,
    subEmitters: [
      { trigger: 'death', emitter: 'tongues' }, { trigger: 'death', emitter: 'tongue_core' },
      ...(phase === 'loop' ? [{ trigger: 'death' as const, emitter: 'embers' }] : []),
    ],
  };
};

// Draw order (one order, emitter order): the stain and its edge, wisps, seeds (never drawn), tongues, their pale
// cores, embers.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  { id: 'stain_a', phase: 'loop', ...at, ...cycle, size: R * 2.1, rotation: 10, sizeOverLifetime: WOB_A, render: lobes },
  { id: 'stain_b', phase: 'loop', ...at, ...cycle, size: R * 2.05, rotation: 36, sizeOverLifetime: WOB_B, render: lobes },
  { id: 'heat', phase: 'loop', ...at, ...cycle, size: R * 1.4, rotation: 60, sizeOverLifetime: WOB_B, render: lobes },
  { id: 'edge', phase: 'loop', ...at, ...cycle, sizeOverLifetime: [[0, 1], [1, 1]], ...ring(R - 0.05, R) },
  {
    // Greyed wisps drifting up off the patch (lower value and saturation than the tongues).
    id: 'wisps', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 5, bursts: [{ time: 0, count: 2 }],
    maxParticles: 8, lifetime: [0.8, 1], speed: [0.1, 0.3], size: [0.4, 0.5], rotation: [0, 360], shape: { type: 'sphere', radius: R * 0.55 },
    velocity: [0, 0.9, 0], sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.75, 1.05], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  ...Array.from({ length: RAYS }, (_, k) => seeds(`seeds_${k}`, 'loop', k)),
  ...Array.from({ length: RAYS }, (_, k) => seeds(`seeds_in_${k}`, 'intro', k)),
  {
    // Tongues: small flames springing up where a seed landed, flickering and dying down.
    id: 'tongues', sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 24, lifetime: TONGUE_LIFE, speed: 0, size: 0.6, rotation: -90, shape: { type: 'point' },
    velocity: [0, 0.3, 0], sizeOverLifetime: TONGUE, render: tongue,
  },
  {
    // ...with a pale core, the brightest value.
    id: 'tongue_core', sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 24, lifetime: TONGUE_LIFE, speed: 0, size: 0.34, rotation: -90, shape: { type: 'point' },
    velocity: [0, 0.3, 0], sizeOverLifetime: TONGUE, render: tongue,
  },
  {
    // An ember leaves each tongue and rises.
    id: 'embers', sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0.12, count: 1 }],
    maxParticles: 24, lifetime: [0.55, 0.7], speed: [0.1, 0.3], size: [0.1, 0.13], rotation: [-30, 30], shape: { type: 'point' },
    velocity: [0, 1.5, 0], sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the coat spreads from the centre past full size, its edge snapping out with it.
    id: 'spread', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03, size: R * 2.1, rotation: 10,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.08], [0.85, 0.98], [1, 1]], render: lobes,
  },
  {
    id: 'spread_edge', phase: 'intro', ...at, ...once(), lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.08], [0.85, 0.98], [1, 1]], ...ring(R - 0.07, R),
  },
  // Outro: the stain and its edge fade out in steps (the last tongues die down on their own).
  { id: 'out_stain', phase: 'outro', ...at, ...once(), lifetime: OUT, size: R * 2.1, rotation: 10, sizeOverLifetime: [[0, 1], [1, 0.9]], render: lobes },
  { id: 'out_edge', phase: 'outro', ...at, ...once(), lifetime: OUT, sizeOverLifetime: [[0, 1], [1, 0.95]], ...ring(R - 0.05, R) },
];

export default defineEffect({
  id: 'zone/surface',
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
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
});
