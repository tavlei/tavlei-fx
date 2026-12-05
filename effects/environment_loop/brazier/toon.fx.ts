// environment_loop/brazier, toon: fire in a raised bowl, seen from the elevated rig view. Intro: the coals catch with a
// scale pop; loop: a wide, low crown of many short tongues in three flat bands over a banded bed of coals (dark red rim,
// orange, yellow heart), star sparks that pop up out of the bowl, rare smoke and a flickering light; outro: the crown
// sinks into the bed, the coals cool and a few puffs roll up. Idle tier. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const SMOKE = ['#5e4c58', '#43343e'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.25;
const LOOP_END = 2.25;
const END = 3;

/** Light flicker over the loop phase (0..1): uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1.5], [0.09, 1.3], [0.17, 1.55], [0.26, 1.35], [0.35, 1.6], [0.43, 1.25], [0.52, 1.5], [0.6, 1.4],
  [0.69, 1.6], [0.77, 1.3], [0.86, 1.5], [0.93, 1.3], [1, 1.5],
];

/** A flat coal disc that stays for the whole loop (one particle per loop cycle; `order` keeps the stacked discs apart). */
const bed = (id: string, size: number, color: string, order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
  lifetime: 2, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local',
  colorOverLifetime: bandsAt([[0, color, 1]]),
  render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** Tongues: a dense stream from a wide flat cluster; each disc starts thin, swells, then shrinks to a point as it rises. */
const tongues = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'size' | 'lifetime' | 'rate' | 'colorOverLifetime'>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 160, speed: 0, bursts: [{ time: 0, count: 10 }],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.9, 0], gravity: -4,
  noise: { strength: 0.1, frequency: 1.3, scrollSpeed: 0.9, octaves: 1 },
  sizeOverLifetime: [[0, 0.55], [0.18, 1], [1, 0.22]],
  render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
  ...o,
});

export default defineEffect({
  id: 'environment_loop/brazier',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    flame: { nodes: [{ node: 'soft', distance: 0.1 }] },
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  // Draw order is emitter order: glow and smoke behind, the coal bed, then the crown from the outer band in, sparks on top.
  emitters: [
    {
      // Warm glow over the bowl: the only soft layer, low alpha.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.5, speed: 0, size: [1.0, 1.05], rate: 7, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [
        { t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.1 }, { t: 0.7, color: F[2], a: 0.1 }, { t: 1, color: F[2], a: 0 },
      ],
      sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
    {
      // Rare smoke: lobed puffs, hidden inside the crown for the first half of life.
      id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
      lifetime: [1.2, 1.4], speed: 0, size: [0.3, 0.36], rate: 2.5, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1, 0], rotation: [0, 360],
      noise: { strength: 0.3, frequency: 0.8, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.72, SMOKE[1], 0.65]]),
      sizeOverLifetime: [[0, 0], [0.45, 0], [0.52, 0.9], [1, 1.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      id: 'outro_smoke', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.7, 0.8], speed: 0, size: [0.34, 0.4], rate: 0, bursts: [{ time: 0.08, count: 2 }, { time: 0.22, count: 2 }],
      shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 1.1, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.65, SMOKE[1], 0.5]]),
      sizeOverLifetime: [[0, 0], [0.25, 0], [0.35, 1], [1, 1.35]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    // Coal bed: three flat bands, dark red rim to a yellow heart.
    // The iron bowl: a dark rim ring around the coals, drawn under them; it stays through the outro.
    { ...bed('bowl', 1.05, '#3a2c2c', -5), lifetime: 2.75, maxParticles: 2 },
    // The bowl is there from the first frame: an intro copy until the loop one takes over.
    { ...bed('bowl_in', 1.05, '#3a2c2c', -5), phase: 'intro', loop: false, lifetime: INTRO + 0.02, maxParticles: 1 },
    { ...bed('bowl_lip_in', 1.1, '#6a524a', -4), phase: 'intro', loop: false, lifetime: INTRO + 0.02, maxParticles: 1, render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -4 } },
    { ...bed('bowl_lip', 1.1, '#6a524a', -4), lifetime: 2.75, maxParticles: 2, render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -4 } },
    bed('bed_rim', 0.85, F[1], -3),
    bed('bed', 0.65, F[2], -2),
    bed('bed_heart', 0.38, F[3], -1),
    {
      // Going out: the bed cools from orange to dark red and fades.
      id: 'bed_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.75, speed: 0, size: 0.85, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.3, F[1], 0.9], [0.65, F[0], 0.6], [0.9, F[0], 0.2]]),
      sizeOverLifetime: [[0, 1], [1, 0.9]],
      render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 },
    },
    {
      // Catch: the whole crown flares up past its loop height (scale pop), cream first.
      id: 'ignite', phase: 'intro', anchor: 'source', loop: false, maxParticles: 32,
      lifetime: [0.3, 0.36], speed: 0, size: [0.4, 0.46], rate: 0,
      bursts: [{ time: 0, count: 6 }, { time: 0.06, count: 6 }, { time: 0.12, count: 6 }, { time: 0.18, count: 6 }],
      shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 1.3, 0], gravity: -4,
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.12, F[3], 1], [0.5, F[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.4, 0.9], [1, 0.05]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    // The crown: outer orange tongues with red tips, a yellow band inside, a cream heart low in the bowl.
    tongues({ id: 'flame', lifetime: [0.42, 0.5], size: [0.3, 0.34], rate: 200, colorOverLifetime: bandsAt([[0, F[2], 1], [0.72, F[1], 1]]) }),
    tongues({
      id: 'inner', lifetime: [0.32, 0.36], size: [0.22, 0.24], rate: 160, maxParticles: 96, velocity: [0, 0.8, 0],
      shape: { type: 'sphere', radius: 0.22 }, colorOverLifetime: bandsAt([[0, F[3], 1]]),
    }),
    tongues({
      id: 'core', lifetime: [0.18, 0.22], size: [0.16, 0.18], rate: 90, maxParticles: 32, velocity: [0, 0.5, 0], gravity: -2.5,
      shape: { type: 'sphere', radius: 0.12 }, noise: undefined, colorOverLifetime: bandsAt([[0, F[4], 1]]),
    }),
    {
      // Going out: the crown sinks into the bowl, a few shrinking bursts.
      id: 'dying', phase: 'outro', anchor: 'source', loop: false, maxParticles: 40,
      lifetime: [0.24, 0.28], speed: 0, size: [0.24, 0.28], rate: 0,
      bursts: [{ time: 0, count: 10 }, { time: 0.06, count: 8 }, { time: 0.12, count: 6 }, { time: 0.18, count: 4 }],
      shape: { type: 'sphere', radius: 0.28 }, space: 'world', velocity: [0, 0.5, 0], gravity: -1.5,
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.6, F[1], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Catch core: a cream heart inside the catch burst, so the pop reads in bands.
      id: 'ignite_core', phase: 'intro', anchor: 'source', loop: false, maxParticles: 12,
      lifetime: [0.24, 0.28], speed: 0, size: [0.26, 0.28], rate: 0,
      bursts: [{ time: 0, count: 3 }, { time: 0.07, count: 3 }, { time: 0.14, count: 3 }],
      shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.8, 0], gravity: -3,
      colorOverLifetime: bandsAt([[0, F[4], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.4, 0.9], [1, 0.1]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
    },
    {
      // Going out: the yellow heart holds a beat longer than the dying tongues.
      id: 'dying_core', phase: 'outro', anchor: 'source', loop: false, maxParticles: 16,
      lifetime: [0.22, 0.26], speed: 0, size: [0.16, 0.18], rate: 0,
      bursts: [{ time: 0, count: 4 }, { time: 0.07, count: 3 }, { time: 0.14, count: 3 }, { time: 0.21, count: 2 }],
      shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.5, 0], gravity: -2,
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.4, F[3], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.1]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
    },
    {
      // Sparks: hard little stars popping up out of the bowl and falling back.
      id: 'sparks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
      lifetime: [0.6, 0.8], speed: [0.3, 0.7], size: [0.09, 0.12], rate: 6, bursts: [],
      shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 2.4, 0], gravity: 3, rotation: [0, 45],
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.4, F[3], 1], [0.75, F[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.1, 1.2], [0.3, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
  ],
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.3, 2.4], [1, 1.5]], range: 0.9 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker.map(([t, v]) => [t, v] as [number, number]), range: 0.9 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.5], [0.4, 0.5], [1, 0.15]], range: 0.9 },
  ],
  rigView: 'elevated',
});
