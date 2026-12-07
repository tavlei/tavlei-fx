// weather/ash, realistic (fire; idle): ash falling through a fire-lit sky after a fire. Everything falls along one
// slanted, drifting direction (down and to the right) and is drawn out along it (motion-stretched), so the fall reads
// in every still frame. Depth, back to front: smoke banks (long, noise-broken, warm-lit haze drifting across the whole
// view) with a faint uneven warm glow from the fire below; a far sheet of small sharp specks (short streaks, slowest);
// a mid volume of curled tumbling flakes (code-drawn tumbling flake clip, lit through a luma ramp: charred body, a hot
// lit edge); a few big soft defocused near flakes (the same clip drawn small and blurred), the fastest layer. Embers,
// the only saturated accent: small hot cores drawn out into short streaks that cool from yellow-orange to dull red to
// grey ash, with a thin additive glow along the streak (never a round disc). Once per loop period a gust passes: a
// smoke bank and a swarm of flakes and specks blown hard sideways, swelling and dying away.
// Colours: warm-cast greys with a dark and a light tone in every layer, so the ash reads on dark and light ground alike.
// Loop: steady rates whose count per 4 s loop period is a whole number, gust bursts that repeat each period and die
// before it ends, so the loop has no seam. Intro: a prewarm burst of every layer (lives spread over a whole life).
// Outro: the ash keeps falling at the loop rate; the flakes in flight finish after it.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light (embers and the glow only). */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Ash greys with a warm cast (judgment): dark (reads on light ground), light (reads on dark ground). */
const ASH_D = '#3b3431';
const ASH_M = '#6a605a';
const ASH_L = '#b8aa9e';
/** Vertex colour is replaced by a material ramp; white keeps it readable. */
const W = '#ffffff';

/** Flake luma (texture value: body ~0.35-0.65, rim up to 1) -> charred body, warm grey, fire-lit edge. */
const FLAKE_RAMP: Gradient = [
  { t: 0, color: '#241d1a', a: 1 },
  { t: 0.35, color: '#4a3d36', a: 1 },
  { t: 0.55, color: '#857065', a: 1 },
  { t: 0.8, color: '#c99c76', a: 1 },
  { t: 1, color: '#ffd09a', a: 1 },
];
/** Near defocused flakes: softer, lighter warm greys (they sit closest to the fire light). */
const NEAR_RAMP: Gradient = [
  { t: 0, color: '#2a2220', a: 1 },
  { t: 0.5, color: '#7a6658', a: 1 },
  { t: 1, color: '#dcae86', a: 1 },
];
/** Smoke coverage -> colour: thin edges lit warm by the fire, denser cores a dark smoky brown. */
const SMOKE_RAMP: Gradient = [
  { t: 0, color: '#74503e', a: 1 },
  { t: 0.08, color: '#5e4436', a: 1 },
  { t: 0.18, color: '#4a3830', a: 1 },
  { t: 1, color: '#30261f', a: 1 },
];

const FLAKE = { file: 'textures/procedural/weather_ash_flakes.png' } as const;
const FLAKE_SOFT = { file: 'textures/procedural/weather_ash_flakes_soft.png' } as const;

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.4;
/** Fall direction (unit-ish): down and to the right; each depth falls along it at its own speed (m/s). */
const DIR: [number, number] = [0.36, -0.93];
const fall = (s: number, dx = 0): [number, number, number] => [DIR[0] * s + dx, DIR[1] * s, 0];
/** Slow, wide swirls: the fall drifts and eddies around the slant. */
const SWAY = { strength: 0.35, frequency: 0.3, scrollSpeed: 0.3, octaves: 2 as const };
/** Gust: start within the loop period (s) and its bursts `[offset s, flakes, specks]`; they finish just after the period ends, clear of the seam frames. */
const GUST_AT = 2.3;
const GUST: [number, number, number][] = [[0, 6, 14], [0.2, 14, 30], [0.4, 22, 44], [0.6, 18, 36], [0.8, 8, 18]];

/** Fade in at birth, hold, fade out at the end of life (no pop). */
const fade = (color: string, a: number, hold = 0.8): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.12, color, a }, { t: hold, color, a }, { t: 1, color, a: 0 },
];

const maxLife = (e: Emitter): number => (Array.isArray(e.lifetime) ? e.lifetime[1] : (e.lifetime as number));
/**
 * A loop layer, its intro copies and its outro copy (keeps falling at the loop rate). The intro copies are a prewarm:
 * bursts whose lifetimes cover the whole life in even buckets (particles of every age), so the density in the first
 * loop frames matches every later period.
 */
const BUCKETS = 4;
const both = (e: Emitter): Emitter[] => {
  const life = maxLife(e);
  const intro = Array.from({ length: BUCKETS }, (_, k): Emitter => {
    const lo = Math.max(INTRO + 0.15, (life * k) / BUCKETS), hi = Math.max(lo + 0.05, (life * (k + 1)) / BUCKETS);
    return { ...e, id: `${e.id}_in${k}`, phase: 'intro', rate: 0, lifetime: [lo, hi], bursts: [{ time: 0, count: Math.max(1, Math.round(e.rate * (hi - lo))) }] };
  });
  // The intro also keeps emitting at the loop rate, so no age gap opens between the prewarm and the loop.
  return [...intro, { ...e, id: `${e.id}_in`, phase: 'intro' }, { ...e, phase: 'loop' }, { ...e, id: `${e.id}_out`, phase: 'outro', loop: false }];
};

type L = Partial<Emitter> & Pick<Emitter, 'rate' | 'size' | 'shape' | 'colorOverLifetime' | 'velocity' | 'render'>;
const layer = (id: string, o: L): Emitter => ({
  id, anchor: 'source', loop: true, lifetime: [2.6, 3], speed: 0, bursts: [], space: 'world', noise: SWAY,
  maxParticles: Math.ceil(o.rate * 3.2) + 8, sizeOverLifetime: [[0, 1], [1, 0.9]], ...o,
});

/** Motion-stretched soft dots (specks, ember cores): length = size + speed * stretch. */
const streak = (stretch: number, blend: 'alpha' | 'additive' = 'alpha', intensity = 1) =>
  ({ mode: 'stretched' as const, stretch, texture: 'soft_circle' as const, blend, intensity });
/** Curled flakes: the tumbling clip, lit by the flake ramp, drawn out a little along the fall. */
const flakeR = (stretch: number, soft = false) =>
  ({ mode: 'stretched' as const, stretch, texture: soft ? FLAKE_SOFT : FLAKE, blend: 'alpha' as const, intensity: 1, material: soft ? 'flake_near' : 'flake' });
const tumble = (fps: number) => ({ cols: 8, rows: 8, mode: 'fps' as const, fps, startFrame: [0, 63] as [number, number] });
/** Smoke banks: long soft bands drawn out along their drift, broken by noise. */
const bank = (stretch: number) =>
  ({ mode: 'stretched' as const, stretch, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1, material: 'smoke', order: -1 });

const EMBER: Gradient = [
  { t: 0, color: F[4], a: 0 }, { t: 0.06, color: F[4], a: 1 }, { t: 0.18, color: F[3], a: 1 },
  { t: 0.4, color: F[2], a: 0.95 }, { t: 0.72, color: F[1], a: 0.85 }, { t: 0.88, color: ASH_M, a: 0.7 }, { t: 1, color: ASH_M, a: 0 },
];
const EMBER_GLOW: Gradient = [
  { t: 0, color: F[3], a: 0 }, { t: 0.08, color: F[3], a: 0.35 }, { t: 0.45, color: F[2], a: 0.22 },
  { t: 0.75, color: F[1], a: 0.1 }, { t: 1, color: F[0], a: 0 },
];

const layers: Emitter[] = [
  // Smoke banks: long warm-lit haze bands drifting across the whole view (farthest, drawn first).
  layer('smoke', {
    rate: 3, lifetime: [3.6, 4], size: [0.45, 0.7], shape: { type: 'circle', radius: 4.2 }, velocity: [0.7, -0.08, 0],
    noise: undefined, rotation: undefined, sizeOverLifetime: [[0, 0.8], [1, 1.2]],
    colorOverLifetime: [{ t: 0, color: W, a: 0 }, { t: 0.3, color: W, a: 0.17 }, { t: 0.7, color: W, a: 0.14 }, { t: 1, color: W, a: 0 }],
    render: bank(5.5),
  }),
  // Fire glow: a faint, uneven warm light from below, in drifting low patches (additive: lifts the dark sky warm).
  layer('glow', {
    rate: 2, lifetime: [3.6, 4], size: [0.7, 1], shape: { type: 'sphere', radius: 3.4 }, velocity: [0.5, 0.05, 0],
    noise: undefined, sizeOverLifetime: [[0, 0.9], [1, 1.1]],
    colorOverLifetime: [{ t: 0, color: F[1], a: 0 }, { t: 0.35, color: F[2], a: 0.03 }, { t: 0.7, color: F[1], a: 0.025 }, { t: 1, color: F[1], a: 0 }],
    render: { ...streak(4, 'additive', 1), material: 'glow', order: -1 },
  }),
  // Far sheet: small sharp specks, short streaks along the fall, a dark and a light tone.
  layer('far_dark', {
    rate: 95, lifetime: [1.6, 1.9], size: [0.03, 0.045], shape: { type: 'circle', radius: 4.4 }, velocity: fall(0.75),
    colorOverLifetime: fade(ASH_D, 0.85), render: streak(0.09),
  }),
  layer('far', {
    rate: 60, lifetime: [1.6, 1.9], size: [0.026, 0.04], shape: { type: 'circle', radius: 4.4 }, velocity: fall(0.75),
    colorOverLifetime: fade(ASH_L, 0.8), render: streak(0.09),
  }),
  // Mid: curled tumbling flakes with lit edges, falling faster, drawn out a little.
  layer('mid', {
    rate: 85, lifetime: [2, 2.4], size: [0.11, 0.19], shape: { type: 'sphere', radius: 3.9 }, velocity: fall(1.1),
    noise: { ...SWAY, strength: 0.5 }, colorOverLifetime: fade(W, 0.95), textureSheet: tumble(10), render: flakeR(0.07),
  }),
  // Near: a few big soft out-of-focus flakes, the fastest.
  layer('near', {
    rate: 5, lifetime: [1.4, 1.7], size: [0.4, 0.6], shape: { type: 'sphere', radius: 3.4 }, velocity: fall(1.8),
    colorOverLifetime: fade(W, 0.45), textureSheet: tumble(6), render: flakeR(0.12, true),
  }),
  // Embers: small hot cores drawn into short streaks, swirling a little more, cooling to grey.
  layer('ember_glow', {
    rate: 6, lifetime: [2.2, 2.6], size: [0.04, 0.05], shape: { type: 'sphere', radius: 3.4 }, velocity: fall(0.9, 0.2),
    noise: { ...SWAY, strength: 0.7, frequency: 0.5 }, colorOverLifetime: EMBER_GLOW, render: streak(0.28, 'additive', 1.4),
  }),
  layer('embers', {
    rate: 6, lifetime: [2.2, 2.6], size: [0.022, 0.03], shape: { type: 'sphere', radius: 3.4 }, velocity: fall(0.9, 0.2),
    noise: { ...SWAY, strength: 0.7, frequency: 0.5 }, colorOverLifetime: EMBER, render: streak(0.22, 'alpha', 1),
  }),
];

/** Gust: once per loop period a smoke bank and a swarm of flakes and specks blow through hard sideways. */
const GUST_V = fall(1.2, 2.4);
const gusts: Emitter[] = GUST.flatMap(([dt, n, s], i): Emitter[] => [
  { ...layer(`gust_flake_${i}`, {
    rate: 0, lifetime: [1.1, 1.3], size: [0.09, 0.16], shape: { type: 'sphere', radius: 3.6 }, velocity: GUST_V,
    colorOverLifetime: fade(W, 0.95, 0.7), textureSheet: tumble(18), render: flakeR(0.04),
  }), phase: 'loop', maxParticles: n + 2, bursts: [{ time: GUST_AT + dt, count: n }] },
  { ...layer(`gust_speck_${i}`, {
    rate: 0, lifetime: [0.9, 1.1], size: [0.026, 0.04], shape: { type: 'sphere', radius: 3.8 }, velocity: GUST_V,
    colorOverLifetime: fade(i % 2 ? ASH_L : ASH_D, 0.8, 0.7), render: streak(0.05),
  }), phase: 'loop', maxParticles: s + 2, bursts: [{ time: GUST_AT + dt, count: s }] },
  ...(i % 2 === 0 ? [{ ...layer(`gust_smoke_${i}`, {
    rate: 0, lifetime: [1.1, 1.3], size: [0.55, 0.75], shape: { type: 'sphere', radius: 3.4 }, velocity: [2.6, -0.3, 0],
    noise: undefined, sizeOverLifetime: [[0, 0.8], [1, 1.3]],
    colorOverLifetime: [{ t: 0, color: W, a: 0 }, { t: 0.3, color: W, a: 0.22 }, { t: 0.65, color: W, a: 0.16 }, { t: 1, color: W, a: 0 }],
    render: bank(1.4),
  }), phase: 'loop' as const, maxParticles: 4, bursts: [{ time: GUST_AT + dt, count: 2 }] }] : []),
]);

export default defineEffect({
  id: 'weather/ash',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // Flakes: the clip's value picks charred body to fire-lit edge.
    flake: { nodes: [{ node: 'ramp', input: 'luma', gradient: FLAKE_RAMP }, { node: 'soft', distance: 0.3 }] },
    flake_near: { nodes: [{ node: 'ramp', input: 'luma', gradient: NEAR_RAMP }, { node: 'soft', distance: 0.5 }] },
    // Fire glow: an uneven, warped light (no round disc).
    glow: { nodes: [
      { node: 'distortion', strength: 0.3, scale: 0.7, scroll: [0.2, 0] },
      { node: 'noise', scale: 1, scroll: [0.2, 0.05], octaves: 2, seed: 9 },
    ] },
    // Smoke banks: warped and noise-broken (no smooth sprite edge), coverage picks lit edge to dark core.
    smoke: { nodes: [
      { node: 'distortion', strength: 0.25, scale: 0.8, scroll: [0.25, 0] },
      { node: 'noise', scale: 1.2, scroll: [0.3, 0.05], octaves: 3, seed: 5 },
      { node: 'ramp', input: 'alpha', gradient: SMOKE_RAMP },
      { node: 'soft', distance: 1 },
    ] },
  },
  emitters: [...layers.flatMap(both), ...gusts].map((e) =>
    Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined)) as Emitter),
});
