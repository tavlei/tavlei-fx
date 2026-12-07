// impact_surface/frozen, toon (ice): a shot hitting a frozen surface. A pale crack star pops on the ice over a dark-blue
// backing star and stays as the mark, a white six-ray glint flicks over the hole for a few frames, a fan of ice chips
// (outlined crystal stars) kicks up, tumbles and bounces, short white streaks spray out, and a small puff of frost
// powder (four lobes, each a dark-blue outline shell under a pale body) rolls up and hangs. Basic tier: small, quick, low saturation.
// Rendered from the elevated rig view so the crack star reads. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of ice, dark to light. */
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];
const p = ICE;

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
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const ground = { plane: 'ground' as const, bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.1 };

const DUR = 1.0;
/** Frost lobes: velocity x, y, z, size, burst time. */
const FROST: [number, number, number, number, number][] = [
  [-0.35, 1.0, 0.1, 0.36, 0.02], [0.4, 1.15, -0.1, 0.32, 0.03], [0.05, 1.3, 0.2, 0.4, 0.02], [-0.1, 0.8, -0.2, 0.3, 0.04],
];
/** Crack mark: pops with overshoot, holds, then shrinks away over the last frames. */
const MARK: [number, number][] = [[0, 0.3], [0.05, 1.15], [0.1, 0.95], [0.15, 1], [0.8, 1], [1, 0.3]];

const emitters: Emitter[] = [
  // The crack star on the ice: dark backing, pale crack on top, outlasting the rest.
  em({
    id: 'crack_back', phase: 'impact', lifetime: DUR, size: 1.35, rotation: 20,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7], [0.85, p[1], 0.4]]), sizeOverLifetime: MARK, render: flat('flash', -2),
  }),
  em({
    id: 'crack', phase: 'impact', lifetime: DUR, size: 1.05, rotation: 20,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[3], 0.7], [0.85, p[2], 0.4]]), sizeOverLifetime: MARK, render: flat('flash', -1),
  }),
  // Frost powder: four lobes on fixed paths, each a dark-blue outline shell under a pale body, so every lobe keeps its
  // edge on a light background; they rise a little, hang and shrink away.
  ...FROST.flatMap(([vx, vy, vz, s, at], i) => (
    [[`frost${i}_ol`, s + 0.12, bandsAt([[0, p[1], 1], [0.6, p[1], 0.85]]), 0], [`frost${i}`, s, bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]), 1]] as const).map(
    ([id, size, c, order]) => em({
      id, phase: 'impact', lifetime: 0.65, size, bursts: [{ time: at, count: 1 }], space: 'world', velocity: [vx, vy, vz], gravity: 1.6, rotation: i * 70,
      colorOverLifetime: c, sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [0.75, 0.95], [1, 0]], render: sprite('puff', order),
    }))),
  // Ice chips: outlined crystal stars thrown up, tumbling, falling back and bouncing.
  em({
    id: 'chips_back', phase: 'impact', lifetime: [0.55, 0.7], size: [0.17, 0.22], speed: [1.0, 1.6], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3.0, 0], gravity: 9, rotation: [0, 360],
    collision: ground, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: [[0, 0.5], [0.08, 1.2], [0.15, 1], [0.8, 1], [1, 0]], render: sprite('star', 1),
  }),
  em({
    id: 'chips', phase: 'impact', lifetime: [0.55, 0.7], size: [0.11, 0.14], speed: [1.0, 1.6], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3.0, 0], gravity: 9, rotation: [0, 360],
    collision: ground, colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1]]), sizeOverLifetime: [[0, 0.5], [0.08, 1.2], [0.15, 1], [0.8, 1], [1, 0]], render: sprite('star', 2),
  }),
  // Sprayed splinters: short white streaks with a dark-blue backing, arcing down.
  em({
    id: 'spray_back', phase: 'impact', lifetime: [0.22, 0.3], size: [0.26, 0.3], speed: [1.6, 2.4], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 3.2, 0], gravity: 10,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]), sizeOverLifetime: [[0, 1], [0.7, 0.7], [1, 0]], render: streak(0.05, 1),
  }),
  em({
    id: 'spray', phase: 'impact', lifetime: [0.2, 0.28], size: [0.15, 0.18], speed: [1.6, 2.4], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 3.2, 0], gravity: 10,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]), sizeOverLifetime: [[0, 1], [0.7, 0.7], [1, 0]], render: streak(0.05, 2),
  }),
  // Glint: a small white star over the hole, a few frames, outlined; the brightest beat.
  em({
    id: 'glint_back', phase: 'impact', lifetime: 0.14, size: 1.0, rotation: 45,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.6]]), sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.55, 0.8], [1, 0.1]], render: sprite('flash', 3),
  }),
  em({
    id: 'glint', phase: 'impact', lifetime: 0.13, size: 0.78, rotation: 45,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.7, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.55, 0.8], [1, 0.1]], render: sprite('flash', 4),
  }),
];

export default defineEffect({
  id: 'impact_surface/frozen',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.55 },
    { name: 'dissipation', start: 0.55, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.08 }] },
  rigView: 'elevated',
});
