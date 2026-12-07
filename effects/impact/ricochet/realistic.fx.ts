// impact/ricochet, realistic (basic, physical): a round that glances off a hard face at a shallow angle and leaves.
// Aimed (local +X is the incoming shot). Frame 1: a flat white-hot scuff streak laid along the face with a small ragged
// bloom on it, and one bright tracer leaving at about 40 degrees, fading over three frames with a faint echo. A dense
// fan of sparks skates off the face at a shallow angle (a few strays higher toward the tracer), droops under gravity;
// a short spit kicks back the incoming way; a few chips skitter out and fall. A dust scuff (procedural noise-eroded
// wisps in four strands plus long torn streaks, no atlas) is smeared out along the face, drifts and thins, the last
// thing left. Everything sits on the exit side; no radial burst, no rings.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling (basic: a little duller than the damage hits). */
const HOT = ['#fff6e6', '#eec68a', '#bc6c30', '#70381a'] as const;
const SHELL = '#5a3a22';
const DUST = '#5e544a';
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
const rad = (deg: number) => (deg * Math.PI) / 180;
/** The way the round leaves the face: 40 degrees up and forward. */
const OUT = 40;

/** A tracer leaving along OUT: a dot moving at `v`, stretched back along its path. */
const tracer = (id: string, time: number, v: number, size: number, life: number, grad: Gradient, blend: 'alpha' | 'additive', intensity: number, order?: number): Emitter => ({
  ...one, id, bursts: [{ time, count: 1 }], space: 'world', lifetime: life, size,
  velocity: [Math.cos(rad(OUT)) * v, Math.sin(rad(OUT)) * v, 0], gravity: 1.5,
  colorOverLifetime: grad, sizeOverLifetime: [[0, 1], [1, 0.55]],
  render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend, intensity, ...(order ? { order } : {}) },
});

/** One strand of the scuff dust: eroded wisps smeared out low along the face at speed `v` (negative: back along it). */
const smear = (id: string, time: number, v: number, size: [number, number], a: number, life: [number, number]): Emitter => ({
  ...at, id, maxParticles: 6, bursts: [{ time, count: 4 }], speed: [0.05, 0.2], shape: { type: 'sphere', radius: 0.06 },
  space: 'world', lifetime: life, size, rotation: [0, 360], velocity: [v, 0.12 + Math.abs(v) * 0.12, 0], gravity: -0.25,
  colorOverLifetime: g([0, DUST, 0], [0.06, DUST, a], [0.3, DUST, 0.7 * a], [0.65, DUST, 0.3 * a], [1, DUST, 0]),
  sizeOverLifetime: [[0, 0.45], [0.3, 1.05], [1, 1.9]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
});

const emitters: Emitter[] = [
  // The scuff dust smeared along the face: a short back smear and three strands running forward, the last thing left.
  smear('smear_back', 0.01, -0.45, [0.22, 0.3], 0.8, [0.6, 0.8]),
  smear('smear_root', 0.01, 0.25, [0.3, 0.42], 0.95, [0.8, 1.0]),
  smear('smear_mid', 0.02, 0.75, [0.26, 0.36], 0.95, [0.7, 0.9]),
  smear('smear_far', 0.03, 1.2, [0.2, 0.28], 0.85, [0.55, 0.7]),
  {
    // Skid streaks: long torn wisps of dust shoved along the face, so the scuff reads drawn out, not round.
    ...at, id: 'skid_dust', maxParticles: 7, bursts: [{ time: 0.01, count: 5 }], speed: [0.05, 0.3],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', lifetime: [0.4, 0.55], size: [0.11, 0.16], velocity: [1.7, 0.18, 0],
    colorOverLifetime: g([0, P[3], 0], [0.3, '#a08a76', 0.75], [0.55, DUST, 0.5], [1, DUST, 0]),
    sizeOverLifetime: [[0, 0.6], [1, 1.8]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp' },
  },
  {
    // Chips: a few flakes knocked off the face, skittering forward low and falling away.
    ...at, id: 'chips', maxParticles: 6, bursts: [{ time: 0.01, count: 5 }],
    lifetime: [0.45, 0.65], speed: [0.2, 0.5], size: [0.045, 0.065], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [1.1, 1.6, 0], gravity: 9.8,
    colorOverLifetime: g([0, P[3], 1], [0.12, '#a08a76', 1], [0.85, '#6e5e52', 1], [1, '#6e5e52', 0]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Spit: a few short streaks kicked back the incoming way, low along the face.
    ...at, id: 'spit', maxParticles: 8, bursts: [{ time: 0, count: 6 }],
    lifetime: [0.07, 0.14], speed: [0.2, 0.8], size: [0.02, 0.026],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [-1.6, 0.35, 0], gravity: 6,
    colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [1, HOT[2], 0]),
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Glance fan: the dense spark sheet skating off the face at a shallow angle, varied lengths, drooping.
    ...at, id: 'fan', maxParticles: 80, bursts: [{ time: 0.008, count: 48 }, { time: 0.03, count: 22 }],
    lifetime: [0.14, 0.3], speed: [0.3, 1.5], size: [0.024, 0.036],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [3.0, 1.0, 0], gravity: 9.8,
    colorOverLifetime: g([0, HOT[0], 0], [0.18, HOT[0], 1], [0.3, HOT[1], 1], [0.55, HOT[2], 0.95], [0.85, HOT[3], 0.7], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Strays: the open, higher edge of the fan toward the tracer, fewer and longer.
    ...at, id: 'strays', maxParticles: 14, bursts: [{ time: 0.01, count: 12 }],
    lifetime: [0.2, 0.36], speed: [0.3, 1.0], size: [0.02, 0.03],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [2.2, 2.0, 0], gravity: 9.8,
    colorOverLifetime: g([0, HOT[0], 0], [0.18, HOT[0], 1], [0.3, HOT[1], 1], [0.6, HOT[2], 0.9], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.1 },
  },
  {
    // Scuff shell: the darker smear under the scuff, laid flat along the face.
    ...one, id: 'scuff_shell', space: 'world', lifetime: 0.12, size: 0.3, velocity: [1, 0, 0],
    colorOverLifetime: g([0, SHELL, 0.95], [0.5, SHELL, 0.5], [1, P[1], 0]),
    render: { mode: 'stretched', stretch: 0.55, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Bloom: a ragged pale burst flattened along the face around the scuff; frames 1-2.
    ...at, id: 'bloom', maxParticles: 6, bursts: [{ time: 0, count: 5 }], lifetime: [0.07, 0.11], speed: [0.1, 0.4],
    size: [0.16, 0.26], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0.8, 0.1, 0],
    colorOverLifetime: g([0, P[4], 0.95], [0.45, HOT[1], 0.7], [1, HOT[2], 0]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flare', order: 1 },
  },
  // The tracer: the round leaving the face (amber body, white-hot head), and one faint echo a beat behind.
  tracer('tracer_body', 0, 6.5, 0.1, 0.16, g([0, HOT[1], 1], [0.4, HOT[2], 0.8], [1, HOT[3], 0]), 'alpha', 1.3),
  tracer('echo', 0.045, 5.2, 0.06, 0.12, g([0, HOT[1], 0.55], [0.5, HOT[2], 0.35], [1, HOT[3], 0]), 'alpha', 1.1),
  tracer('tracer', 0, 6.5, 0.05, 0.15, g([0, '#ffffff', 1], [0.35, P[4], 0.9], [1, HOT[1], 0]), 'additive', 2.4, 1),
  {
    // Scuff: the white-hot glancing contact, a flat streak along the face; the brightest value, frame 1 only.
    ...one, id: 'scuff', space: 'world', lifetime: 0.08, size: 0.08, velocity: [1, 0, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.7], [1, P[3], 0]),
    render: { mode: 'stretched', stretch: 0.45, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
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
  id: 'impact/ricochet',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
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
    // Cloud: a soft blob warped and eaten by noise into a ragged, thinning wisp (never a clean puff, no atlas edge).
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0.06, 0.03] },
      { node: 'noise', scale: 0.8, scroll: [0.04, 0.03], octaves: 3, seed: 17 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.3, edgeColor: '#2a2422' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Wisp: a drawn-out streak of dust, warped so its edges tear.
    wisp: { nodes: [{ node: 'distortion', strength: 0.15, scale: 1.3, scroll: [0.1, 0] }, { node: 'soft', distance: 0.3 }] },
    // Flare: the bloom warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.6 }] },
  },
  lights: [{ id: 'scuff', anchor: 'target', phase: 'impact', color: '#f2e2c8', intensity: [[0, 1.0], [0.4, 0.25], [1, 0]], range: 1.0 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.008, frequency: 36, seconds: 0.04 }] },
});
