// impact_surface/metal, toon (physical): a shot hits a steel plate on the ground. Impact: a four-point white-hot star
// with an orange rim pops for two frames with a burst of white blades, and a wide fan of bright orange sparks sprays up
// and out; the sparks arc down, bounce off the ground and skitter, cooling from white to orange to deep red. Fast low
// flecks skid along the plate. Linger: a dent (a dark pressed-in rim ring with a lit lip on its far side) holds under a
// round white-hot dot with a dark rim band that cools orange -> red -> dark red; a second, smaller wave of bright short
// sparks kicks off the hot spot and bounces. No dust, no smoke. Dissipation: dot and dent step down in alpha and go.
// Own ember ramp (white -> orange -> red) and an explicit neutral element (cool slate ramp, mapped stop by stop); every
// band has its own luminance. Basic tier, elevated rig view. Numbers are art, tuned by eye on the factory renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Hot metal ramp, dark to light: cold red-brown, deep red, orange, amber, white-hot. */
const HOT: Palette = ['#3a1a12', '#a83a14', '#e8701c', '#ffb040', '#fff4e0'];
const p = HOT;
/** Cool slate ramp for the explicit neutral element, dark to light (as death/electrocute): outline, body, rim, core. */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Neutral gradients: every colour of the authored ones swapped through `map` (band times and alphas kept). */
const recolour = (g: Gradient, map: Record<string, string>): Gradient => g.map((k) => ({ ...k, color: map[k.color] ?? k.color }));
/** Own ramp -> neutral, stop by stop; extra colours to slate stops of their own luminance. */
const toNeutral = (): Record<string, string> => ({ ...Object.fromEntries(HOT.map((c, i) => [c, NEUTRAL[i]!])), [STEEL.shadow]: '#2c3644', [STEEL.lip]: '#a2b0c0' });

/** Steel of the plate: dent shadow and the lit lip. */
const STEEL = { shadow: '#3c4048', lip: '#9aa2ae' };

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
type Tex = 'disc' | 'star' | 'ring_hard' | 'streak' | 'crescent';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
/** The hot point pops a little oversize, then shrinks as it cools (both bands share it, so the rim stays even). */
const HOT_SHRINK: [number, number][] = [[0, 1.3], [0.1, 1], [0.5, 0.85], [1, 0.6]];
const DENT_POP: [number, number][] = [[0, 0.4], [0.06, 1.12], [0.12, 1], [1, 1]];

const emitters: Emitter[] = [
  // Dent: a dark pressed-in rim ring in the plate with a lit lip on its far side; it fades out in steps at the end.
  em({
    id: 'dent', phase: 'impact', lifetime: 1.0, size: 1.9, rotation: 20,
    colorOverLifetime: bandsAt([[0, p[2], 0.9], [0.1, STEEL.shadow, 0.85], [0.7, STEEL.shadow, 0.5], [0.85, STEEL.shadow, 0.2]]),
    sizeOverLifetime: DENT_POP, render: flat('ring_hard', -1),
  }),
  em({
    id: 'dent_lip', phase: 'impact', lifetime: 1.0, size: 1.55, rotation: 200,
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.1, STEEL.lip, 0.75], [0.7, STEEL.lip, 0.45], [0.85, STEEL.lip, 0.2]]),
    sizeOverLifetime: DENT_POP, render: flat('crescent', -1),
  }),
  // Hot dot: a round white-hot point with a dark rim band; it cools to orange, red, then dark red, shrinks a little and
  // steps down in alpha before it goes (no pop at the end).
  em({
    id: 'hot_rim', phase: 'impact', lifetime: 1.0, size: 1.3,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.4, p[0], 1], [0.8, p[0], 0.45]]),
    sizeOverLifetime: HOT_SHRINK, render: flat('disc', 0),
  }),
  em({
    id: 'hot_dot', phase: 'impact', lifetime: 1.0, size: 1.0,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.22, p[2], 1], [0.55, p[1], 1], [0.8, p[1], 0.45]]),
    sizeOverLifetime: HOT_SHRINK, render: flat('disc', 0),
  }),
  // Spark spray: a wide upward fan; white-hot to orange to deep red; they fall back and bounce on the plate.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.55, 0.85], size: [0.2, 0.26], speed: [2.2, 3.4], maxParticles: 44,
    bursts: [{ time: 0, count: 30 }, { time: 0.04, count: 10 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [0, 4.9, 0], gravity: 12, collision: { plane: 'ground', bounce: 0.45, dampen: 0.55, lifetimeLoss: 0.25 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.38, p[2], 1], [0.65, p[1], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [1, 0.6]], render: streak(0.075),
  }),
  // Skids: fast low flecks that skip along the plate and bounce on it.
  em({
    id: 'skids', phase: 'impact', lifetime: [0.3, 0.45], size: [0.16, 0.2], speed: [3, 4], maxParticles: 16,
    bursts: [{ time: 0.01, count: 12 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [0, 1.2, 0], gravity: 16, collision: { plane: 'ground', bounce: 0.55, dampen: 0.45, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]], render: streak(0.05),
  }),
  // Second wave: a smaller burst of bright short sparks kicked off the hot spot, bouncing low (frames 4-8).
  em({
    id: 'sparks_late', phase: 'linger', lifetime: [0.35, 0.5], size: [0.16, 0.2], speed: [1.4, 2.4], maxParticles: 14,
    bursts: [{ time: 0.18, count: 12 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    velocity: [0, 2.8, 0], gravity: 12, collision: { plane: 'ground', bounce: 0.5, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 1.1], [1, 0.5]], render: streak(0.06),
  }),
  // Flash spikes: a ring of short white-hot blades that shoot out of the hit for two frames.
  em({
    id: 'spikes', phase: 'impact', lifetime: [0.08, 0.11], size: [0.34, 0.42], speed: [11, 14], maxParticles: 14,
    bursts: [{ time: 0, count: 11 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 3, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 1.2], [1, 0.6]], render: { ...streak(0.035), order: 1 },
  }),
  // Flash: a small four-point white-hot star with a red-orange rim band, two frames, over everything.
  em({
    id: 'flash_rim', phase: 'impact', lifetime: 0.12, size: 2.6, rotation: 30, colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.3]], render: sprite('star', 1),
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.11, size: 2.05, rotation: 30, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.3]], render: sprite('star', 1),
  }),
];

export default defineEffect({
  id: 'impact_surface/metal',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) },
    neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, recolour(e.colorOverLifetime, toNeutral())])) },
  },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 34, seconds: 0.07 }] },
  rigView: 'elevated',
});
