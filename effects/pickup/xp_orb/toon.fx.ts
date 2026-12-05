// pickup/xp_orb, toon: marks an experience orb to collect and confirms the collection. Loop (idle): a round orb, soft
// where the gem is faceted and crisp. The shape is a solid banded mass (dark outline band, a wide saturated body, a
// light band, a small near-white core) that swells gently on the 0.8 s beat, so it reads on a light ground too; a
// small, low glow breathes just past the outline (two copies crossfade half a beat apart, so it never pops) and stays
// secondary; one arcane crescent spins steadily around it in toon steps, and small
// motes that float up off it. Proc (collect): the orb swells and is sucked in, a hard ring snaps inward (an implode,
// not the coin's burst), and its motes streak straight up toward the player. Numbers are art, tuned by
// eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml arcane ramp, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;
const BEAT = 0.8;
/** The body swells on the beat and is back to its rest size at birth and death, so a copy hands over unseen. */
/** The swirl turns once per loop in this many stepped angles. */
const SWIRL_STEPS = 12;
const SWIRL_STEP = LOOP_END / SWIRL_STEPS;
const BREATH:[number, number][] = [[0, 1], [0.12, 1.1], [0.3, 1.02], [0.6, 0.96], [1, 1]];

/** One band of the orb body: one copy per beat (a hair of overlap at rest size), opaque, so the hand-over is invisible. */
const band = (id: string, size: number, color: string, texture: 'disc' | 'ring_hard' = 'disc', order = 0): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 3, lifetime: BEAT + 0.02, speed: 0, size, rate: 1 / BEAT,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
  colorOverLifetime: bandsAt([[0, color, 1]]), sizeOverLifetime: BREATH,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order },
});

const build = (p: Palette): Emitter[] => [
  // Glow halo: soft, low alpha, breathing; two copies half a beat apart fade in and out, so the sum is steady.
  {
    id: 'halo', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3, lifetime: BEAT, speed: 0, size: 0.78,
    rate: 2 / BEAT, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: p[2], a: 0 }, { t: 0.5, color: p[2], a: 0.3 }, { t: 1, color: p[2], a: 0 }],
    sizeOverLifetime: [[0, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  // Orb body, back to front: a dark rim ring (reads on light ground), the saturated body, a light band, the core.
  band('rim', 0.53, p[1]),
  band('body', 0.46, p[2]),
  band('light', 0.3, p[3]),
  band('core', 0.14, p[4]),
  // Swirl: one arcane crescent behind the orb (its arc peeks out past the edge) spins clockwise, one turn per loop, in
  // toon steps: one copy per step at the next angle, each held two steps, the older half a faded ghost of the same hue.
  // One emitter per step (fixed angle, one burst per loop), all on one material so they share a batch.
  ...Array.from({ length: SWIRL_STEPS }, (_, k): Emitter => ({
    id: `swirl_${k}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: SWIRL_STEP * 2, speed: 0, size: 0.72, rate: 0, bursts: [{ time: k * SWIRL_STEP, count: 1 }],
    shape: { type: 'point' }, space: 'local', rotation: -k * (360 / SWIRL_STEPS),
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[2], 0.4]]),
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: -1 },
  })),
  // Motes: small dots float up off the orb and step down in value.
  {
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.8, 1.1], speed: [0.05, 0.15], size: [0.045, 0.07], rate: 6, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.4, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.75, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Collect: the orb swells (light band, inside the dark outline band) and is sucked in to nothing.
  {
    id: 'pop', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 0.44, rate: 0, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.45], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Collect: a hard ring snaps inward onto the orb (an implode).
  {
    id: 'ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 1.25, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[3], 1], [0.8, p[4], 1]]),
    sizeOverLifetime: [[0, 1.1], [0.6, 0.5], [1, 0.25]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Collect: the motes streak straight up toward the player, fast, and step down.
  {
    id: 'streaks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.3, 0.42], speed: [0.2, 0.6], size: [0.06, 0.09], rate: 0, bursts: [{ time: 0.12, count: 8 }],
    shape: { type: 'sphere', radius: 0.16 }, space: 'world', velocity: [0, 4.2, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'pickup/xp_orb',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'mobile' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: {} } },
  emitters: build(ARCANE),
});
