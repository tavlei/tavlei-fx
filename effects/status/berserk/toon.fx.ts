// status/berserk, toon, fire: a rage buff on a unit. Loop: hard red flame tongues lick up the body over a dark-red
// backing band (so they read on light ground), a short yellow inner band and a cream core low in the body, a low red
// glow, angry star sparks that jitter and snap out, and pale heat wisps (flat crescents) that rise and widen.
// Proc (the rage starts or is re-applied): the roar. A 2-frame cream flash, a fat red ring with a dark backing snaps
// out at the feet, red streaks fly outward and lobed dust puffs kick up. Outro: the tongues die down and a few dark puffs
// rise. Basic tier: small, low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Feet layers are spawned at the body centre and drop to the ground in the first frames of life (fast downward drift,
// ground collision without bounce), hidden (size 0) until they land: the rig plays a status at the body centre.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const DUST = ['#a08672', '#6e5646'] as const;
const SMOKE = ['#5e4c58', '#43343e'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;

/** Drop to the ground: ~1 m in the first ~0.07 s, then stop flat on it. */
const toFeet = { velocity: [0, -14, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

const build = (p: Palette): Emitter[] => [
  // Low red glow on the body: the only soft layer, small and dim.
  em({
    id: 'glow', phase: 'loop', loop: true, lifetime: 0.5, size: [1.0, 1.1], rate: 7, maxParticles: 6, space: 'local',
    bursts: [{ time: 0, count: 3 }],
    colorOverLifetime: [
      { t: 0, color: p[1], a: 0 }, { t: 0.3, color: p[1], a: 0.12 }, { t: 0.7, color: p[1], a: 0.12 }, { t: 1, color: p[1], a: 0 },
    ],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Heat wisps: pale flat crescents rise off the shoulders and widen, a faint shimmer above the flames.
  em({
    id: 'heat', phase: 'loop', loop: true, lifetime: [0.5, 0.6], size: [0.5, 0.6], rate: 5, maxParticles: 6, rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 1.6, 0], bursts: [{ time: 0, count: 2 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.45], [0.5, p[2], 0.3]]),
    sizeOverLifetime: [[0, 0], [0.25, 0], [0.32, 0.8], [1, 1.25]],
    render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Outline band: dark-red tongues, a touch wider than the red ones, so the silhouette reads on light ground.
  em({
    id: 'tongues_back', phase: 'loop', loop: true, lifetime: [0.4, 0.46], size: [0.34, 0.38], rate: 70, maxParticles: 40,
    shape: { type: 'sphere', radius: 0.32 }, velocity: [0, 1.1, 0], gravity: -4, bursts: [{ time: 0, count: 8 }],
    noise: { strength: 0.15, frequency: 1.3, scrollSpeed: 0.9, octaves: 1 },
    colorOverLifetime: bandsAt([[0, p[0], 1]]),
    sizeOverLifetime: [[0, 0.7], [0.1, 1.1], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.16, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Main band: red tongues lick up the body and taper.
  em({
    id: 'tongues', phase: 'loop', loop: true, lifetime: [0.36, 0.42], size: [0.26, 0.3], rate: 90, maxParticles: 48,
    shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.1, 0], gravity: -4, bursts: [{ time: 0, count: 10 }],
    noise: { strength: 0.15, frequency: 1.3, scrollSpeed: 0.9, octaves: 1 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.3, p[1], 1]]),
    sizeOverLifetime: [[0, 0.7], [0.1, 1], [1, 0.08]],
    render: { mode: 'stretched', stretch: 0.15, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Inner band: a short yellow stream inside the red one.
  em({
    id: 'inner', phase: 'loop', loop: true, lifetime: [0.24, 0.28], size: [0.15, 0.17], rate: 60, maxParticles: 24,
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 0.8, 0], gravity: -3,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.08]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Hot core: a short cream stream low in the chest, the brightest value of the loop.
  em({
    id: 'core', phase: 'loop', loop: true, lifetime: [0.16, 0.2], size: [0.13, 0.15], rate: 40, maxParticles: 10,
    shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 0.5, 0], gravity: -2.5,
    colorOverLifetime: bandsAt([[0, p[4], 1]]),
    sizeOverLifetime: [[0, 0.85], [0.1, 1], [1, 0.15]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Angry sparks: stars pop out of the body, jitter hard and snap out.
  em({
    id: 'sparks', phase: 'loop', loop: true, lifetime: [0.3, 0.4], size: [0.1, 0.13], speed: [1.2, 1.8], rate: 9, maxParticles: 8,
    shape: { type: 'sphere', radius: 0.35 }, velocity: [0, 0.8, 0], rotation: [0, 360],
    noise: { strength: 1.2, frequency: 3, scrollSpeed: 2, octaves: 1 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.12, 1.3], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Proc (roar): dust puffs kick up at the feet.
  em({
    id: 'dust', phase: 'proc', lifetime: [0.5, 0.6], size: [0.32, 0.4], speed: [1.4, 2], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.05, count: 7 }], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, -3.2, 0], gravity: 3, collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, DUST[0], 1], [0.5, DUST[1], 0.9], [0.8, DUST[1], 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Proc: a fat ring snaps out at the feet over a dark backing ring, overshoots and fades in steps.
  em({
    id: 'roar_ring_back', phase: 'proc', lifetime: 0.45, size: 2.7, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.45, p[0], 0.8], [0.7, p[0], 0.4]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.3], [0.45, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'roar_ring', phase: 'proc', lifetime: 0.45, size: 2.5, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 0.7]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.3], [0.45, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Proc: red streaks burst outward from the body.
  em({
    id: 'roar_streaks', phase: 'proc', lifetime: [0.2, 0.26], size: [0.16, 0.2], speed: [4.5, 6], maxParticles: 12,
    bursts: [{ time: 0.02, count: 10 }], shape: { type: 'sphere', radius: 0.3 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Proc: the roar flash, the brightest frame of the effect; gone in 2 frames.
  em({
    id: 'roar_flash', phase: 'proc', lifetime: 0.12, size: 1.3, maxParticles: 1, bursts: [{ time: 0, count: 1 }], space: 'local',
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.8]]),
    sizeOverLifetime: [[0, 0.6], [0.4, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Outro: the rage burns out; a few dark lobed puffs rise and a last ring of tongues fades low.
  em({
    id: 'outro_smoke', phase: 'outro', lifetime: [0.6, 0.7], size: [0.26, 0.32], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 3 }, { time: 0.12, count: 2 }], shape: { type: 'sphere', radius: 0.22 }, velocity: [0, 1.3, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.65, SMOKE[1], 0.55]]),
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.38, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/berserk',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(F) } },
  emitters: build(F),
});
