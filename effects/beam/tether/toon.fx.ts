// beam/tether, toon (arcane, dark, nature; damage): a sustained tether from source to target. The caster's hand
// charges with a banded orb (anticipation), the tether shoots across and snaps on with a hit pop at the target
// (release, impact), then holds: a banded beam of hard discs streaming from source to target (dark outline, saturated
// body, light core, each a dense stream so it reads as one solid tapered band), a thin wobbling strand twisting around
// it, small stars riding along it, a flare at the source and a repeating hit at the target (a ring and a star pop
// every 0.3 s, small sparks). At the end the beam thins out from the source and the hit fades. Alpha-blended flat
// bands with a dark outline throughout, so it reads on dark and light backgrounds; the only additive layer is a low
// glow at the hit. One look, recoloured per element. Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Beam speed (m/s) and the life that carries a particle exactly from source to target (rig distance 2 m). */
const SPEED = 9;
const REACH = 2 / SPEED;

const gradients = (p: Palette): Record<string, Gradient> => ({
  charge_back: bandsAt([[0, p[0], 1]]),
  charge: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
  shot: bandsAt([[0, p[4], 1]]),
  hit_ring_back: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.5]]),
  hit_ring: bandsAt([[0, p[3], 1], [0.6, p[2], 0.7]]),
  hit_glow: [{ t: 0, color: p[2], a: 0 }, { t: 0.3, color: p[2], a: 0.25 }, { t: 0.7, color: p[2], a: 0.25 }, { t: 1, color: p[2], a: 0 }],
  outline: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[2], 1]]),
  core: bandsAt([[0, p[4], 1]]),
  strand: bandsAt([[0, p[3], 1]]),
  riders: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flare_back: bandsAt([[0, p[0], 1]]),
  flare: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
  pulse_back: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.5]]),
  pulse: bandsAt([[0, p[3], 1], [0.6, p[2], 0.7]]),
  pop_back: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

/** A stream along the beam: aimed, local space, from source to target. */
const stream = (id: string, size: Emitter['size'], rate: number, order: number, o: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'hold', anchor: 'source', aim: true, loop: true, maxParticles: 64,
  lifetime: REACH, speed: 0, size, rate, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', velocity: [SPEED, 0, 0], colorOverLifetime: [],
  render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order },
  ...o,
});

/** A blob at one end that is renewed steadily so it never blinks (constant colour and size). */
const steady = (id: string, anchor: 'source' | 'target', size: number, texture: 'disc' | 'star', order: number, o: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'hold', anchor, loop: true, maxParticles: 4,
  lifetime: 0.3, speed: 0, size, rate: 5, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.9], [0.5, 1.08], [1, 0.9]],
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order },
  ...o,
});

const emitters: Emitter[] = [
  // Anticipation: the hand charges a banded orb that grows with a slight squash before the release.
  steady('charge_back', 'source', 0.5, 'disc', 3, {
    phase: 'anticipation', loop: false, rate: 0, lifetime: 0.25, maxParticles: 1,
    sizeOverLifetime: [[0, 0.2], [0.8, 1], [1, 0.8]],
  }),
  steady('charge', 'source', 0.36, 'disc', 4, {
    phase: 'anticipation', loop: false, rate: 0, lifetime: 0.25, maxParticles: 1,
    sizeOverLifetime: [[0, 0.2], [0.8, 1], [1, 0.8]],
  }),
  // Release: a bright head shoots across and lands on the target.
  {
    id: 'shot', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: REACH, speed: 0, size: 0.28, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [SPEED, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
  },
  // Impact: the hit snaps on: a ring and a glow at the target.
  {
    id: 'hit_ring_back', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 1.2, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.4, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'hit_ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 1.1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.4, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'hit_glow', phase: 'hold', anchor: 'target', loop: true, maxParticles: 4,
    lifetime: 0.6, speed: 0, size: 1.1, rate: 2.5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  // Hold: the beam itself, outline under body under core.
  stream('outline', 0.42, 90, 0),
  stream('body', 0.3, 90, 1),
  stream('core', 0.12, 90, 2),
  // A thin strand wobbling around the beam (noise sideways), and small stars riding along it.
  stream('strand', 0.06, 70, 3, { noise: { strength: 0.22, frequency: 2.5, scrollSpeed: 3, octaves: 1 } }),
  stream('riders', [0.11, 0.15], 9, 3, {
    lifetime: REACH * 2, velocity: [SPEED / 2, 0, 0], shape: { type: 'sphere', radius: 0.06 }, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Source flare and the repeating hit at the target.
  steady('flare_back', 'source', 0.4, 'disc', 3),
  steady('flare', 'source', 0.28, 'disc', 4),
  {
    id: 'pulse_back', phase: 'hold', anchor: 'target', loop: true, maxParticles: 3,
    lifetime: 0.3, speed: 0, size: 0.95, rate: 3.33, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.4, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'pulse', phase: 'hold', anchor: 'target', loop: true, maxParticles: 3,
    lifetime: 0.3, speed: 0, size: 0.86, rate: 3.33, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.4, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
  steady('pop_back', 'target', 0.6, 'star', 3, { sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.9], [1, 0.6]], rotation: [0, 360] }),
  steady('pop', 'target', 0.44, 'star', 4, { sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.9], [1, 0.6]], rotation: [0, 360] }),
  {
    id: 'sparks', phase: 'hold', anchor: 'target', loop: true, maxParticles: 16,
    lifetime: [0.2, 0.3], speed: [2, 3.2], size: [0.05, 0.07], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: gradients(p) }]));
const BASE = ELEMENTS.arcane!.gradients;

export default defineEffect({
  id: 'beam/tether',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.25 },
    { name: 'release', start: 0.25, end: 0.25 + REACH },
    { name: 'impact', start: 0.25 + REACH, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.9 },
    { name: 'dissipation', start: 1.9, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 3], [1, 2]], range: 3 },
    { id: 'hold', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2], [0.5, 2.4], [1, 2]], range: 3 },
    { id: 'fade', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 2], [1, 0]], range: 3 },
  ],
});
