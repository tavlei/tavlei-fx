// beam/laser, toon: a thin, straight, sustained laser from the caster to the target. Anticipation: a hard orb charges
// on the caster's hand and small motes rush into it. Release: the beam snaps across, popping wider than its hold width
// for a few frames. Hold: a tight beam in three flat bands (dark outer sleeve, saturated mid, a near-white core) with a
// steady on-twos width flicker; the muzzle flare holds at the source and the hit point repeats its hit: a hard star
// flare, ring pulses and short sparks. Dissipation: the beam thins to a thread from the outside in and the flares pop
// off. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The beam is a flat-shaded cylinder mesh from the source along the aimed +X axis (the rig's from/to span).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const TECH: Palette = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Tube length (m): the rig's 2 m from/to span plus the disc mask's rounded ends (the mask covers ~90 % of the uv length). */
const SPAN = 2.2;
const HOLD = 0.9; // seconds the beam stays on

/** A flat-shaded cylinder from the source along the aimed +X axis: constant width, unlit, one flat band. rotation3d
 * (XYZ): z -90 lays the cone's +Y along +X, x 90 turns it about its own axis so the camera sees the middle of the
 * `disc` mask's u range (straight edges, rounded ends). */
const tube = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: SPAN, segments: 24 });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };

/** One band of the beam: snaps on wide, holds with a stepped on-twos flicker, thins out. Width changes are separate
 * tubes (a mesh scales uniformly, so scaling would also change the length). */
const band = (id: string, r: number, order: number, color: (p: Palette) => string): ((p: Palette) => Emitter[]) => (p) => [
  {
    // Release: the band snaps on at 1.6x its hold width for two steps, then 1.25x.
    id: `${id}_snap`, phase: 'release', ...along, loop: false, maxParticles: 2,
    lifetime: 0.06, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, order === 2 ? p[4] : color(p), 1]]),
    render: { mode: 'mesh', mesh: tube(r * 1.6), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    id: `${id}_settle`, phase: 'release', ...along, loop: false, maxParticles: 2,
    lifetime: 0.07, speed: 0, size: 1, rate: 0, bursts: [{ time: 0.05, count: 1 }],
    colorOverLifetime: bandsAt([[0, color(p), 1]]),
    render: { mode: 'mesh', mesh: tube(r * 1.25), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    // Hold: a new tube every 1/12 s that lives one step, alternating a hair wider or thinner (stepped flicker).
    id, phase: 'hold', ...along, loop: true, maxParticles: 4,
    lifetime: 1 / 12 + 0.01, speed: 0, size: [0.97, 1.03], rate: 12, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, color(p), 1]]),
    render: { mode: 'mesh', mesh: tube(r), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    // Dissipation: the band thins to a thread and is gone; the outer band goes first.
    id: `${id}_off`, phase: 'dissipation', ...along, loop: false, maxParticles: 2,
    lifetime: 0.16 - order * 0.04, speed: 0, size: 1, rate: 0, bursts: [{ time: 0.02 + order * 0.05, count: 1 }],
    colorOverLifetime: bandsAt([[0, color(p), 1]]),
    render: { mode: 'mesh', mesh: tube(r * 0.5), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
];

const flare = (o: Pick<Emitter, 'id' | 'phase' | 'anchor' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', ...o,
});

const build = (p: Palette): Emitter[] => [
  // Anticipation: a hard banded orb charges on the hand; motes rush in.
  flare({
    id: 'charge', phase: 'anticipation', anchor: 'source', lifetime: 0.3, size: 0.42,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1], [0.8, p[4], 1]]),
    sizeOverLifetime: [[0, 0.1], [0.7, 0.8], [0.85, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  flare({
    id: 'motes', phase: 'anticipation', anchor: 'source', lifetime: 0.25, size: [0.05, 0.08], speed: -2.6, maxParticles: 16,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.6 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // The beam, three flat bands from the outside in.
  ...band('sleeve', 0.15, 0, (q) => q[1])(p),
  ...band('beam', 0.095, 1, (q) => q[2])(p),
  ...band('core', 0.04, 2, (q) => q[4])(p),
  // Muzzle flare at the source: a hard star that pops, then holds and flickers.
  flare({
    id: 'muzzle_pop', phase: 'release', anchor: 'source', lifetime: 0.14, size: 0.9, rotation: [0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'muzzle', phase: 'hold', anchor: 'source', lifetime: 1 / 12 + 0.01, size: [0.42, 0.52], rate: 12, loop: true, rotation: [0, 60],
    colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // The hit point repeats its hit: a star flare, ring pulses and short sparks.
  flare({
    // Dark backing star under the white pop, so the hit reads on a light background too.
    id: 'hit_pop_back', phase: 'release', anchor: 'target', lifetime: 0.16, size: 1.3, rotation: [15, 15],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'hit_pop', phase: 'release', anchor: 'target', lifetime: 0.16, size: 1.05, rotation: [15, 15],
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.75, p[3], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'hit', phase: 'hold', anchor: 'target', lifetime: 1 / 12 + 0.01, size: [0.55, 0.7], rate: 12, loop: true, rotation: [0, 60],
    colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'hit_core', phase: 'hold', anchor: 'target', lifetime: 1 / 12 + 0.01, size: [0.22, 0.28], rate: 12, loop: true,
    colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  flare({
    id: 'hit_ring', phase: 'hold', anchor: 'target', lifetime: 0.25, size: 1, rate: 5, loop: true, maxParticles: 4,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.75, p[1], 0.7]]),
    sizeOverLifetime: [[0, 0.3], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'sparks', phase: 'hold', anchor: 'target', lifetime: [0.18, 0.26], size: [0.06, 0.08], speed: [2.5, 4], rate: 40, loop: true,
    maxParticles: 16, shape: { type: 'sphere', radius: 0.05 }, space: 'world', gravity: 6,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Off: the end flares pop and shrink.
  flare({
    id: 'hit_off', phase: 'dissipation', anchor: 'target', lifetime: 0.2, size: 0.7,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.7, p[1], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'beam/laser',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.3 + 0.12 + HOLD + 0.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'release', start: 0.3, end: 0.42 },
    { name: 'hold', start: 0.42, end: 0.42 + HOLD },
    { name: 'dissipation', start: 0.42 + HOLD, end: 0.42 + HOLD + 0.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) }, tech: { gradients: grads(TECH) } },
  emitters: build(FIRE),
  lights: [
    { id: 'beam_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2], [1, 2]], range: 1.6 },
  ],
});
