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
// level_up/ring, toon (holy, arcane): a reward moment on a unit. The ground gathers (a ring shrinks in, motes rise
// inward), a cream flash disc pops at the feet, three hard rings rise one after another up the body, light beams stream up
// around the unit, then star sparkles drift up and a low glow fades. Rendered from the elevated rig view.
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

const build = (p: Palette): Emitter[] => [
  // Anticipation: gather.
  em({
    id: 'gather', phase: 'anticipation', lifetime: 0.3, size: 2.6,
    colorOverLifetime: bandsAt([[0, p[2], 0], [0.2, p[2], 0.9], [0.8, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.28], [1, 0.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes', phase: 'anticipation', lifetime: [0.25, 0.3], size: [0.07, 0.1], speed: [0, 0], maxParticles: 16,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 1 }, space: 'world', velocity: [0, 1.4, 0],
    colorOverLifetime: bandsAt([[0, p[3], 0], [0.2, p[4], 1], [0.8, p[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.5, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Linger glow on the ground: banded, low alpha, dies last.
  em({
    id: 'glow', phase: 'impact', lifetime: 1.4, size: 2.0,
    colorOverLifetime: bandsAt([[0, p[3], 0.3], [0.3, p[2], 0.2], [0.6, p[1], 0.12], [0.85, p[1], 0.05]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.14, size: 2.2,
    colorOverLifetime: bandsAt([[0, p[3], 0.7], [0.3, p[2], 0.5], [0.7, p[2], 0.2]]),
    sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [1, 0.9]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Three hard rings rise one after another, spaced so at most two overlap, and fade by alpha.
  // A thin dark outline under each ring (hard, same fade as the ring) keeps the rings readable on light ground.
  em({
    id: 'rings_back', phase: 'impact', lifetime: 0.6, size: 2.06, maxParticles: 6,
    bursts: [{ time: 0, count: 1 }, { time: 0.16, count: 1 }, { time: 0.32, count: 1 }], space: 'world', velocity: [0, 2.6, 0],
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.4, p[0], 0.9], [0.7, p[0], 0.4]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [1, 0.9]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rings', phase: 'impact', lifetime: 0.6, size: 1.95, maxParticles: 6,
    bursts: [{ time: 0, count: 1 }, { time: 0.16, count: 1 }, { time: 0.32, count: 1 }], space: 'world', velocity: [0, 2.6, 0],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[2], 1], [0.7, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [1, 0.9]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Light beams around the unit.
  em({
    id: 'beams', phase: 'impact', lifetime: [0.55, 0.8], size: [0.08, 0.13], speed: 0, maxParticles: 40,
    bursts: [{ time: 0, count: 14 }, { time: 0.12, count: 10 }], shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 3.6, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Linger: star sparkles drift up.
  em({
    id: 'sparkles', phase: 'linger', lifetime: [0.7, 1.1], size: [0.1, 0.17], speed: 0, maxParticles: 24, rate: 16,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.8 }, space: 'world', velocity: [0, 1, 0], rotation: [-20, 20],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0], [0.2, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'level_up/ring',
  style: 'toon',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'impact', start: 0.3, end: 0.6 },
    { name: 'linger', start: 0.6, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: grads(HOLY) }, arcane: { gradients: grads(ARCANE) } },
  emitters: build(HOLY),
  rigView: 'elevated',
  lights: [{ id: 'level_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 4], [1, 1.5]], range: 4 }],
});
