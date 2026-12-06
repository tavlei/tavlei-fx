// status/regen, toon (nature; basic): a regenerating unit. Loop: slow green motes and plus-shaped sparkles (four-point
// stars) rise off the body, small leaves tumble up now and then, and a thin pale ring climbs the body once per beat
// (outlined), thin green wisps stream up round it over a held outlined ground ring. Proc (the buff starts or is refreshed): a heal pulse, a hard ring snaps out on the
// ground and a burst of sparkles pops up. Outro: the ground ring shrinks away as one last pale ring lifts off and the last sparkles float off. Every layer
// leaves by shrinking or by stepped alpha in green, never a see-through dark fade. Small and low
// saturation (basic tier). Loop emitters run at rates whose count per loop period is a whole number and every copy is
// alike, so the seam does not show. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Nature ramp of taxonomy/element.yaml, dark to light. */
const N = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 2;
const END = 2.6;
/** Rising layers: light green first, stepping to mid and dark green as they rise. */
/** Every layer leaves by shrinking, never by a see-through fade (a low-alpha dark green reads as a grey smear on light
 * ground); rings that must thin step their alpha over the last few frames, in green, never near-black. */
const rise = () =>
  bandsAt([[0, N[3], 1], [0.35, N[2], 1], [0.7, N[1], 1]]);

/** A held flat ground ring: identical short copies in the loop, one copy in the outro that shrinks away. */
const held = (id: string, size: number, color: Gradient): Emitter[] => {
  const base = {
    anchor: 'source' as const, maxParticles: 4, speed: 0, size, shape: { type: 'point' as const }, space: 'local' as const,
    colorOverLifetime: color, render: { mode: 'horizontal' as const, texture: 'ring_hard' as const, blend: 'alpha' as const, intensity: 1 },
  };
  return [
    { ...base, id, phase: 'loop', loop: true, lifetime: 0.1, rate: 20, bursts: [{ time: 0, count: 1 }] },
    { ...base, id: `${id}_out`, phase: 'outro', loop: false, lifetime: 0.6, rate: 0, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 1], [0.25, 1.06], [0.5, 0.9], [1, 0]] },
  ];
};

export default defineEffect({
  id: 'status/regen',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  // Draw order is emitter order inside one texture batch: dark backs before their light fronts.
  emitters: [
    {
      // Proc: the heal pulse on the ground, outlined.
      id: 'pulse_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.5, speed: 0, size: 1.9, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[1], 1], [0.6, N[1], 0.55], [0.8, N[1], 0.2]]),
      sizeOverLifetime: [[0, 0.2], [0.3, 0.95], [1, 1.1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      id: 'pulse', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.5, speed: 0, size: 1.8, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.25, N[3], 1], [0.6, N[3], 0.55], [0.8, N[2], 0.2]]),
      sizeOverLifetime: [[0, 0.2], [0.3, 0.95], [1, 1.1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    // Held ground ring under the unit for the whole loop (identical copies: lifetime 0.1 s, 20 a second), outlined, so
    // the buff reads on light and dark ground and the loop has a steady base. Outro copies shrink it away.
    ...held('mark_back', 1.3, bandsAt([[0, N[0], 0.85]])),
    ...held('mark', 1.22, bandsAt([[0, N[2], 1]])),
    {
      // The climbing ring: one per beat (1.0 s, two per loop period), thin, pale, narrowing as it climbs.
      id: 'climb_back', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
      lifetime: 0.8, speed: 0, size: 1.03, rate: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0],
      colorOverLifetime: bandsAt([[0, N[1], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.15, 1.05], [0.3, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      id: 'climb', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
      lifetime: 0.8, speed: 0, size: 1.0, rate: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.15, N[3], 1], [0.5, N[2], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.15, 1.05], [0.3, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Wisps: thin upright green streaks rising round the body (the status tint/linger layer), dark outline first.
      id: 'wisps', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [0.8, 1], speed: 0, size: [0.09, 0.11], rate: 4, bursts: [{ time: 0, count: 3 }], shape: { type: 'circle', radius: 0.42 }, space: 'world',
      velocity: [0, 0.6, 0], colorOverLifetime: bandsAt([[0, N[3], 1], [0.4, N[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.5, texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    // Plus-sparkles rising slowly off the body, mid greens so they read on light and dark ground.
    {
      id: 'plus', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
      lifetime: [0.9, 1.1], speed: 0, size: [0.24, 0.3], rate: 5, bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.45 }, space: 'world',
      velocity: [0, 0.9, 0], colorOverLifetime: rise(), sizeOverLifetime: [[0, 0.2], [0.15, 1.15], [0.3, 1], [1, 0.2]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Outro: one last pale ring lifts off the ground as the ground ring shrinks away, and the last sparkles float off.
      id: 'last_climb', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.55, speed: 0, size: 1.1, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 1.3, 0],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.15, N[3], 1], [0.5, N[2], 1]]),
      sizeOverLifetime: [[0, 0.9], [0.2, 1.05], [0.6, 0.8], [1, 0]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      id: 'last_plus', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6,
      lifetime: [0.45, 0.6], speed: [0.2, 0.4], size: [0.2, 0.26], rate: 0, bursts: [{ time: 0.02, count: 5 }],
      shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0, 0.9, 0],
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.4, N[2], 1]]), sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.5, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Proc: a burst of plus-sparkles popping up and out.
      id: 'burst', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
      lifetime: [0.45, 0.55], speed: [1.2, 1.8], size: [0.2, 0.26], rate: 0, bursts: [{ time: 0.02, count: 8 }],
      shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 1.4, 0], gravity: 1.5, rotation: [-15, 15],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.25, N[3], 1], [0.55, N[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.4, 1], [1, 0.1]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Round motes drifting up, smaller than the sparkles.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20,
      lifetime: [0.9, 1.2], speed: 0, size: [0.07, 0.09], rate: 4, bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world',
      velocity: [0, 0.8, 0], noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: rise(), sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Small leaves tumbling up now and then.
      id: 'leaves', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: [0.9, 1.1], speed: 0, size: [0.15, 0.18], rate: 2, bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.45 }, space: 'world',
      velocity: [0.25, 0.7, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.4, N[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [1, 0.3]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    },
  ],
});
