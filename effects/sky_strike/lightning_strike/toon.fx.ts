// sky_strike/lightning_strike, toon, lightning: a bolt falls on a marked spot. Telegraph: hard rings close in on the
// point over a faint mark. Strike: one continuous jagged bolt from the sky to the ground (a stretched textured quad,
// three aligned bands: dark blue outline, blue body, near-white core) lands together with the star flash; a second
// shape flickers in, then a thinner afterimage fades. Impact: outlined star flash that shrinks away, a ground ring that
// fades over three frames, sparks. Residue: a spiky blue-dark scorch with a cooling hot core, stepping out over the
// last frames, and thin desaturated smoke. Alpha blended so the dark bands read on light backgrounds. Numbers are art,
// tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of lightning, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];
/** Neutral as a cool slate (a pure grey ramp reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Residue colours per element: scorch, smoke light band, smoke dark band (desaturated, below the bolt in value). */
const RESIDUE: Record<string, [string, string, string]> = {
  lightning: ['#2b2a78', '#6a6aa0', '#4a4a7c'],
  neutral: ['#263040', '#6c7686', '#4a5462'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/**
 * Bolt: one stretched quad per layer, its head on the ground and its body reaching 3 up (inside the frame) (a slow downward drift only sets
 * the axis: length = size + speed * stretch). The bolt is a texture drawn for that quad (tools/textures/bolt.py): a
 * jagged zigzag with two forks, thin at the sky end, in three aligned masks (dark outline, blue body, near-white core).
 * Two shapes (A, B) alternate, so the bolt flickers; the third beat is a cooler afterimage of A that steps out.
 */
const BOLT_LEN = 3.0;
const BOLT_W = 1.0;
const DRIFT = 0.05;
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });
/** [shape, burst time in the impact phase, lifetime, alpha]: A (strike), B (flicker), A again as a fading afterimage. */
const BEATS = [['a', 0, 0.16, 1], ['b', 0.16, 0.16, 1], ['a', 0.32, 0.2, 0.8]] as const;
const layersOf = (L: Palette) => [['out', L[0]], ['body', L[2]], ['core', L[4]]] as const;
const bolts = (L: Palette): Emitter[] => BEATS.flatMap(([shape, time, life, a], beat) =>
  layersOf(L).map(([layer, color]) => ({
    id: `bolt${beat}_${layer}`, phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: life, speed: 0, size: BOLT_W, rate: 0, bursts: [{ time, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, -DRIFT, 0],
    // the afterimage is one ramp stop cooler (outline L1, body L1, core L3), then steps out
    colorOverLifetime: beat < 2
      ? bandsAt([[0, color, 1]])
      : bandsAt([[0, layer === 'core' ? L[3] : L[1], a], [0.5, layer === 'core' ? L[3] : L[1], a * 0.5]]),
    render: { mode: 'stretched', stretch: (BOLT_LEN - BOLT_W) / DRIFT, texture: boltTex(shape, layer), blend: 'alpha', intensity: 1 },
  }) as Emitter));

const build = (L: Palette, [scorchC, smokeA, smokeB]: [string, string, string]): Emitter[] => [
  {
    // Telegraph: two hard rings close in on the point, one after the other; a faint flat disc marks the spot.
    id: 'mark', phase: 'telegraph', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.62, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[1], 0.3], [0.8, L[1], 0.15]]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'converge', phase: 'telegraph', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.26, speed: 0, size: 2.4, rate: 0, bursts: [{ time: 0, count: 1 }, { time: 0.22, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[2], 1], [0.6, L[3], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.45]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  ...bolts(L),
  {
    // Impact, with the bolt's first frame: an outlined light star flash that shrinks away (never darkens), a ground
    // ring that fades over three frames, sparks.
    id: 'flash_dark', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.36, speed: 0, size: 1.75, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.4, 0],
    colorOverLifetime: bandsAt([[0, L[1], 1], [0.55, L[1], 0.7], [0.8, L[1], 0.35]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.8], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.36, speed: 0, size: 1.45, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.4, 0],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.4, L[3], 1], [0.55, L[3], 0.7], [0.8, L[3], 0.35]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.8], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.45, speed: 0, size: 3.2, rate: 0, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.35, L[2], 0.9], [0.65, L[2], 0.55], [0.85, L[1], 0.3]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 1.0], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 20,
    lifetime: [0.3, 0.5], speed: [2, 3.6], size: [0.14, 0.22], rate: 0, bursts: [{ time: 0.02, count: 14 }],
    shape: { type: 'cone', angle: 70, radius: 0.1 }, space: 'world', gravity: 6, rotation: [-20, 20],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.3, L[3], 1], [0.6, L[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.8], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Residue: a spiky blue-dark scorch under a hot core that cools; both step out over the last three frames.
    id: 'scorch', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 1.4, speed: 0, size: 2.2, rate: 0, bursts: [{ time: 0.04, count: 1 }], rotation: 10,
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, scorchC, 0.75], [0.6, scorchC, 0.5], [0.74, scorchC, 0.28], [0.87, scorchC, 0.1]]),
    sizeOverLifetime: [[0, 0.6], [0.06, 1.05], [0.15, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'scorch_hot', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.75, speed: 0, size: 1.1, rate: 0, bursts: [{ time: 0.04, count: 1 }], rotation: 40,
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.3, L[2], 1], [0.6, L[1], 0.8], [0.8, L[1], 0.35]]),
    sizeOverLifetime: [[0, 0.6], [0.1, 1.05], [0.2, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Thin smoke: desaturated slate-violet puffs, lower in value and alpha than the bolt, shrinking out.
    id: 'smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.6, 0.75], speed: 0, size: [0.45, 0.6], rate: 0, bursts: [{ time: 0, count: 3 }, { time: 0.12, count: 2 }],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.8, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, smokeA, 0.7], [0.4, smokeB, 0.55], [0.75, smokeB, 0.25]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [0.8, 1.05], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

const grads = (p: Palette, r: [string, string, string]) =>
  Object.fromEntries(build(p, r).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'sky_strike/lightning_strike',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.45 },
    { name: 'impact', start: 0.45, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.7 },
    { name: 'dissipation', start: 1.7, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: {
    lightning: { gradients: grads(LIGHTNING, RESIDUE.lightning!) },
    neutral: { gradients: grads(NEUTRAL, RESIDUE.neutral!) },
  },
  emitters: build(LIGHTNING, RESIDUE.lightning!),
});
