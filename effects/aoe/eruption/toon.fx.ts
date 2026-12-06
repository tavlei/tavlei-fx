// aoe/eruption, toon: the ground bursts open over an area. Anticipation: a hard ring marks the real radius on the
// ground, a banded disc swells inside it and pebbles hop. Impact: a flat white-hot flash fills the area, a fan of fat
// tongues erupts upward across it (each a hard stretched disc in three bands: near-white tip, saturated mid, dark root;
// the tallest in the middle), the edge ring snaps out past the radius on a dark backing ring, chunks fly and bounce.
// Hold and linger: lobed element smoke rolls up and outlives the burst, sparks fall, a spiky dark decal fills the area
// and fades last. One shape for every element; elements swap the ramp and the smoke pair. Elevated rig view.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; smoke: readonly [string, string] };
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element, below the burst in value. */
const LOOKS: Record<string, Look> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#4a3c38', '#2a2220'] },
  lightning: { p: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'], smoke: ['#3e3e6e', '#26264a'] },
  arcane: { p: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'], smoke: ['#5a3c86', '#33204e'] },
  ice: { p: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'], smoke: ['#6a8ea4', '#46667c'] },
  dark: { p: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'], smoke: ['#2e1c3c', '#160c1e'] },
  holy: { p: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'], smoke: ['#a8925e', '#7a6438'] },
  nature: { p: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'], smoke: ['#4c6a3c', '#2e4626'] },
  poison: { p: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'], smoke: ['#4e6a2a', '#2e4418'] },
};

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

/** Area diameter (m): the edge ring shows the real radius (1.6 m). */
const D = 3.2;

const build = ({ p, smoke }: Look): Emitter[] => [
  // Decal: a spiky dark scar over the area, fades last.
  em({
    id: 'decal', phase: 'impact', lifetime: 1.7, size: D * 0.95, rotation: [0, 0],
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.05, p[0], 0.55], [0.5, p[0], 0.38], [0.8, p[0], 0]]),
    sizeOverLifetime: [[0, 0.4], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Anticipation: the edge ring marks the radius; a banded disc swells inside; pebbles hop.
  em({
    id: 'mark_back', phase: 'anticipation', lifetime: 0.3, size: D * 1.04,
    colorOverLifetime: bandsAt([[0, p[0], 0.9]]),
    sizeOverLifetime: [[0, 0.9], [0.3, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'mark', phase: 'anticipation', lifetime: 0.3, size: D,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.6, p[3], 1]]),
    sizeOverLifetime: [[0, 0.9], [0.3, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'swell', phase: 'anticipation', lifetime: 0.3, size: D * 0.85,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[2], 1], [0.8, p[3], 1]]),
    sizeOverLifetime: [[0, 0.1], [0.8, 0.85], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'pebbles', phase: 'anticipation', lifetime: [0.22, 0.28], size: [0.08, 0.12], speed: [0.2, 0.5], maxParticles: 12,
    bursts: [{ time: 0.02, count: 5 }, { time: 0.14, count: 5 }], shape: { type: 'sphere', radius: 1.2 }, space: 'world',
    velocity: [0, 1.6, 0], gravity: 9, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Smoke: element puffs rolling up and outliving the burst; hidden inside the tongues at first.
  em({
    id: 'smoke', phase: 'impact', lifetime: [1, 1.2], size: [0.8, 1.05], maxParticles: 8, speed: [0.3, 0.6], rotation: [0, 360],
    bursts: [{ time: 0.12, count: 5 }], shape: { type: 'sphere', radius: 1.1 }, space: 'world', velocity: [0, 1.2, 0],
    colorOverLifetime: bandsAt([[0, smoke[0], 1], [0.5, smoke[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.18, 0.6], [0.4, 0.95], [0.75, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Impact: a flat flash fills the area for two frames.
  em({
    id: 'flash', phase: 'impact', lifetime: 0.1, size: D * 0.95,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9]]),
    sizeOverLifetime: [[0, 0.8], [0.4, 1.05], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // The edge ring snaps out past the radius on a dark backing ring, then settles on it and fades.
  em({
    id: 'edge_back', phase: 'impact', lifetime: 0.55, size: D * 1.06,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.7], [0.85, p[0], 0.3]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.1], [0.35, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'edge', phase: 'impact', lifetime: 0.55, size: D,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 0.9], [0.85, p[1], 0.4]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.1], [0.35, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Tongues: outer dark, then mid, then a tall hot centre; each band a burst of hard stretched discs flying up.
  em({
    id: 'tongues_outer', phase: 'impact', lifetime: [0.5, 0.6], size: [0.75, 0.85], speed: [0.3, 0.8], maxParticles: 48,
    bursts: [{ time: 0, count: 5 }, { time: 0.03, count: 5 }, { time: 0.06, count: 5 }, { time: 0.09, count: 5 }, { time: 0.12, count: 5 }, { time: 0.16, count: 5 }, { time: 0.2, count: 5 }], shape: { type: 'sphere', radius: 1.3 }, space: 'world', velocity: [0, 5.5, 0], gravity: 9,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[1], 1], [0.8, p[0], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.3, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.16, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'tongues', phase: 'impact', lifetime: [0.45, 0.55], size: [0.62, 0.7], speed: [0.3, 0.6], maxParticles: 40,
    bursts: [{ time: 0.02, count: 4 }, { time: 0.05, count: 4 }, { time: 0.08, count: 4 }, { time: 0.11, count: 4 }, { time: 0.14, count: 4 }, { time: 0.18, count: 4 }, { time: 0.22, count: 4 }], shape: { type: 'sphere', radius: 0.95 }, space: 'world', velocity: [0, 7, 0], gravity: 10,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.3, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.15, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'tongues_hot', phase: 'impact', lifetime: [0.36, 0.42], size: [0.5, 0.56], speed: [0.2, 0.4], maxParticles: 20,
    bursts: [{ time: 0.03, count: 3 }, { time: 0.06, count: 3 }, { time: 0.09, count: 3 }, { time: 0.12, count: 3 }, { time: 0.15, count: 3 }], shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 8.5, 0], gravity: 11,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.3, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Chunks thrown out and bouncing.
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.6, 0.8], size: [0.14, 0.2], speed: [2, 3.5], maxParticles: 14, rotation: [0, 360],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.9 }, space: 'world', gravity: 9, velocity: [0, 3, 0],
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 1], [0.85, p[0], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Sparks raining down after the burst.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.6, 0.9], size: [0.08, 0.12], speed: [1, 2], maxParticles: 20, rotation: [0, 45],
    bursts: [{ time: 0.05, count: 14 }], shape: { type: 'sphere', radius: 1 }, space: 'world', velocity: [0, 4.5, 0], gravity: 7,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'aoe/eruption',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'impact', start: 0.3, end: 0.55 },
    { name: 'hold', start: 0.55, end: 0.95 },
    { name: 'linger', start: 0.95, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.fire!),
  lights: [
    { id: 'burst', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 6], [1, 3]], range: 5 },
    { id: 'fade', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 3], [1, 0]], range: 5 },
  ],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.2, frequency: 22, seconds: 0.4 }], hitstop: { seconds: 0.06 } },
});
