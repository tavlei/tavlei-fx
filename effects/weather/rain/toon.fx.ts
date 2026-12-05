// weather/rain, toon (water; idle): a light, steady rain over the whole view. Thin slanted streaks (stretched `streak`,
// head leading down) in two layers: a far sheet of faint, short streaks (flat sheet facing the view, circle shape) and
// nearer, longer streaks in two flat blues (mid and pale) that fall through a volume (sphere) and die on the ground.
// On the ground, spread over the same volume: flat ripple rings open, small crown splashes (cups) pop, droplets hop up
// once and fall back, and fainter wide rings linger (residue). The ground marks drop hidden from the volume in a blink
// and show once they land (no sub emitters: a drop killed by collision does not fire a death sub emitter on the web).
// Rendered from the elevated rig view so the ripples read as rings. Small and soft, so it never hides gameplay (idle). Intro: the rain starts. Loop: steady rates whose count per loop period is a whole number, random
// start positions, every drop alike, so the loop has no seam. Outro: the rain keeps falling at the same rate (no gap at
// the stop); the drops and ripples in flight finish after it.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Water ramp of taxonomy/element.yaml, dark to light. */
type Palette = readonly [string, string, string, string, string];
const WATER: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];
/** Tint fallback (neutral): a slate ramp held a step darker, so the thin streaks still read on a light ground. */
const NEUTRAL: Palette = ['#14161e', '#2c3a52', '#4a5f80', '#7d8fab', '#c4cedd'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.2;
/** Slanted fall (a little wind to the right). */
const FALL: [number, number, number] = [0.7, -4.2, 0];
/** Drops die on the ground (the ripples below mark where rain lands). */
const HIT = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 };
/** Fade in from nothing at birth (no pop out of thin air), hold. */
const IN: [number, number][] = [[0, 0], [0.1, 1], [1, 1]];
/** Ground marks drop from the rain volume in a blink (hidden), land, then show: share of life spent hidden. */
const SINK = 40;
const HIDE = 0.12;

const STREAK = (stretch: number) =>
  ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });

/** A loop layer, its intro copy (same look, emitted only in the intro) and its outro copy: the rain keeps falling at
 * the loop rate through the outro, so the stop has no gap or thinning; it ends only when the effect is gone. */
const both = (e: Emitter, introBurst: number): Emitter[] => [
  { ...e, id: `${e.id}_in`, phase: 'intro', bursts: [{ time: 0, count: introBurst }] },
  { ...e, phase: 'loop' },
  { ...e, id: `${e.id}_out`, phase: 'outro', loop: false },
];

const far = (W: Palette): Emitter => ({
  id: 'far', anchor: 'source', loop: true, maxParticles: 120, lifetime: [0.3, 0.36], speed: 0, size: [0.03, 0.036],
  rate: 200, bursts: [], shape: { type: 'circle', radius: 1.8 }, space: 'world', velocity: [0.55, -3.4, 0],
  colorOverLifetime: bandsAt([[0, W[2], 0.72]]),
  sizeOverLifetime: [[0, 0], [0.15, 1], [0.8, 1], [1, 0]],
  render: STREAK(0.09),
});

/** Near drops in two flat tones: mid blue (reads on light ground) and pale (reads on dark ground). */
const near = (id: string, size: [number, number], color: string, a: number, stretch: number): Emitter => ({
  id, anchor: 'source', loop: true, maxParticles: 160, lifetime: 0.9, speed: 0, size,
  rate: 100, bursts: [], shape: { type: 'sphere', radius: 1.6 }, space: 'world', velocity: FALL, collision: HIT,
  colorOverLifetime: bandsAt([[0, color, a]]), sizeOverLifetime: IN, render: STREAK(stretch),
});

/** Something on the ground: it drops hidden from the rain volume in a blink, lands, then shows. */
const ground = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'lifetime' | 'rate' | 'colorOverLifetime' | 'render' | 'sizeOverLifetime'>): Emitter => ({
  id, anchor: 'source', loop: true, maxParticles: 40, speed: 0, bursts: [], shape: { type: 'sphere', radius: 1.6 },
  space: 'world', velocity: [0, -SINK, 0], collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 }, ...o,
});
const hidden = (c: [number, number][]): [number, number][] => [[0, 0], [HIDE - 0.01, 0], ...c.map(([t, v]) => [HIDE + t * (1 - HIDE), v] as [number, number])];

/** Every layer for one ramp (the element overrides reuse it). */
const layers = (W: Palette): Emitter[] => [
    // Ground: a wide, faint ripple that lingers (residue), and a crisp ripple ring that opens fast.
    ...both(ground('ripple_linger', {
      size: [0.26, 0.3], lifetime: [1.1, 1.2], rate: 20,
      colorOverLifetime: bandsAt([[0, W[2], 0.9], [0.55, W[2], 0.65]]),
      sizeOverLifetime: hidden([[0, 0.25], [1, 1]]),
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }), 6),
    ...both(ground('ripple', {
      size: [0.15, 0.18], lifetime: [0.4, 0.46], rate: 22,
      colorOverLifetime: bandsAt([[0, W[3], 1], [0.2, W[2], 1]]),
      sizeOverLifetime: hidden([[0, 0.15], [0.3, 0.8], [1, 1.1]]),
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }), 6),
    ...both(far(W), 30),
    ...both(near('drops', [0.042, 0.05], W[2], 1, 0.13), 30),
    ...both(near('cores', [0.022, 0.028], W[3], 0.9, 0.11), 30),
    // Splash: a small crown (a cup, tips up) pops where rain lands and shrinks away fast.
    ...both(ground('crown', {
      size: [0.09, 0.11], lifetime: [0.26, 0.3], rate: 22, rotation: [180, 180],
      colorOverLifetime: bandsAt([[0, W[3], 0.95], [0.5, W[2], 0.85]]),
      sizeOverLifetime: hidden([[0, 0.3], [0.2, 1.15], [0.4, 1], [1, 0.2]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }), 4),
    // Droplets that land with the ripples and hop up once (a small bounce), then fall back.
    ...both(ground('hop', {
      size: [0.045, 0.055], lifetime: [0.32, 0.38], rate: 18, gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.04, dampen: 0, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, W[3], 0.95], [0.5, W[2], 0.9]]),
      sizeOverLifetime: hidden([[0, 1.2], [0.6, 1], [1, 0.3]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }), 6),
];
const grads = (W: Palette) => Object.fromEntries(layers(W).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'weather/rain',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 5,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  // Looks down on the ground a little, so the ripples read as rings (a side view sees them edge-on).
  rigView: 'elevated',
  defaultElement: 'water',
  elements: { water: { gradients: {} }, neutral: { gradients: grads(NEUTRAL) } },
  // Draw order: ripples on the ground, then far streaks, near streaks, hops. Rates x 4 s loop period are whole numbers.
  emitters: layers(WATER),
});
