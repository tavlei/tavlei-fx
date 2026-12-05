// cone/breath, toon (fire, ice, poison, water, wind): a channelled breath. Intro: a lobed puff pops at the mouth and the
// first billows shoot out; loop: a wide cone of lobed billows that grow and spread as they roll forward, so the plume
// widens with distance into a clear wedge. Bands run from a pale-hot plume at the mouth through a saturated mid band
// (the bulk of the cone) to a thin darker band at the far, cooling end; a sparse layer of embers (snowflakes, droplets,
// leaves by tint) streaks along the cone's edges, and greyed smoke puffs roll off the reach, lower in value and
// saturation than the stream. Outro: the stream stops and the last billows and a few smoke puffs drift off. Everything is
// alpha with hard masks, so it holds on the light background. Forward is local +X (aimed at `to`). Numbers are art,
// tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** sRGB hex mix: `t` = 0 gives `a`, 1 gives `b` (used to grey the smoke down). */
function mix(a: string, b: string, t: number): string {
  const c = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}
const GREY = '#6a6670';

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 2.75;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Forward speed of the stream (m/s) and the billows' life: the cone reaches about FWD * LIFE. */
const FWD = 2.15;
const LIFE = 0.64;
/** Billow growth: small at the mouth, about three times wider at the reach, shrinking out at the very end. */
const GROW: [number, number][] = [[0, 0.3], [0.12, 0.55], [0.75, 1.25], [0.9, 1.2], [1, 0]];

const look = (p: Palette): Record<string, Gradient> => ({
  smoke: bandsAt([[0, mix(p[1], GREY, 0.55), 0.85], [0.6, mix(p[0], GREY, 0.45), 0.7]]),
  outline: bandsAt([[0, p[1], 1]]),
  body: bandsAt([[0, p[3], 1], [0.16, p[2], 1], [0.9, p[1], 1]]),
  hot: bandsAt([[0, p[4], 1], [0.3, p[3], 1]]),
  core: bandsAt([[0, p[4], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 1]]),
  pop_back: bandsAt([[0, p[2], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  fade: bandsAt([[0, mix(p[1], GREY, 0.55), 0.8], [0.6, mix(p[0], GREY, 0.45), 0.6]]),
  fade_body: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const puff = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
/** One billow stream: random spread (sphere speed) on a forward drift, so the stream fans into a cone. */
const stream = (o: Partial<Emitter>) => ({
  phase: 'loop' as const, ...at, loop: true, bursts: [], rotation: [0, 360] as [number, number],
  shape: { type: 'sphere' as const, radius: 0.05 }, velocity: [FWD, 0, 0] as [number, number, number], render: puff, ...o,
});

// Draw order (one order, emitter order): smoke at the back, the dark outline billows, the body band, hot plume, core,
// embers on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Greyed smoke: born inside the stream, hidden until the far end, then rolling up off the reach and shrinking out.
    ...stream({}), id: 'smoke', maxParticles: 24, rate: 16,
    lifetime: [0.9, 1], speed: [0.3, 0.7], size: [0.5, 0.58], velocity: [FWD * 0.7, 0.5, 0],
    sizeOverLifetime: [[0, 0], [0.62, 0], [0.66, 0.9], [0.85, 1.1], [1, 0]],
  },
  {
    // Outline: the same billows a size up in the dark band, so every lobe has a thin dark edge.
    ...stream({}), id: 'outline', maxParticles: 48, rate: 52, bursts: [{ time: 0, count: 6 }],
    lifetime: [LIFE, LIFE + 0.04], speed: [0.72, 0.95], size: [0.48, 0.52], sizeOverLifetime: GROW,
  },
  {
    // Body: the bulk of the cone, saturated, warming from the hot band at the mouth and cooling at the reach.
    ...stream({}), id: 'body', maxParticles: 48, rate: 52, bursts: [{ time: 0, count: 6 }],
    lifetime: [LIFE - 0.04, LIFE], speed: [0.66, 0.88], size: [0.45, 0.49], sizeOverLifetime: GROW,
  },
  {
    // Hot plume: smaller pale billows in the first half of the cone.
    ...stream({}), id: 'hot', maxParticles: 30, rate: 50, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.36, 0.4], speed: [0.4, 0.65], size: [0.36, 0.4],
    sizeOverLifetime: [[0, 0.35], [0.2, 0.75], [0.7, 1.1], [1, 0]],
  },
  {
    // Core: the brightest value of the stream, a short near-white tongue at the mouth.
    ...stream({}), id: 'core', maxParticles: 20, rate: 46, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.2, 0.22], speed: [0.12, 0.3], size: [0.27, 0.3], shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.45], [0.25, 0.9], [0.7, 1], [1, 0]],
  },
  {
    // Embers riding the edges of the cone: fast, spread wide, short hard streaks.
    ...stream({}), id: 'embers', maxParticles: 14, rate: 14, rotation: undefined,
    lifetime: [0.42, 0.5], speed: [1.0, 1.3], size: [0.08, 0.1], velocity: [FWD * 1.15, 0.2, 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.7, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: one lobed puff at the mouth overshoots (scale pop) as the first billows leave.
    id: 'pop_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.24, speed: 0, size: 1.0, rotation: 20, shape: { type: 'point' }, velocity: [1.6, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff,
  },
  {
    id: 'pop', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.24, speed: 0, size: 0.76, rotation: 20, shape: { type: 'point' }, velocity: [1.6, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff,
  },
  {
    // Outro: the stream stops; a last few cooling billows and greyed smoke drift off forward and up, smoke last.
    id: 'fade_body', phase: 'outro', ...at, loop: false, maxParticles: 5, rate: 0, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.26, 0.32], speed: [0.4, 0.8], size: [0.6, 0.7], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.5 }, velocity: [2, 0.3, 0],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: puff,
  },
  {
    id: 'fade', phase: 'outro', ...at, loop: false, maxParticles: 4, rate: 0, bursts: [{ time: 0.04, count: 4 }],
    lifetime: [0.42, 0.5], speed: [0.2, 0.5], size: [0.5, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.4 }, velocity: [1.4, 0.6, 0],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0]], render: puff,
  },
];

export default defineEffect({
  id: 'cone/breath',
  style: 'toon',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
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
});
