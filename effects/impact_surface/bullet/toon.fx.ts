// impact_surface/bullet, toon (physical): a bullet hitting the ground. A small hot star pops at the hole for two frames,
// a tight fan of sparks sprays up and out (dark-backed streaks that arc down and bounce), a few dark chips kick up, a
// narrow column of lobed dust puffs up and hangs, and a small dark hole with crack rays stays on the ground after the rest.
// Basic tier: small and quick. Rendered from the elevated rig view so the ground mark reads. Numbers are art, tuned by
// eye on the factory renders; none is a target.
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

const emitters: Emitter[] = [
  // Ground mark: a dark hole with crack rays with a warm rim, under everything, outlasting the rest.
  em({
    id: 'mark_rim', phase: 'impact', lifetime: 0.9, size: 1.2, rotation: 15, colorOverLifetime: bandsAt([[0, p[2], 1], [0.15, p[1], 1], [0.75, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.08, 1], [1, 1]], render: flat('flash', -2),
  }),
  em({
    id: 'mark', phase: 'impact', lifetime: 0.9, size: 0.9, rotation: 15, colorOverLifetime: bandsAt([[0, p[0], 1], [0.75, p[0], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.08, 1], [1, 1]], render: flat('flash', -1),
  }),
  // Dust: a narrow column of lobed puffs that rises a little and hangs, then shrinks away.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.5, 0.65], size: [0.45, 0.6], speed: [0.1, 0.3], maxParticles: 6,
    bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 1.6, 0], gravity: 2.4, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1], [1, 0]], render: sprite('puff'),
  }),
  // Chips: a few dark flecks thrown up, falling back and bouncing.
  em({
    id: 'chips', phase: 'impact', lifetime: [0.45, 0.6], size: [0.11, 0.15], speed: [0.8, 1.4], maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2.8, 0], gravity: 9, rotation: [0, 360],
    collision: ground, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]], render: sprite('star'),
  }),
  // Sparks: a tight upward fan, dark backing first; they arc down and bounce.
  em({
    id: 'sparks_back', phase: 'impact', lifetime: [0.24, 0.32], size: [0.3, 0.36], speed: [1.8, 2.6], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 3.6, 0], gravity: 10, collision: ground,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]), sizeOverLifetime: [[0, 1], [1, 0.3]], render: streak(0.05),
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.22, 0.3], size: [0.18, 0.21], speed: [1.8, 2.6], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 3.6, 0], gravity: 10, collision: ground,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]), sizeOverLifetime: [[0, 1], [1, 0.3]], render: streak(0.05),
  }),
  // Flash: a small hot star, two frames, outlined.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.09, size: 1.15, rotation: 10, colorOverLifetime: bandsAt([[0, p[0], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.4]], render: sprite('star', 1),
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.08, size: 0.92, rotation: 10, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.4]], render: sprite('star', 1),
  }),
];

export default defineEffect({
  id: 'impact_surface/bullet',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.08 }] },
  rigView: 'elevated',
});
