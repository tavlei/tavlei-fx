import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
// movement/land, toon, earth: a landing. Four layers on the ground: a flat dust ring that rolls out (opaque puffs that
// shrink out), a thin crack ring flat on the floor, a short cream flash disc under the feet and a few rock chunks that hop.
// Subtle by design: small, low saturation, gone in a second. Rendered from the elevated rig view.


const build = (p: Palette): Emitter[] => [
  em({
    id: 'crack', phase: 'impact', lifetime: 0.7, size: 1.9,
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.25, p[2], 0.75], [0.55, p[1], 0.5], [0.8, p[1], 0.2]]),
    sizeOverLifetime: [[0, 0.2], [0.12, 0.85], [0.3, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.2, size: 0.75,
    colorOverLifetime: bandsAt([[0, p[4], 0.95], [0.35, p[3], 0.85], [0.7, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.35], [1, 0.9]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'dust', phase: 'impact', lifetime: [0.5, 0.7], size: [0.4, 0.52], maxParticles: 16,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'cone', angle: 80, radius: 0.25 }, space: 'world', speed: [0.9, 1.4], rotation: [0, 360], velocity: [0, 0.2, 0],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
    sizeOverLifetime: [[0, 0.15], [0.2, 1.2], [0.4, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'soft' },
  }),
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.4, 0.55], size: [0.08, 0.12], speed: [1.6, 2.2], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'cone', angle: 30, radius: 0.15 }, space: 'world', gravity: 9, collision: { plane: 'ground', bounce: 0.25, dampen: 0.7, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.85, p[1], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/land',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: grads(EARTH) }, neutral: { gradients: grads(NEUTRAL) } },
  materials: { soft: { nodes: [{ node: 'soft', distance: 0.25 }] } },
  emitters: build(EARTH),
  rigView: 'elevated',
  lights: [{ id: 'land_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 0.8], [1, 0]], range: 1.5 }],
});
