// weather/ash, realistic (fire; idle): ash falling through a fire-lit sky after a fire. Everything falls along one
// slanted, drifting direction (down and to the right) and is drawn out along it (motion-stretched), so the fall reads
// in every still frame. Depth, back to front: soft haze (noise-broken, warm-lit smoke patches, randomly turned,
// panning slowly) with a faint uneven warm glow from the fire below; a far sheet of faint small specks (value falls with
// depth); mid flakes in light grey and warm grey-brown, soft and sharp, sizes spread wide, rocking in small eddies and
// flickering as they flip (code-drawn tumbling clip: the face toward the light is lighter than the back); a few charred
// dark flakes, larger and nearer; a few big soft defocused near flakes, the fastest layer. Embers,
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
const ASH_M = '#6a605a';
const ASH_L = '#b8aa9e';
/** Vertex colour is replaced by a material ramp; white keeps it readable. */
const W = '#ffffff';

/**
 * Flake luma (texture value: back face ~0.3, face to the light ~0.8, so it flickers as the flake flips) -> tone. Three
 * tones of ash: most flakes light grey or warm grey-brown, a few charred dark ones (near the camera only).
 */
const FLAKE_LIGHT: Gradient = [
  { t: 0, color: '#5f5751', a: 1 },
  { t: 0.45, color: '#968b83', a: 1 },
  { t: 0.8, color: '#cbc0b5', a: 1 },
  { t: 1, color: '#eadccd', a: 1 },
];
const FLAKE_MID: Gradient = [
  { t: 0, color: '#3a302b', a: 1 },
  { t: 0.45, color: '#6b5d54', a: 1 },
  { t: 0.8, color: '#a08a7a', a: 1 },
  { t: 1, color: '#d6ad88', a: 1 },
];
const FLAKE_DARK: Gradient = [
  { t: 0, color: '#1a1513', a: 1 },
  { t: 0.5, color: '#2f2723', a: 1 },
  { t: 0.85, color: '#55463d', a: 1 },
  { t: 1, color: '#9a6a48', a: 1 },
];
/** Near defocused flakes: softer, lighter warm greys (they sit closest to the fire light). */
const NEAR_RAMP: Gradient = [
  { t: 0, color: '#2a2220', a: 1 },
  { t: 0.5, color: '#7a6658', a: 1 },
  { t: 1, color: '#dcae86', a: 1 },
];
/** Haze coverage -> colour: thin edges lit warm by the fire, denser patches a smoky grey-brown. */
const SMOKE_RAMP: Gradient = [
  { t: 0, color: '#6e5444', a: 1 },
  { t: 0.1, color: '#5c4a3f', a: 1 },
  { t: 0.3, color: '#4c4039', a: 1 },
  { t: 1, color: '#3a322e', a: 1 },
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
const flakeR = (stretch: number, material: string, soft = false) =>
  ({ mode: 'stretched' as const, stretch, texture: soft ? FLAKE_SOFT : FLAKE, blend: 'alpha' as const, intensity: 1, material });
const tumble = (fps: number) => ({ cols: 8, rows: 8, mode: 'fps' as const, fps, startFrame: [0, 63] as [number, number] });
/** Flutter: flakes rock sideways in quicker small eddies on top of the slow sway. */
const FLUTTER = { strength: 0.9, frequency: 0.9, scrollSpeed: 0.6, octaves: 2 as const };
/** Haze: big, round-less patches of noise-broken smoke, randomly turned, panning slowly across the view. */
const haze = () =>
  ({ mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1, material: 'smoke', order: -1 });

const EMBER: Gradient = [
  { t: 0, color: F[4], a: 0 }, { t: 0.06, color: F[4], a: 1 }, { t: 0.18, color: F[3], a: 1 },
  { t: 0.4, color: F[2], a: 0.95 }, { t: 0.72, color: F[1], a: 0.85 }, { t: 0.88, color: ASH_M, a: 0.7 }, { t: 1, color: ASH_M, a: 0 },
];
const EMBER_GLOW: Gradient = [
  { t: 0, color: F[3], a: 0 }, { t: 0.08, color: F[3], a: 0.35 }, { t: 0.45, color: F[2], a: 0.22 },
  { t: 0.75, color: F[1], a: 0.1 }, { t: 1, color: F[0], a: 0 },
];

const layers: Emitter[] = [
  // Haze: big slow-panning patches of warm-lit smoke behind everything (farthest, drawn first).
  layer('smoke', {
    rate: 6, lifetime: [3.6, 4], size: [0.9, 1.3], shape: { type: 'circle', radius: 3 }, velocity: [0.35, -0.04, 0],
    noise: undefined, rotation: [0, 360], sizeOverLifetime: [[0, 0.85], [1, 1.15]],
    colorOverLifetime: [{ t: 0, color: W, a: 0 }, { t: 0.35, color: W, a: 0.12 }, { t: 0.65, color: W, a: 0.11 }, { t: 1, color: W, a: 0 }],
    render: haze(),
  }),
  // Fire glow: a faint, uneven warm light from below, in drifting low patches (additive: lifts the dark sky warm).
  layer('glow', {
    rate: 2, lifetime: [3.6, 4], size: [1, 1.4], shape: { type: 'sphere', radius: 3 }, velocity: [0.35, 0.03, 0],
    noise: undefined, rotation: [0, 360], sizeOverLifetime: [[0, 0.9], [1, 1.1]],
    colorOverLifetime: [{ t: 0, color: F[1], a: 0 }, { t: 0.35, color: F[2], a: 0.03 }, { t: 0.7, color: F[1], a: 0.025 }, { t: 1, color: F[1], a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -1 },
  }),
  // Far sheet: small sharp specks, short streaks along the fall, a dark and a light tone.
  // Far: faint small specks (value falls with depth), a mid-grey and a light tone.
  layer('far_dark', {
    rate: 70, lifetime: [1.6, 1.9], size: [0.022, 0.04], shape: { type: 'circle', radius: 4.4 }, velocity: fall(0.75),
    colorOverLifetime: fade(ASH_M, 0.5), render: streak(0.09),
  }),
  layer('far', {
    rate: 60, lifetime: [1.6, 1.9], size: [0.02, 0.036], shape: { type: 'circle', radius: 4.4 }, velocity: fall(0.75),
    colorOverLifetime: fade(ASH_L, 0.55), render: streak(0.09),
  }),
  // Mid-far: small soft flakes in light ash, half transparent.
  layer('mid_soft', {
    rate: 30, lifetime: [2, 2.4], size: [0.08, 0.16], shape: { type: 'sphere', radius: 4 }, velocity: fall(0.95),
    noise: FLUTTER, colorOverLifetime: fade(W, 0.55), textureSheet: tumble(13), render: flakeR(0.05, 'flake_light', true),
  }),
  // Mid: curled tumbling flakes, light grey and warm grey-brown, sizes spread wide, rocking as they fall.
  layer('mid', {
    rate: 45, lifetime: [2, 2.4], size: [0.06, 0.2], shape: { type: 'sphere', radius: 3.9 }, velocity: fall(1.1),
    noise: FLUTTER, colorOverLifetime: fade(W, 0.85), textureSheet: tumble(15), render: flakeR(0.05, 'flake_light'),
  }),
  layer('mid_warm', {
    rate: 35, lifetime: [2, 2.4], size: [0.07, 0.18], shape: { type: 'sphere', radius: 3.9 }, velocity: fall(1.15),
    noise: FLUTTER, colorOverLifetime: fade(W, 0.85), textureSheet: tumble(12), render: flakeR(0.05, 'flake_mid'),
  }),
  // A few charred dark flakes, larger, nearer (only these are dark).
  layer('dark', {
    rate: 6, lifetime: [1.6, 1.9], size: [0.16, 0.26], shape: { type: 'sphere', radius: 3.4 }, velocity: fall(1.5),
    noise: FLUTTER, colorOverLifetime: fade(W, 0.9), textureSheet: tumble(11), render: flakeR(0.06, 'flake_dark'),
  }),
  // Near: a few big soft out-of-focus flakes, the fastest.
  layer('near', {
    rate: 6, lifetime: [1.4, 1.7], size: [0.3, 0.44], shape: { type: 'sphere', radius: 3.4 }, velocity: fall(1.8),
    colorOverLifetime: fade(W, 0.45), textureSheet: tumble(8), render: flakeR(0.12, 'flake_near', true),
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
    colorOverLifetime: fade(W, 0.9, 0.7), textureSheet: tumble(18), render: flakeR(0.04, i % 2 ? 'flake_mid' : 'flake_light'),
  }), phase: 'loop', maxParticles: n + 2, bursts: [{ time: GUST_AT + dt, count: n }] },
  { ...layer(`gust_speck_${i}`, {
    rate: 0, lifetime: [0.9, 1.1], size: [0.026, 0.04], shape: { type: 'sphere', radius: 3.8 }, velocity: GUST_V,
    colorOverLifetime: fade(i % 2 ? ASH_L : ASH_M, 0.7, 0.7), render: streak(0.05),
  }), phase: 'loop', maxParticles: s + 2, bursts: [{ time: GUST_AT + dt, count: s }] },
  ...(i % 2 === 0 ? [{ ...layer(`gust_smoke_${i}`, {
    rate: 0, lifetime: [1.1, 1.3], size: [1.1, 1.5], shape: { type: 'sphere', radius: 3 }, velocity: [2.4, -0.3, 0],
    noise: undefined, rotation: [0, 360], sizeOverLifetime: [[0, 0.8], [1, 1.3]],
    colorOverLifetime: [{ t: 0, color: W, a: 0 }, { t: 0.3, color: W, a: 0.16 }, { t: 0.65, color: W, a: 0.12 }, { t: 1, color: W, a: 0 }],
    render: haze(),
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
    flake_light: { nodes: [{ node: 'ramp', input: 'luma', gradient: FLAKE_LIGHT }, { node: 'soft', distance: 0.3 }] },
    flake_mid: { nodes: [{ node: 'ramp', input: 'luma', gradient: FLAKE_MID }, { node: 'soft', distance: 0.3 }] },
    flake_dark: { nodes: [{ node: 'ramp', input: 'luma', gradient: FLAKE_DARK }, { node: 'soft', distance: 0.3 }] },
    flake_near: { nodes: [{ node: 'ramp', input: 'luma', gradient: NEAR_RAMP }, { node: 'soft', distance: 0.5 }] },
    // Fire glow: an uneven, warped light (no round disc).
    glow: { nodes: [
      { node: 'distortion', strength: 0.3, scale: 0.7, scroll: [0.2, 0] },
      { node: 'noise', scale: 1, scroll: [0.2, 0.05], octaves: 2, seed: 9 },
    ] },
    // Haze: strongly warped, noise-broken patches (no sprite edge, no band), the noise panning slowly.
    smoke: { nodes: [
      { node: 'distortion', strength: 0.45, scale: 0.6, scroll: [0.06, 0.02] },
      { node: 'noise', scale: 1.6, scroll: [0.08, 0.03], octaves: 4, seed: 5 },
      { node: 'ramp', input: 'alpha', gradient: SMOKE_RAMP },
      { node: 'soft', distance: 1 },
    ] },
  },
  emitters: [...layers.flatMap(both), ...gusts].map((e) =>
    Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined)) as Emitter),
});
