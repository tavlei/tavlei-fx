// impact_surface/flesh, toon (physical): a shot hits something soft. Impact: a lobed pale pop (dark-red outline band,
// a pink body, a near-white heart) swells for two frames, no sparks, no hard shapes; a dull rose puff squashes out
// round it. A spray of red mist puffs is thrown up and to the sides, slows, hangs and sinks while it thins. Round
// dark-red droplets fly out on short arcs, stretch into teardrops as they fall and drop onto the ground. Linger: a
// small soft lobed stain stays under it all. Dissipation: the mist sinks and fades last, the stain thins out.
// Organic and rounded, toon-banded, not gore. Own red ramp (physical has no red); every band has its own luminance.
// Basic tier. Elevated rig view so the stain reads. Numbers are art, tuned by eye on the factory renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Flesh ramp, dark to light: dried red, deep red, mist red, pink, near-white blush. */
const RED: Palette = ['#3e1014', '#7c1c24', '#b84048', '#e8a092', '#fbe8de'];
const p = RED;
/** Cool slate ramp for the explicit neutral element, dark to light (as death/electrocute): outline, body, rim, core. */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Neutral gradients: every colour of the authored ones swapped through `map` (band times and alphas kept). */
const recolour = (g: Gradient, map: Record<string, string>): Gradient => g.map((k) => ({ ...k, color: map[k.color] ?? k.color }));
/** Own ramp -> neutral, stop by stop; extra colours to slate stops of their own luminance. */
const toNeutral = (): Record<string, string> => ({ ...Object.fromEntries(RED.map((c, i) => [c, NEUTRAL[i]!])), [ROSE.body]: '#a8b6c8', [ROSE.shade]: '#76869a', [MIST.dull]: '#5e7088', [MIST.thin]: '#4e5c6e' });

/** Dull rose of the soft puff: less saturated than the mist. */
const ROSE = { body: '#c89a90', shade: '#9a7068' };
/** Mist after its first frames: the red goes dull as it thins, so it never outshines the pop. */
const MIST = { dull: '#a6605c', thin: '#8a6260' };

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
type Tex = 'disc' | 'puff';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** Pop: the same swell for every band of the lobed flash, so the bands stay concentric. */
const POP: [number, number][] = [[0, 0.5], [0.22, 1.15], [0.6, 0.85], [1, 0.45]];
/** The pop drifts up off the ground (same for every band) so the whole lobed shape shows. */
const LIFT: [number, number, number] = [0, 1.6, 0];

const emitters: Emitter[] = [
  // Stain: a small soft lobed splat on the ground, under everything; it thins out last.
  em({
    id: 'stain', phase: 'impact', lifetime: 1.08, size: 0.95, rotation: 30, bursts: [{ time: 0.04, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.5, p[1], 0.55], [0.72, p[1], 0.25]]),
    sizeOverLifetime: [[0, 0.3], [0.08, 1.05], [0.15, 1], [1, 1]], render: flat('puff', -1),
  }),
  // Soft puff: a dull rose cloud squashed out round the hit, short, behind the mist.
  em({
    id: 'puff', phase: 'impact', lifetime: [0.38, 0.5], size: [0.75, 0.95], speed: [0.6, 1.1], maxParticles: 6,
    bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.1, 0], gravity: 1.5,
    rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, ROSE.body, 1], [0.5, ROSE.shade, 0.85], [0.8, ROSE.shade, 0.45]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.7]], render: sprite('puff'),
  }),
  // Mist: red puffs thrown up and out; they slow, hang and sink while they thin, the last thing to go.
  em({
    id: 'mist', phase: 'impact', lifetime: [0.8, 1.05], size: [0.3, 0.46], speed: [0.7, 1.5], maxParticles: 18,
    bursts: [{ time: 0, count: 11 }, { time: 0.05, count: 5 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [0, 2.3, 0], gravity: 2.2, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.1, p[2], 0.95], [0.4, MIST.dull, 0.7], [0.7, MIST.thin, 0.4]]),
    sizeOverLifetime: [[0, 0.8], [0.1, 1], [0.7, 1.2], [1, 0.9]], render: sprite('puff'),
  }),
  // Droplets: round dark-red drops on short arcs, stretched into teardrops as they fall, landing on the ground.
  em({
    id: 'drops', phase: 'impact', lifetime: [0.5, 0.7], size: [0.11, 0.15], speed: [2, 3.2], maxParticles: 14,
    bursts: [{ time: 0.01, count: 12 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 3, 0], gravity: 11,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0.6 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.2, p[1], 1]]), sizeOverLifetime: [[0, 1.2], [0.8, 1], [1, 0.4]],
    render: { mode: 'stretched' as const, stretch: 0.035, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  }),
  // Pop: a lobed blush with a dark-red outline band and a near-white heart, two frames, over everything.
  em({
    id: 'pop_back', phase: 'impact', lifetime: 0.24, size: 2.5, rotation: 15, velocity: LIFT, colorOverLifetime: bandsAt([[0, p[1], 1], [0.55, p[1], 0.6]]),
    sizeOverLifetime: POP, render: sprite('puff', 1),
  }),
  em({
    id: 'pop', phase: 'impact', lifetime: 0.24, size: 2.12, rotation: 15, velocity: LIFT, colorOverLifetime: bandsAt([[0, p[3], 1], [0.55, p[3], 0.6]]),
    sizeOverLifetime: POP, render: sprite('puff', 1),
  }),
  em({
    id: 'pop_core', phase: 'impact', lifetime: 0.16, size: 1.35, rotation: 15, velocity: LIFT, colorOverLifetime: bandsAt([[0, p[4], 1]]),
    sizeOverLifetime: POP, render: sprite('puff', 1),
  }),
];

export default defineEffect({
  id: 'impact_surface/flesh',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.7 },
    { name: 'dissipation', start: 0.7, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) },
    neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, recolour(e.colorOverLifetime, toNeutral())])) },
  },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.012, frequency: 22, seconds: 0.07 }] },
  rigView: 'elevated',
});
