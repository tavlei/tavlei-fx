// impact_surface/footstep, toon (physical): a foot landing on dusty ground. A flat dust ring slides out along the ground,
// lobed puffs roll out low to both sides and settle, a few pebbles hop and bounce, and a small scuff where the foot landed
// fades away by the end; dust stays low-tier (greyed tan, no cream). No flash and no sparks: the softest of the three surface hits. Basic tier, rendered from the elevated rig view
// so the ground read is clear. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const p = PHYSICAL;
/** Low-tier dust: the ramp's tan pulled toward grey (secondary-layer saturation), no cream highlight. */
const DUST_LIGHT = '#bba083';
const DUST_MID = '#8c7662';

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
  // Scuff: a dark flat print, under everything, outlasting the rest.
  em({
    id: 'scuff', phase: 'impact', lifetime: 0.88, size: 0.66, rotation: 30,
    colorOverLifetime: bandsAt([[0, p[1], 0.8], [0.5, p[1], 0.5], [0.72, p[1], 0.25], [0.9, p[1], 0]]),
    sizeOverLifetime: [[0, 0.5], [0.1, 1], [1, 0.82]], render: flat('puff', -2),
  }),
  // Ground ring: a thin flat ring that slides out and thins away.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.3, size: 1.9, colorOverLifetime: bandsAt([[0, p[1], 0.7], [0.5, p[1], 0.4], [0.8, p[1], 0.15]]),
    sizeOverLifetime: [[0, 0.25], [0.35, 0.8], [1, 1.05]], render: flat('ring_hard', -1),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.3, size: 1.8, colorOverLifetime: bandsAt([[0, DUST_LIGHT, 0.95], [0.4, DUST_LIGHT, 0.7], [0.75, DUST_MID, 0.35]]),
    sizeOverLifetime: [[0, 0.25], [0.35, 0.8], [1, 1.05]], render: flat('ring_hard', -1),
  }),
  // Pebbles: a few small dark bits hop out and bounce.
  em({
    id: 'pebbles', phase: 'impact', lifetime: [0.4, 0.5], size: [0.09, 0.12], speed: [0.9, 1.4], maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'circle', radius: 0.1 }, space: 'world', velocity: [0, 2, 0], gravity: 9, rotation: [0, 360],
    collision: ground, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]], render: sprite('disc'),
  }),
  // Dust: lobed puffs roll out low along the ground (the circle shape throws them sideways), hang, then shrink away.
  em({
    id: 'dust_back', phase: 'impact', lifetime: [0.5, 0.6], size: [0.5, 0.6], speed: [1.2, 1.7], maxParticles: 10,
    bursts: [{ time: 0.01, count: 8 }], shape: { type: 'circle', radius: 0.2 }, space: 'world', velocity: [0, 0.5, 0], gravity: 1, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.6, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.65, 0.95], [1, 0]], render: sprite('puff'),
  }),
  em({
    id: 'dust', phase: 'impact', lifetime: [0.48, 0.58], size: [0.38, 0.46], speed: [1.2, 1.7], maxParticles: 10,
    bursts: [{ time: 0.01, count: 8 }], shape: { type: 'circle', radius: 0.2 }, space: 'world', velocity: [0, 0.55, 0], gravity: 1, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, DUST_LIGHT, 0.95], [0.4, DUST_LIGHT, 0.75]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.65, 0.95], [1, 0]], render: sprite('puff'),
  }),
];

export default defineEffect({
  id: 'impact_surface/footstep',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.95,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 0.95 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  rigView: 'elevated',
});
