// impact_surface/stone, toon (physical): a shot hits hard rock. Impact: a short spray of white chip sparks and a
// pale outlined puff of rock powder bursts at the strike, and a chipped crater snaps into the rock (a spiky grey rim
// round a dark pit). Chunky angular rock pieces (low-poly pyramids, lit faces flat) are thrown up and out, arc over,
// fall and bounce. Linger: a dense grey dust cloud billows out of the crater in staggered lobes, each lobe swelling
// and drifting, keeping its outline and its 2-3 value bands. Dissipation: the lobes step darker and shrink away one
// by one, gravel settles, and the crater steps down and shrinks last.
// Own cool grey stone ramp (the physical ramp is warm brown, dirt is brown); every band has its own luminance.
// Basic tier, elevated view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Stone, dark to light: crevice, slate, granite, chipped face, white. A cool blue-grey, never brown. */
const STONE: Palette = ['#1e2128', '#4a515e', '#7f8897', '#b7bfca', '#eef1f5'];
/** Neutral tint: a cool slate ramp (pure grey reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
/** Outlined lobed puff (dark outline, mid band, light body baked in; the gradient tints it). */
const LOBE = { file: 'textures/toon/frost_puff.png' } as const;
const lobe = (order?: number) => ({ mode: 'billboard' as const, texture: LOBE, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: 'flash' | 'puff', order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
/** A chunky rock: a four-sided pyramid frustum, drawn flat (unlit), tumbled by a random 3D rotation. */
const rock = { mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.18, height: 0.8, segments: 4 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: 1 };
/** Hard chips skitter, then stop. */
const skitter = { plane: 'ground' as const, bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.3 };
const pitPop: [number, number][] = [[0, 0.3], [0.05, 1.12], [0.1, 1], [0.8, 1], [1, 0.6]];
/** Dust lobe: swells, keeps growing slowly while it drifts, shrinks away at the end. */
const billow: [number, number][] = [[0, 0.25], [0.2, 0.85], [0.7, 1.05], [1, 0]];

/** One dense outlined dust lobe: swells, drifts out and a little up, steps darker, shrinks away. */
const dustLobe = (p: Palette) => ({
  lifetime: [0.75, 1.05] as [number, number], size: [1.0, 1.3] as [number, number], speed: [0.3, 0.9] as [number, number],
  shape: { type: 'sphere' as const, radius: 0.25 }, space: 'world' as const, velocity: [0, 0.35, 0] as [number, number, number], rotation: [0, 360] as [number, number],
  colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]), sizeOverLifetime: billow, render: lobe(),
});

function build(p: Palette): Emitter[] {
  return [
    // Crater: a spiky grey rim round a dark pit; it steps down and shrinks a little at the end.
    em({ id: 'pit_rim', phase: 'impact', lifetime: 1.5, size: 2.0, rotation: 25, sizeOverLifetime: pitPop,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.4, p[2], 1], [0.8, p[2], 0.5]]), render: flat('flash', -2) }),
    em({ id: 'pit', phase: 'impact', lifetime: 1.5, size: 0.95, rotation: 40, sizeOverLifetime: pitPop,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.45, p[1], 1], [0.75, p[1], 0.5]]), render: flat('puff', -1) }),
    // Dust: dense outlined lobes billow out of the crater in staggered waves, drifting outward and a little up.
    // Burst times count from the start of the emitter's phase and must fall inside it: later waves sit on linger.
    em({ ...dustLobe(p), id: 'dust', phase: 'impact', maxParticles: 10, bursts: [{ time: 0.02, count: 5 }, { time: 0.07, count: 4 }] }),
    em({ ...dustLobe(p), id: 'dust_late', phase: 'linger', maxParticles: 10, bursts: [{ time: 0.04, count: 4 }, { time: 0.16, count: 3 }] }),
    // Rocks: chunky angular pieces thrown up and out; they tumble, fall and bounce.
    em({ id: 'rocks', phase: 'impact', lifetime: [0.8, 1.0], size: [0.34, 0.46], speed: [2.2, 3], maxParticles: 10,
      bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 3.4, 0], gravity: 12,
      rotation3d: [[0, 360], [0, 360], [0, 360]], collision: skitter,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: rock }),
    // Gravel: small dark grit, more of it, falling back around the crater.
    em({ id: 'gravel', phase: 'impact', lifetime: [0.6, 0.85], size: [0.1, 0.15], speed: [2, 3], maxParticles: 20,
      bursts: [{ time: 0.01, count: 16 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.6, 0], gravity: 12, rotation: [0, 360],
      collision: skitter, colorOverLifetime: bandsAt([[0, p[2], 1], [0.3, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } }),
    // Chip sparks: short white streaks off the strike.
    em({ id: 'sparks', phase: 'impact', lifetime: [0.12, 0.18], size: [0.16, 0.2], speed: [3.4, 4.8], maxParticles: 10,
      bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0, 2.4, 0], gravity: 6,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 1], [1, 0.3]], render: streak(0.06) }),
    // Powder burst: a pale outlined puff of rock powder at the strike, two frames, squashed wide.
    em({ id: 'burst', phase: 'impact', lifetime: 0.12, size: 1.3, rotation: 15, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.7]], render: lobe() }),
  ];
}

const emitters = build(STONE);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/stone',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(STONE) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 35, seconds: 0.07 }] },
  rigView: 'elevated',
});
