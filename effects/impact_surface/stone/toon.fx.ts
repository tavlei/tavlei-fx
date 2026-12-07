// impact_surface/stone, toon (physical): a shot hits hard rock. Impact: a sharp white chip spark (a four-point
// star with a dark back) for two frames with a few short white sparks, and a chipped crater snaps into the rock (a
// spiky pale rim, a dark pit). A wide flat fan of angular grey chips and finer gravel is thrown out fast and skitters,
// bouncing twice. Linger: a dense, compact ball of grey dust swells at the crater and HANGS low with outlined lobes,
// barely rising. Dissipation: the dust steps down in value and alpha and shrinks, gravel settles, the crater lasts.
// Own sandstone ramp (greyer than the physical ramp); every band has its own luminance for the neutral tint.
// Basic tier, elevated view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Stone, dark to light: crevice, weathered rock, sandstone grey, chipped face, warm white. */
const STONE: Palette = ['#262019', '#5e5244', '#94826a', '#c8b89c', '#f4ecdc'];
/** Neutral tint: a cool slate ramp (pure grey reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'puff' | 'flash' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
/** Hard chips skitter: lively bounce. */
const skitter = { plane: 'ground' as const, bounce: 0.4, dampen: 0.6, lifetimeLoss: 0.3 };
const pitPop: [number, number][] = [[0, 0.3], [0.05, 1.12], [0.1, 1], [1, 1]];
/** Dust: swells fast, hangs, shrinks late. */
const hang: [number, number][] = [[0, 0.3], [0.12, 0.95], [0.65, 1.08], [1, 0]];

function build(p: Palette): Emitter[] {
  const dustSub = { sub: true, space: 'world' as const, maxParticles: 9, lifetime: 1.0, velocity: [0, 0.12, 0] as [number, number, number], sizeOverLifetime: hang, rotation: 25 };
  return [
    // Crater: a spiky pale rim, then the dark pit inside; outlasts everything and steps down.
    em({ id: 'pit_rim', phase: 'impact', lifetime: 1.4, size: 2.0, rotation: 25, sizeOverLifetime: pitPop,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.4, p[2], 1], [0.8, p[2], 0.5]]), render: flat('flash', -2) }),
    em({ id: 'pit_chip', phase: 'impact', lifetime: 1.4, size: 1.45, rotation: 58, sizeOverLifetime: pitPop,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[1], 1], [0.8, p[1], 0.5]]), render: flat('flash', -2) }),
    em({ id: 'pit', phase: 'impact', lifetime: 1.4, size: 0.9, rotation: 40, sizeOverLifetime: pitPop,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.8, p[0], 0.5]]), render: flat('puff', -1) }),
    // Dense dust: unseen carriers go a short way out and up; each leaves an outlined grey lobe that hangs.
    em({ id: 'dust_seed', phase: 'impact', lifetime: [0.08, 0.18], size: 0.05, speed: [2.2, 3.2], maxParticles: 9,
      bursts: [{ time: 0.03, count: 8 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.6, 0],
      colorOverLifetime: hidden, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'dust_back' }, { trigger: 'death', emitter: 'dust' }] }),
    em({ id: 'dust_back', ...dustSub, size: [1.08, 1.2], colorOverLifetime: bandsAt([[0, p[0], 1], [0.55, p[1], 0.8], [0.8, p[1], 0.45]]), render: sprite('puff') }),
    em({ id: 'dust', ...dustSub, size: [0.9, 1.0], colorOverLifetime: bandsAt([[0, p[3], 1], [0.1, p[2], 1], [0.5, p[1], 0.85], [0.8, p[1], 0.45]]), render: sprite('puff') }),
    // Chips: angular grey pieces in a wide flat fan, skittering.
    em({ id: 'chips', phase: 'impact', lifetime: [0.7, 0.95], size: [0.28, 0.38], speed: [2.7, 3.5], maxParticles: 12,
      bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 2.4, 0], gravity: 12, rotation: [0, 360],
      collision: skitter, colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('star', 1) }),
    // Gravel: finer dark bits, more of them, a little slower.
    em({ id: 'gravel', phase: 'impact', lifetime: [0.6, 0.85], size: [0.12, 0.17], speed: [2.4, 3.4], maxParticles: 20,
      bursts: [{ time: 0.01, count: 18 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2, 0], gravity: 12, rotation: [0, 360],
      collision: skitter, colorOverLifetime: bandsAt([[0, p[2], 1], [0.3, p[0], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('star', 1) }),
    // Sparks: a few short white streaks off the strike.
    em({ id: 'sparks', phase: 'impact', lifetime: [0.12, 0.18], size: [0.14, 0.18], speed: [3, 4.5], maxParticles: 6,
      bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0, 2, 0], gravity: 6,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 1], [1, 0.3]], render: streak(0.05) }),
    // Strike: a sharp four-point star, two frames, dark-backed.
    em({ id: 'strike_back', phase: 'impact', lifetime: 0.09, size: 1.5, rotation: 8, colorOverLifetime: bandsAt([[0, p[0], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.4]], render: sprite('star', 2) }),
    em({ id: 'strike', phase: 'impact', lifetime: 0.08, size: 1.2, rotation: 8, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.4]], render: sprite('star', 2) }),
  ];
}

const emitters = build(STONE);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/stone',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(STONE) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 35, seconds: 0.07 }] },
  rigView: 'elevated',
});
