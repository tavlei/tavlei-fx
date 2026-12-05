// weather/rain, realistic (water; idle): a light, steady rain over the whole view. Soft thin streaks (stretched
// `soft_circle`, velocity-aligned, a little wind) in three depths: a far sheet across the whole frame (circle shape, a
// vertical disc wider than the view), a mid volume and a few near, longer pale streaks. On the ground: faint soft
// ripples that open and fade, droplets that hop once, and wider ripples that spread slowly and linger (residue). No
// flipbook: the library's water_splash clip reads as blue icons at splash size. Values are low and desaturated (idle:
// sets the mood, never hides gameplay); the streaks are a mid blue-grey so they read on dark and light ground alike.
// Loop: steady rates whose count per 4 s loop period is a whole number, random start positions, every drop alike, so
// the loop has no seam. Intro: a prewarm burst of every layer, so the first frame already looks like steady rain.
// Outro: the rain keeps falling at the loop rate; the drops in flight finish after it. Ground marks drop hidden from the
// rain volume in a blink and show once they land (no sub emitters: a drop killed by collision fires none on the web).
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Rain is mostly colourless: taxonomy/element.yaml's water ramp (#08224a .. #eefaff) only as a cool cast on grey. */
const DROP = '#3e5266';
/** Lighter tone for the near streaks and fresh ripples; still dark enough to read on a light ground. */
const PALE = '#667e94';
/** Darker blue-grey body of the mid streaks: carries the rain on a light ground under the paler near highlights. */
const BODY = '#2c3e52';
/** Gust streaks and spray: a lighter cool grey, so the wave reads over the steady rain. */
const GUSTC = '#2a3c4e';
/** Light gust streaks: every third gust burst, so the wave also reads on a dark ground. */
const GUSTL = '#7e96ac';

const INTRO = 0.6;
/** Gust: start within the loop period (s) and its bursts `[offset s, count]`, swelling then dying away. */
const GUST_AT = 2.3;
const GUST: [number, number][] = [[0, 30], [0.2, 64], [0.4, 100], [0.6, 120], [0.8, 110], [1.0, 80], [1.2, 45], [1.4, 20]];
const LOOP_END = 4.6;
const END = 5.2;
/** Fall with a little wind to the right (m/s). */
const FALL: [number, number, number] = [0.8, -7.5, 0];
/** Drops die on the ground (the splashes mark where rain lands). */
const HIT = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 };
/** Ground marks: share of life spent hidden while they drop from the volume to the ground. */
const SINK = 45;
const HIDE = 0.12;

/** Fade in over a few frames at birth, fade out at the end of life (no pop in or out of thin air). */
const fadeLine = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.12, color, a }, { t: 0.85, color, a }, { t: 1, color, a: 0 },
];
const hidden = (c: [number, number][]): [number, number][] =>
  [[0, 0], [HIDE - 0.01, 0], ...c.map(([t, v]) => [HIDE + t * (1 - HIDE), v] as [number, number])];

/** A loop layer, its intro copy (a prewarm burst, then the loop rate) and its outro copy (keeps falling at the loop rate). */
const both = (e: Emitter, introBurst: number): Emitter[] => [
  { ...e, id: `${e.id}_in`, phase: 'intro', bursts: [{ time: 0, count: introBurst }] },
  { ...e, phase: 'loop' },
  { ...e, id: `${e.id}_out`, phase: 'outro', loop: false },
];

/** Falling streaks. */
const rain = (id: string, { stretch, ...o }: Pick<Emitter, 'rate' | 'size' | 'shape' | 'maxParticles' | 'colorOverLifetime'> & { stretch: number }): Emitter => ({
  id, anchor: 'source', loop: true, lifetime: [0.85, 0.95], speed: 0, bursts: [], space: 'world', velocity: FALL,
  collision: HIT, sizeOverLifetime: [[0, 1], [1, 1]], ...o,
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});

/** Something on the ground: drops hidden from the rain volume in a blink, lands, then shows. */
const ground = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'lifetime' | 'rate' | 'colorOverLifetime' | 'render' | 'sizeOverLifetime'>): Emitter => ({
  id, anchor: 'source', loop: true, maxParticles: 40, speed: 0, bursts: [], shape: { type: 'sphere', radius: 2.9 },
  space: 'world', velocity: [0, -SINK, 0], collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 }, ...o,
});

const emitters: Emitter[] = [
  // Splashes: where rain lands, a soft wet fleck flares on the ground and fades fast (no rings: small rings read as
  // dotted circles at this scale).
  ...both(ground('splash', {
    size: [0.09, 0.12], lifetime: [0.4, 0.46], rate: 40,
    colorOverLifetime: [{ t: 0, color: PALE, a: 0 }, { t: HIDE, color: PALE, a: 0 }, { t: HIDE + 0.05, color: PALE, a: 0.55 }, { t: 0.6, color: DROP, a: 0.2 }, { t: 1, color: DROP, a: 0 }],
    sizeOverLifetime: hidden([[0, 0.35], [0.5, 0.9], [1, 1.1]]),
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }), 18),
  // Far sheet: faint short streaks across the whole frame, behind the action.
  ...both(rain('far', {
    rate: 320, maxParticles: 340, size: [0.022, 0.026], shape: { type: 'circle', radius: 3.6 },
    colorOverLifetime: fadeLine(DROP, 0.45), stretch: 0.06,
  }), 70),
  // Mid volume: the body of the rain, falling through the space around the target.
  ...both(rain('mid', {
    rate: 360, maxParticles: 380, size: [0.032, 0.038], shape: { type: 'sphere', radius: 3.2 },
    colorOverLifetime: fadeLine(BODY, 0.8), stretch: 0.085,
  }), 65),
  // Near: a few pale, longer streaks closer to the camera.
  ...both(rain('near', {
    rate: 60, maxParticles: 70, size: [0.045, 0.055], shape: { type: 'sphere', radius: 3 },
    colorOverLifetime: fadeLine(PALE, 0.65), stretch: 0.1,
  }), 12),
  // Gust: once per loop period a soft gust passes: a denser, more slanted shower that swells and dies over ~1.4 s.
  // Bursts in a loop phase repeat every period (quarks burst cycle), so the loop stays seamless.
  ...GUST.map(([dt, n], i): Emitter => ({
    ...rain(`gust_${i}`, {
      rate: 0, maxParticles: n + 4, size: i % 3 === 1 ? [0.032, 0.036] : [0.046, 0.052], shape: { type: i % 2 ? 'sphere' : 'circle', radius: 3.3 } as Emitter['shape'],
      colorOverLifetime: i % 3 === 1 ? fadeLine(GUSTL, 0.7) : fadeLine(GUSTC, 0.9), stretch: 0.11,
    }),
    phase: 'loop', velocity: [3.8, -7, 0], bursts: [{ time: GUST_AT + dt, count: n }],
  })),
  // Gust splashes: the ground answers the gust with a flurry of fresh flecks.
  ...GUST.filter((_, i) => i % 2 === 0).map(([dt, n], i): Emitter => ground(`gust_splash_${i}`, {
    phase: 'loop', size: [0.1, 0.13], lifetime: [0.4, 0.46], rate: 0, maxParticles: 50, bursts: [{ time: GUST_AT + dt + 0.25, count: Math.round(n / 3) }],
    colorOverLifetime: [{ t: 0, color: PALE, a: 0 }, { t: HIDE, color: PALE, a: 0 }, { t: HIDE + 0.05, color: PALE, a: 0.6 }, { t: 0.6, color: DROP, a: 0.25 }, { t: 1, color: DROP, a: 0 }],
    sizeOverLifetime: hidden([[0, 0.35], [0.5, 0.9], [1, 1.1]]),
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  })),
  // Droplets that land with the ripples, hop up once and fall back.
  ...both(ground('hop', {
    size: [0.018, 0.022], lifetime: [0.32, 0.38], rate: 30, gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.05, dampen: 0, lifetimeLoss: 0 },
    colorOverLifetime: [{ t: 0, color: PALE, a: 0 }, { t: HIDE, color: PALE, a: 0 }, { t: HIDE + 0.04, color: PALE, a: 0.8 }, { t: 1, color: DROP, a: 0 }],
    sizeOverLifetime: hidden([[0, 1], [1, 0.6]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }), 8),
];

export default defineEffect({
  id: 'weather/rain',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 5,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  // Looks down on the ground a little, so the ripples and splashes read (a side view sees them edge-on).
  rigView: 'elevated',
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  // Draw order: ripples on the ground, then far, mid, near streaks, hops. Rates x 4 s loop period
  // are whole numbers.
  materials: {
    // Ripples: warped, noise-broken and softened, so they read as uneven water rings, not clean gamey circles; the
    // dissolve eats them away as they spread.
    ripple: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 5, scroll: [0, 0], octaves: 2, seed: 9 },
        { node: 'dissolve', from: 0.15, to: 0.9, edge: 0.15, edgeColor: '#8ea3b6' },
        { node: 'soft', distance: 0.05 },
      ],
    },
  },
  emitters,
});
