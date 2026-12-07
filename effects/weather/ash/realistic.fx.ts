// weather/ash, realistic (fire; idle): ash falling over the whole view after a fire. Four depths: a falling-ash veil
// (big soft grey haze drifts across the whole frame, never only the middle) that gives the air its depth; a far sheet of fine specks; a mid volume of curled flakes (a code-drawn tumbling flake clip: torn outline,
// lit side, light rim, dark crease) that sway and tumble; and a few big near flakes. Rare embers, the only warm accent,
// glow orange with a soft halo and cool through red to grey ash as they fall. Once per loop period a gust passes: a
// swirl of flakes blown sideways, swelling and dying away, so the fall changes in time.
// Colours: warm-cast greys, a dark and a light tone in every layer, so the ash reads on dark and light ground alike.
// Loop: steady rates whose count per 4 s loop period is a whole number, gust bursts that repeat each period and die
// before it ends, so the loop has no seam. Intro: a prewarm burst of every layer (fading in). Outro: the ash keeps
// falling at the loop rate; the flakes in flight finish after it.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light (embers only). */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Ash greys with a warm cast (judgment): dark (reads on light ground), mid, light (reads on dark ground). */
const ASH_D = '#3b3431';
const ASH_M = '#6a605a';
const ASH_L = '#c4bab2';
/** Veil haze: a mid warm grey that shows as a haze on both grounds. */
const VEIL = '#7a706a';

/** The code-drawn tumbling ash flake clip (tools/textures/procedural/weather_ash_flakes.py). */
const FLAKE = { file: 'textures/procedural/weather_ash_flakes.png' } as const;

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.4;
/** Slow fall with a light breeze to the right (m/s). */
const FALL: [number, number, number] = [0.15, -0.45, 0];
/** Slow, wide swirls: the flakes drift and eddy instead of falling in straight lines. */
const SWAY = { strength: 0.6, frequency: 0.35, scrollSpeed: 0.35, octaves: 2 as const };
/** Gust: start within the loop period (s) and its bursts `[offset s, count]`; gone before the period ends. */
const GUST_AT = 0.7;
const GUST: [number, number][] = [[0, 10], [0.25, 22], [0.5, 30], [0.75, 24], [1.0, 12]];

/** Fade in at birth, hold, fade out at the end of life (no pop). */
const fade = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.15, color, a }, { t: 0.8, color, a }, { t: 1, color, a: 0 },
];

/** Longest life of a layer (s). */
const maxLife = (e: Emitter): number => (Array.isArray(e.lifetime) ? e.lifetime[1] : (e.lifetime as number));
const minLife = (e: Emitter): number => (Array.isArray(e.lifetime) ? e.lifetime[0] : (e.lifetime as number));
/**
 * A loop layer, its intro copy and its outro copy (keeps falling at the loop rate). The intro copy is a prewarm: a
 * burst of as many particles as the loop keeps alive, with lives spread from half a life to a full life, so they
 * die off evenly (like particles of every age) and the density at mid-loop matches every later period.
 */
const both = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_in`, phase: 'intro', lifetime: [Math.max(INTRO + 0.1, minLife(e) / 2), maxLife(e)], bursts: [{ time: 0, count: Math.round(e.rate * maxLife(e)) }] },
  { ...e, phase: 'loop' },
  { ...e, id: `${e.id}_out`, phase: 'outro', loop: false },
];

/** Far ash: fine soft specks, too small to show a shape. */
const speck = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };
/** A curled flake from the tumbling flake clip: random start frame, slow tumble. */
const flake = { mode: 'billboard' as const, texture: FLAKE, blend: 'alpha' as const, intensity: 1 };
const tumble = (fps: number) => ({ cols: 8, rows: 8, mode: 'fps' as const, fps, startFrame: [0, 63] as [number, number] });

const layer = (id: string, o: Partial<Emitter> & Pick<Emitter, 'rate' | 'size' | 'shape' | 'maxParticles' | 'colorOverLifetime'>): Emitter => ({
  id, anchor: 'source', loop: true, lifetime: [3.2, 3.8], speed: 0, bursts: [], space: 'world', velocity: FALL,
  noise: SWAY, rotation: [0, 360], sizeOverLifetime: [[0, 1], [1, 0.9]], render: flake, textureSheet: tumble(9), ...o,
});

/** The veil: big soft haze drifts on a vertical disc wider than the view, low alpha, so the air thickens unevenly. */
const veil = (id: string, o: Partial<Emitter>): Emitter => ({
  id, anchor: 'source', loop: true, rate: 0.75, lifetime: [3.8, 4.2], speed: 0, bursts: [], space: 'world',
  velocity: [0.3, -0.25, 0], shape: { type: 'circle', radius: 3.4 }, maxParticles: 5, size: [3.4, 4.2],
  rotation: [0, 360], sizeOverLifetime: [[0, 0.85], [1, 1.15]],
  colorOverLifetime: [{ t: 0, color: VEIL, a: 0 }, { t: 0.3, color: VEIL, a: 0.09 }, { t: 0.7, color: VEIL, a: 0.08 }, { t: 1, color: VEIL, a: 0 }],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 }, textureSheet: undefined, ...o,
});

const emitters: Emitter[] = [
  // Veil: a haze of falling ash across the whole view (drawn first: it is the farthest layer).
  ...both(veil('veil', {})),
  // Far sheet: fine dark and light ash specks across the whole frame.
  ...both(layer('far_dark', {
    rate: 70, maxParticles: 300, size: [0.05, 0.08], shape: { type: 'circle', radius: 3.7 }, colorOverLifetime: fade(ASH_D, 0.8),
    render: speck, textureSheet: undefined,
  })),
  ...both(layer('far', {
    rate: 50, maxParticles: 220, size: [0.05, 0.07], shape: { type: 'circle', radius: 3.7 }, colorOverLifetime: fade(ASH_L, 0.8),
    render: speck, textureSheet: undefined,
  })),
  // Mid volume: curled flakes that sway and tumble through the space around the target, a dark and a light set.
  ...both(layer('mid_dark', {
    rate: 32, maxParticles: 150, size: [0.1, 0.17], shape: { type: 'sphere', radius: 3.1 }, colorOverLifetime: fade(ASH_D, 0.95),
  })),
  ...both(layer('mid', {
    rate: 48, maxParticles: 200, size: [0.08, 0.13], shape: { type: 'sphere', radius: 3.1 }, colorOverLifetime: fade(ASH_L, 0.95),
    textureSheet: tumble(7),
  })),
  // Near: a few large flakes close to the camera, tumbling slowly.
  ...both(layer('near', {
    rate: 3, maxParticles: 16, size: [0.26, 0.36], shape: { type: 'sphere', radius: 3 }, colorOverLifetime: fade(ASH_M, 0.75),
    textureSheet: tumble(5),
  })),
  // Embers: rare, falling slower; a warm halo and a hot core that cool through red to a grey flake.
  ...both(layer('ember_halo', {
    rate: 5, maxParticles: 24, size: [0.16, 0.22], lifetime: [3, 3.6], velocity: [0.12, -0.3, 0], shape: { type: 'sphere', radius: 2.9 },
    colorOverLifetime: [
      { t: 0, color: F[2], a: 0 }, { t: 0.1, color: F[2], a: 0.35 }, { t: 0.4, color: F[1], a: 0.25 },
      { t: 0.7, color: F[0], a: 0.1 }, { t: 1, color: F[0], a: 0 },
    ],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2 }, textureSheet: undefined,
  })),
  ...both(layer('embers', {
    rate: 5, maxParticles: 24, size: [0.06, 0.09], lifetime: [3, 3.6], velocity: [0.12, -0.3, 0], shape: { type: 'sphere', radius: 2.9 },
    colorOverLifetime: [
      { t: 0, color: F[4], a: 0 }, { t: 0.1, color: F[3], a: 1 }, { t: 0.35, color: F[2], a: 0.9 },
      { t: 0.65, color: F[1], a: 0.75 }, { t: 0.85, color: ASH_M, a: 0.6 }, { t: 1, color: ASH_M, a: 0 },
    ],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 }, textureSheet: undefined,
  })),
  // Gust: once per loop period a swirl of flakes blows through sideways,
  // swelling and dying away. Bursts in a loop phase repeat every period; every gust particle is gone before it ends.
  ...GUST.map(([dt, n], i): Emitter => ({
    ...layer(`gust_${i}`, {
      rate: 0, maxParticles: n + 4, size: [0.1, 0.17], lifetime: [1.8, 2.2], shape: { type: 'sphere', radius: 2.8 },
      colorOverLifetime: fade(i % 2 ? ASH_L : ASH_D, 0.95), velocity: [1.6, -0.55, 0], textureSheet: tumble(14),
    }),
    phase: 'loop', bursts: [{ time: GUST_AT + dt, count: n }],
  })),
];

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
  emitters: emitters.map((e) => (e.textureSheet === undefined ? (({ textureSheet: _t, ...r }) => r)(e) as Emitter : e)),
});
