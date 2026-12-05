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
// dash/dash, toon (wind, fire, lightning, neutral): a fast move from `from` to `to`. A ring shrinks onto the start point
// with inward motes (anticipation); during the dash a bright aimed streak head leads, dark-backed speed streaks and aimed
// crescents trail behind in world space, small dust puffs fade along the path; at the end a ring snaps out with a star
// pop and two puffs. Low saturation, simple silhouette (basic tier).
const WIND: Palette = ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'];
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];

const build = (p: Palette): Emitter[] => [
  // Anticipation at the start point.
  em({
    id: 'wind_up_back', phase: 'anticipation', anchor: 'source', lifetime: 0.2, size: 1.7,
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.25, p[0], 0.9], [0.8, p[1], 0.9]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.3], [1, 0.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'wind_up', phase: 'anticipation', anchor: 'source', lifetime: 0.2, size: 1.5,
    colorOverLifetime: bandsAt([[0, p[2], 0], [0.25, p[3], 0.9], [0.8, p[4], 1]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.3], [1, 0.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes_back', phase: 'anticipation', anchor: 'source', lifetime: [0.14, 0.18], size: [0.11, 0.15], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.7 }, space: 'world', speed: -3.5,
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.85, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes', phase: 'anticipation', anchor: 'source', lifetime: [0.14, 0.18], size: [0.06, 0.09], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.7 }, space: 'world', speed: -3.5,
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.5, p[4], 1], [0.85, p[3], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Dust along the path.
  em({
    id: 'dust', phase: 'travel', anchor: 'projectile', loop: true, lifetime: [0.3, 0.4], size: [0.2, 0.28], maxParticles: 20, rate: 40, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', speed: [0.1, 0.4], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[2], 0.45], [0.5, p[1], 0.3], [0.8, p[1], 0.12]]),
    sizeOverLifetime: [[0, 0.5], [0.5, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Speed streaks: thin stretched streaks whose tails trail behind the moving body (dash-local +X velocity), dark backing first.
  em({
    id: 'streaks_back', phase: 'travel', anchor: 'projectile', aim: true, loop: true, lifetime: [0.2, 0.28], size: [0.1, 0.14], maxParticles: 24, rate: 55,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [1, 0, 0],
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.2]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.8, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'streaks', phase: 'travel', anchor: 'projectile', aim: true, loop: true, lifetime: [0.18, 0.24], size: [0.06, 0.09], maxParticles: 24, rate: 55,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [1, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.8, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'arcs_back', phase: 'travel', anchor: 'projectile', aim: true, loop: true, lifetime: [0.2, 0.26], size: [0.5, 0.65], maxParticles: 8, rate: 12,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[1], 0.95], [0.5, p[0], 0.7], [0.8, p[0], 0.25]]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'arcs', phase: 'travel', anchor: 'projectile', aim: true, loop: true, lifetime: [0.2, 0.26], size: [0.4, 0.55], maxParticles: 8, rate: 12,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.6], [0.8, p[2], 0.2]]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Head: no ball. A tight aimed bundle of banded streaks (dark outline, mid, light core) leads the dash.
  em({
    id: 'head_back', phase: 'travel', anchor: 'projectile', aim: true, loop: true, lifetime: 0.1, size: [0.2, 0.26], maxParticles: 16, rate: 80,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [1.5, 0, 0],
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.7, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'head', phase: 'travel', anchor: 'projectile', aim: true, loop: true, lifetime: 0.1, size: [0.1, 0.14], maxParticles: 16, rate: 80,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, space: 'local', velocity: [1.5, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 0.9]]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.7, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Arrival.
  em({
    id: 'land_ring_back', phase: 'impact', anchor: 'target', lifetime: 0.34, size: 1.8,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.5, p[1], 0.85], [0.8, p[1], 0.4]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'land_ring', phase: 'impact', anchor: 'target', lifetime: 0.34, size: 1.6,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'land_star_back', phase: 'impact', anchor: 'target', lifetime: 0.16, size: 0.8,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.7, p[1], 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'land_star', phase: 'impact', anchor: 'target', lifetime: 0.16, size: 0.6,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'land_dust', phase: 'impact', anchor: 'target', lifetime: [0.4, 0.5], size: [0.3, 0.38], maxParticles: 4,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', speed: [0.3, 0.6], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[2], 0.7], [0.5, p[1], 0.5], [0.8, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'dash/dash',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'travel', start: 0.18, end: 0.55 },
    { name: 'impact', start: 0.55, end: 0.62 },
    { name: 'dissipation', start: 0.62, end: 1 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'wind',
  elements: { wind: { gradients: grads(WIND) }, fire: { gradients: grads(FIRE) }, lightning: { gradients: grads(LIGHTNING) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(WIND),
});
