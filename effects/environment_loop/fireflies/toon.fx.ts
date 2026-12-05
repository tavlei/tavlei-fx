// environment_loop/fireflies, toon (nature; idle): a small swarm of fireflies hanging in the air. Each firefly is one
// soft-circle sprite cut into hard bands by a ramp (black-green rim, dark green, pale green, cream core), so it reads
// as a lit bug on dark and light backgrounds alike. They snap on with a scale pop, wander on slow noise and blink on and
// off on their own beats; a flickering light sits under the swarm. The full swarm is there from the first frame, and
// every loop layer is a steady stream of short lives, so the loop has no seam. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml nature ramp, dark to light. */
const N: Palette = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.5;
const LOOP_END = 4.5;
const END = 5.1;

/** Light flicker over the loop phase (0..1): uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1], [0.1, 0.8], [0.2, 1.1], [0.32, 0.85], [0.45, 1.05], [0.55, 0.75], [0.68, 1.1], [0.8, 0.9], [0.9, 1.05], [1, 1],
];

const gradients: Record<string, Gradient> = {
  wake: bandsAt([[0, '#ffffff', 1]]),
  flies: bandsAt([[0, '#ffffff', 1]]),
};

/** Blink: snap on with a scale pop, hold, snap off, stay dark, snap on again, hold, snap off. Lives differ, so every fly
 * blinks on its own beat. */
const BLINK: [number, number][] = [
  [0, 0], [0.04, 2.0], [0.1, 1], [0.44, 1], [0.47, 0], [0.52, 0], [0.55, 2.0], [0.64, 1], [0.92, 1], [0.95, 0], [1, 0],
];

const fly = (
  id: string, phase: 'intro' | 'loop', loop: boolean, rate: number, bursts: Emitter['bursts'],
  lifetime: Emitter['lifetime'] = [1.4, 2.2],
): Emitter => ({
  id, phase, anchor: 'source', loop, maxParticles: 40,
  lifetime, speed: [0.05, 0.2], size: [0.4, 0.5], rate, bursts,
  shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0, 0.08, 0],
  noise: { strength: 0.5, frequency: 0.7, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: [],
  sizeOverLifetime: BLINK,
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'firefly' },
});

const emitters: Emitter[] = [
  // The whole swarm is there from the first frame: one intro burst with spread-out lives hands over to the steady
  // stream as it builds up, so the count stays about level (no empty start, no loop jump).
  fly('wake', 'intro', false, 0, [{ time: 0, count: 28 }], [0.6, 2.4]),
  fly('flies', 'loop', true, 16, []),
];

export default defineEffect({
  id: 'environment_loop/fireflies',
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
  defaultElement: 'nature',
  elements: { nature: { gradients } },
  materials: {
    // One firefly: the soft circle's alpha cut into three hard bands, dark rim outside, cream core inside.
    firefly: {
      nodes: [{ node: 'ramp', input: 'alpha', gradient: bandsAt([[0, N[0], 1], [0.35, N[2], 1], [0.6, N[3], 1], [0.82, N[4], 1]]) }],
    },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradients[e.id]! })),
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 1]], range: 3 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 3 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1], [1, 0]], range: 3 },
  ],
});
