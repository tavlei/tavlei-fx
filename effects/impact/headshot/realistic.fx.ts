// impact/headshot, realistic (damage, physical): a precise hit at the head, aimed along the shot (local +X).
// Structure: a blown-back aerosol. Frame 1: a small white-hot core inside a ragged, stretched pale burst laid along the
// shot line (never a round disc). A wide fan of fine mist sprays back out of the entry, up and against the shot: stretched,
// noise-eroded wisps of varied size that overlap, widen, slow and thin by frame 8. Inside the fan, dense fine droplets
// streak out and fall away under gravity; a short spit of droplets exits the far side; a handful of small hard fragments
// tumble out, arc down and leave. The last of the mist drifts up and dissolves. No rings, no metal sparks.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Aerosol: a dull dark red-brown, light at birth (lit fine spray), darker as it thins. */
const MIST = ['#cc7262', '#a83222', '#8c2218', '#701812'] as const;
const DROP = ['#e8b8a0', '#962a1e', '#6a1610', '#48100c'] as const;
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
/** The blow-back direction: back against the shot and up (unit-ish), so the fan opens into the frame. */
const BACK: [number, number] = [-0.8, 0.6];
const v = (s: number, up = 0): [number, number, number] => [BACK[0] * s, BACK[1] * s + up, 0];

/** One layer of the mist fan: stretched eroded wisps thrown back and up, slowing (they grow and thin as they go). */
const mist = (id: string, time: number, count: number, s: number, spread: [number, number], size: [number, number], life: [number, number], a: number, stretch: number): Emitter => ({
  ...at, id, maxParticles: count + 2, bursts: [{ time, count }],
  lifetime: life, speed: spread, size, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: v(s), gravity: -0.4,
  // (no noise: the material erodes the edges)
  colorOverLifetime: g([0, MIST[0], 0], [0.05, MIST[0], a], [0.25, MIST[1], 0.92 * a], [0.6, MIST[2], 0.78 * a], [0.85, MIST[3], 0.5 * a], [1, MIST[3], 0]),
  sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 2.2]],
  render: stretch > 0 ? { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist' }
    : { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist' },
});

const emitters: Emitter[] = [
  // The fan, three layers: a fast fine leading edge, the dense body, a slow heavy root at the entry.
  mist('mist_lead', 0, 18, 3.4, [0.5, 1.4], [0.17, 0.28], [0.5, 0.7], 1, 0.07),
  mist('mist_body', 0.01, 16, 2.0, [0.4, 1.2], [0.28, 0.46], [0.55, 0.8], 1, 0),
  mist('mist_root', 0.02, 7, 1.2, [0.2, 0.6], [0.3, 0.45], [0.7, 0.95], 0.9, 0),
  {
    // Droplets: dense fine streaks inside the fan, thrown back and up, falling away under gravity.
    ...at, id: 'droplets', maxParticles: 64, bursts: [{ time: 0, count: 40 }, { time: 0.02, count: 18 }],
    lifetime: [0.3, 0.6], speed: [0.6, 2.0], size: [0.018, 0.03],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v(3.0, 0.6), gravity: 9.8,
    colorOverLifetime: g([0, DROP[0], 1], [0.1, DROP[1], 1], [0.6, DROP[2], 0.9], [1, DROP[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Exit spit: a cone of droplets out of the far side along the shot, falling away.
    ...at, id: 'exit', maxParticles: 30, bursts: [{ time: 0, count: 26 }],
    lifetime: [0.18, 0.36], speed: [0.4, 1.4], size: [0.02, 0.032],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [3.2, 0.5, 0], gravity: 9.8,
    colorOverLifetime: g([0, DROP[0], 1], [0.15, DROP[1], 1], [1, DROP[3], 0]),
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Exit haze: eroded red wisps blown out of the far side along the shot, thinning.
    ...mist('exit_haze', 0.005, 5, 0, [0.2, 0.6], [0.18, 0.28], [0.35, 0.55], 0.7, 0.05),
    velocity: [2.2, 0.35, 0],
  },
  {
    // Fragments: small hard flakes tumbling out with the spray, arcing down and out of the frame.
    ...at, id: 'fragments', maxParticles: 10, bursts: [{ time: 0.01, count: 8 }],
    lifetime: [0.6, 0.9], speed: [0.5, 1.4], size: [0.05, 0.08], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v(1.8, 1.2), gravity: 9.8,
    colorOverLifetime: g([0, '#c8b4a0', 1], [0.15, '#8e7468', 1], [0.85, '#6e5850', 1], [1, '#6e5850', 0]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'stretched', stretch: 0.01, texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Residue: the last mist drifting up and back, dissolving away.
    ...mist('residue', 0.06, 5, 0.9, [0.1, 0.3], [0.48, 0.66], [0.75, 0.9], 0.75, 0),
    gravity: -1.2,
  },
  {
    // Exit spray: frame 1, a long ragged pale-red jet torn out of the far side along the shot (+X); gone by frame 3.
    ...at, id: 'exit_spray', maxParticles: 9, bursts: [{ time: 0, count: 8 }], lifetime: [0.08, 0.13], speed: [0.3, 1.2],
    size: [0.3, 0.46], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [4.2, 0.45, 0],
    colorOverLifetime: g([0, P[4], 1], [0.22, '#f0b4a0', 0.95], [0.5, '#c4523e', 0.8], [1, MIST[2], 0]),
    render: { mode: 'stretched', stretch: 0.09, texture: 'soft_circle', blend: 'alpha', intensity: 1.35, material: 'flare', order: 1 },
  },
  {
    // Burst: the ragged pale bloom around the core, thrown back up the fan; frames 1-2.
    ...at, id: 'burst', maxParticles: 9, bursts: [{ time: 0, count: 8 }], lifetime: [0.08, 0.12], speed: [0.6, 1.6],
    size: [0.3, 0.46], shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: v(2.2),
    colorOverLifetime: g([0, P[4], 1], [0.25, '#eca492', 0.9], [0.55, '#c04a38', 0.75], [1, MIST[1], 0]),
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flare', order: 1 },
  },
  {
    // Core: the white-hot point, a needle along the shot; the brightest value, frame 1.
    ...one, id: 'core', space: 'world', lifetime: 0.07, size: 0.12, velocity: [1.5, 0, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.5, P[4], 0.8], [1, P[3], 0]),
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
];

/** Neutral: the same keys in a cool slate of equal brightness (dark outline, slate body, near-white hot core). */
const slate = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  const l = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  const c = (k: number) => Math.max(0, Math.min(255, Math.round(l * k))).toString(16).padStart(2, '0');
  return `#${c(0.93)}${c(0.98)}${c(1.1)}`;
};
const neutral = (es: Emitter[]) => Object.fromEntries(es.map((e) => [e.id, e.colorOverLifetime.map((k) => ({ ...k, color: slate(k.color) }))])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/headshot',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'hold', start: 0.08, end: 0.3 },
    { name: 'linger', start: 0.3, end: 0.7 },
    { name: 'dissipation', start: 0.7, end: 1.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} }, neutral: { gradients: neutral(emitters) } },
  emitters,
  materials: {
    // Mist: a soft blob warped and eaten by noise into a ragged, thinning wisp (never a clean puff).
    mist: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0.05, 0.08] },
      { node: 'noise', scale: 0.9, scroll: [0.02, 0.06], octaves: 3, seed: 7 },
      { node: 'dissolve', from: 0, to: 0.28, edge: 0.35, edgeColor: '#5a1410' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flare: the bloom warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.6 }] },
  },
  lights: [{ id: 'core', anchor: 'target', phase: 'impact', color: '#f6e4c8', intensity: [[0, 1.2], [0.3, 0.3], [1, 0]], range: 1.0 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.014, frequency: 34, seconds: 0.06 }], hitstop: { seconds: 0.06 } },
});
