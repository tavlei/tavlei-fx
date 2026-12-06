// impact_surface/melee, toon (physical): a heavy blade or club striking the ground. A star flash pops with a scale
// overshoot, a crescent of sparks fans up off the edge of the blow, dark chunks of ground are thrown out and bounce, a
// hard flat ring shoves out along the ground, lobed dust puffs roll out and hang, and a dark crack mark stays where the
// blow landed. Heavier and wider than impact_surface/bullet, with a short hit-stop. Basic tier, rendered from the
// elevated rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const p = PHYSICAL;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash' | 'streak' | 'crescent';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
const ground = { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 };

const POP: [number, number][] = [[0, 0.4], [0.2, 1.3], [0.5, 1], [1, 0.3]];

const emitters: Emitter[] = [
  // Crack mark: dark rays over a warm rim, under everything, outlasting the rest.
  em({
    id: 'crack_rim', phase: 'impact', lifetime: 1.1, size: 1.9, rotation: 20, colorOverLifetime: bandsAt([[0, p[2], 1], [0.12, p[1], 1], [0.75, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.06, 1.05], [0.15, 1], [1, 1]], render: flat('flash', -2),
  }),
  em({
    id: 'crack', phase: 'impact', lifetime: 1.1, size: 1.45, rotation: 20, colorOverLifetime: bandsAt([[0, p[0], 1], [0.75, p[0], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.06, 1.05], [0.15, 1], [1, 1]], render: flat('flash', -1),
  }),
  // Ground ring: hard, shoves out and thins.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.32, size: 2.6, colorOverLifetime: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6], [0.8, p[0], 0.25]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1.05]], render: flat('ring_hard', -1),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.32, size: 2.46, colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.45]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1.05]], render: flat('ring_hard', -1),
  }),
  // Dust: lobed puffs roll out low and hang, opaque flat bands, then shrink away.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.55, 0.7], size: [0.5, 0.65], speed: [1.3, 1.9], maxParticles: 10,
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [0, 0.7, 0], gravity: 1.2, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.55, p[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.65, 1], [1, 0]], render: sprite('puff'),
  }),
  // Chunks: dark lumps of ground thrown up and out; they bounce.
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.5, 0.65], size: [0.14, 0.2], speed: [1.4, 2.2], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 3.2, 0], gravity: 10, rotation: [0, 360],
    collision: ground, colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('star'),
  }),
  // Sparks: a wide fan up off the blow, dark-backed streaks that arc down.
  em({
    id: 'sparks_back', phase: 'impact', lifetime: [0.24, 0.32], size: [0.36, 0.42], speed: [2.6, 3.4], maxParticles: 12,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3, 0], gravity: 9, collision: ground,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]), sizeOverLifetime: [[0, 1], [1, 0.3]], render: streak(0.05),
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.22, 0.3], size: [0.22, 0.26], speed: [2.6, 3.4], maxParticles: 12,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3, 0], gravity: 9, collision: ground,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]), sizeOverLifetime: [[0, 1], [1, 0.3]], render: streak(0.05),
  }),
  // Smear: a crescent swipe over the hit point, the shape of the blow, two frames.
  em({
    id: 'smear_back', phase: 'impact', lifetime: 0.12, size: 1.7, rotation: -20, colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.6]]),
    sizeOverLifetime: [[0, 0.7], [0.25, 1.1], [1, 1]], render: sprite('crescent', 1),
  }),
  em({
    id: 'smear', phase: 'impact', lifetime: 0.11, size: 1.55, rotation: -20, colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 0.7], [0.25, 1.1], [1, 1]], render: sprite('crescent', 1),
  }),
  // Flash: a hot star with an outline, pops past full size.
  em({ id: 'flash_back', phase: 'impact', lifetime: 0.13, size: 1.5, rotation: 8, colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.7]]), sizeOverLifetime: POP, render: sprite('star', 1) }),
  em({ id: 'flash', phase: 'impact', lifetime: 0.12, size: 1.2, rotation: 8, colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]), sizeOverLifetime: POP, render: sprite('star', 1) }),
];

export default defineEffect({
  id: 'impact_surface/melee',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'linger', start: 0.12, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 24, seconds: 0.18 }], hitstop: { seconds: 0.06 } },
  rigView: 'elevated',
});
