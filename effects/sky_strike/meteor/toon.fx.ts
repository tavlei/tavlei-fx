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
// sky_strike/meteor, toon (fire, ice): a marked circle fills on the ground, a lobed meteor drops from above the frame with
// a streak tail, and lands with a flash, shock ring, a three-band fireball, chunks, sparks and smoke that outlives the rest;
// a spiky scorch fades last. The fall is a ballistic particle (thrown up, hidden until the apex, then falling onto the
// target in 0.5 s with gravity), so every layer lands on the marked spot. Elevated rig view.
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];

/** Fall: thrown up at V0 and pulled back by G, it lands on the target at t = 2 * V0 / G = 1 s; the first half is hidden. */
const V0 = 20;
const G = 40;
const FALL = 1;
/** Colour keys of a falling layer: hidden while rising (first half), visible while falling. */
const fall = (c: string, c2: string): Gradient => bandsAt([[0, c, 0], [0.5, c, 1], [0.85, c2, 1]]);
const ballistic = { space: 'world' as const, velocity: [0, V0, 0] as [number, number, number], gravity: G, speed: 0 };

const build = (p: Palette): Emitter[] => [
  // Telegraph: a dark-backed ring, a pale area, and a fill that grows from the centre until the hit.
  em({
    id: 'mark_area', phase: 'telegraph', lifetime: 1.15, size: 3.6,
    colorOverLifetime: bandsAt([[0, p[2], 0], [0.08, p[2], 0.2], [0.9, p[2], 0.2], [1, p[2], 0]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'mark_fill', phase: 'telegraph', lifetime: 1.15, size: 3.6,
    colorOverLifetime: bandsAt([[0, p[1], 0.55], [0.5, p[1], 0.65], [0.95, p[1], 0.75]]),
    sizeOverLifetime: [[0, 0.04], [0.15, 0.08], [0.95, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'mark_edge_back', phase: 'telegraph', lifetime: 1.15, size: 3.85,
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.08, p[0], 0.85], [0.92, p[0], 0.85], [1, p[0], 0]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'mark_edge', phase: 'telegraph', lifetime: 1.15, size: 3.7,
    colorOverLifetime: bandsAt([[0, p[3], 0], [0.08, p[3], 1], [0.85, p[4], 1], [0.95, p[4], 0.6]]),
    sizeOverLifetime: [[0, 0.9], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Meteor body: outline, rock, hot band, core (puffs, so the silhouette is lobed).
  em({
    id: 'tail', phase: 'telegraph', lifetime: FALL, size: 0.9, ...ballistic, bursts: [{ time: 0.1, count: 1 }],
    colorOverLifetime: fall(p[1], p[0]),
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.55, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'tongues', phase: 'telegraph', lifetime: FALL, size: [0.3, 0.45], ...ballistic, maxParticles: 12, bursts: [{ time: 0.1, count: 8 }],
    shape: { type: 'sphere', radius: 0.45 },
    colorOverLifetime: fall(p[2], p[1]),
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.56, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'body_back', phase: 'telegraph', lifetime: FALL, size: 1.9, ...ballistic, bursts: [{ time: 0.1, count: 1 }], rotation: [0, 360],
    colorOverLifetime: fall(p[0], p[0]),
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.56, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'body', phase: 'telegraph', lifetime: FALL, size: 1.5, ...ballistic, bursts: [{ time: 0.1, count: 1 }], rotation: [0, 360],
    colorOverLifetime: fall(p[1], p[1]),
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.56, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'body_hot', phase: 'telegraph', lifetime: FALL, size: 1, ...ballistic, bursts: [{ time: 0.1, count: 1 }], rotation: [0, 360],
    colorOverLifetime: fall(p[2], p[3]),
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.56, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'body_core', phase: 'telegraph', lifetime: FALL, size: 0.55, ...ballistic, bursts: [{ time: 0.1, count: 1 }], rotation: [0, 360],
    colorOverLifetime: fall(p[3], p[4]),
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.56, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Impact.
  em({
    id: 'scorch', phase: 'impact', lifetime: 1.4, size: 3.2,
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.06, p[0], 0.6], [0.7, p[0], 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.4, size: 4.2,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.75], [0.75, p[1], 0.35]]),
    sizeOverLifetime: [[0, 0.1], [0.25, 0.75], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'smoke', phase: 'impact', lifetime: [1.2, 1.5], size: [1.1, 1.5], maxParticles: 12, speed: [0.2, 0.5], rotation: [0, 360],
    bursts: [{ time: 0.06, count: 8 }], shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, 1.1, 0],
    colorOverLifetime: bandsAt([[0, p[0], 0.85], [0.5, p[1], 0.55], [0.8, p[1], 0.22]]),
    sizeOverLifetime: [[0, 0], [0.2, 0.5], [0.4, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fire_outer', phase: 'impact', lifetime: 0.85, size: 3.5, rotation: [0, 360], velocity: [0, 0.5, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.7, p[1], 0.8], [0.9, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.75], [1, 0.45]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fire_mid', phase: 'impact', lifetime: 0.65, size: 2.7, rotation: [0, 360], velocity: [0, 1, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.7, p[2], 0.8], [0.9, p[2], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.6], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fire_inner', phase: 'impact', lifetime: 0.45, size: 1.7, rotation: [0, 360], velocity: [0, 1.6, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.7, p[3], 0.8], [0.9, p[3], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.5], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fire_core', phase: 'impact', lifetime: 0.26, size: 1, rotation: [0, 360], velocity: [0, 2, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.7, p[4], 0.8], [0.9, p[4], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.5, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.14, size: 4,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 0.7], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.1, size: 3.1,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 0.9], [0.8, p[3], 0.4]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.3, 0.45], size: [0.1, 0.16], speed: [3, 5.5], maxParticles: 28,
    bursts: [{ time: 0, count: 20 }], shape: { type: 'cone', angle: 70, radius: 0.15 }, space: 'world', gravity: 5, velocity: [0, 1.5, 0], collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.8, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.5, 0.65], size: [0.14, 0.24], speed: [2.5, 4.5], maxParticles: 12,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'cone', angle: 55, radius: 0.15 }, space: 'world', gravity: 6, velocity: [0, 1.5, 0], collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 1], [0.85, p[0], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'embers', phase: 'linger', lifetime: [0.7, 1], size: [0.06, 0.1], speed: [0.2, 0.6], maxParticles: 16,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0, 1.3, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'sky_strike/meteor',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: 2.8,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.6 },
    { name: 'travel', start: 0.6, end: 1.1 },
    { name: 'impact', start: 1.1, end: 1.4 },
    { name: 'linger', start: 1.4, end: 2.2 },
    { name: 'dissipation', start: 2.2, end: 2.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) }, ice: { gradients: grads(ICE) } },
  emitters: build(FIRE),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.25, frequency: 20, seconds: 0.45 }], hitstop: { seconds: 0.08 } },
});
