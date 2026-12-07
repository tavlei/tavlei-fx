// impact/ricochet, realistic (basic, physical): a round that glances off a hard face and leaves at an angle. Aimed (local
// +X is the incoming shot). Frame 1: a flat hot scuff laid along the face at the contact (no round flash), and one
// bright tracer that leaves the surface at about 40 degrees up and forward, fading over three frames with one faint
// echo behind it. Under it a lopsided fan of hot sparks skids off low and forward (dense near the face, a few strays
// higher), droops under gravity and skips; a short spit kicks back the incoming way; two tiny chips skitter forward; and a
// low smear of grit dust (generated sideways dust kick, k6lite dust_kick_r6_s802, white atlas over a darker warm body)
// slides out along the face and thins, the last thing left. Everything sits on the exit side; no radial burst, no rings.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling (basic: a little duller than the damage hits). */
const HOT = ['#fff6e6', '#eec68a', '#bc6c30', '#70381a'] as const;
const SHELL = '#5a3a22';
const DUST = '#6a5e54';
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const KICK = { file: 'textures/flipbooks/k6lite/dust_kick_r6_s802.png' } as const;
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

const emitters: Emitter[] = [
  {
    // Grit smear body: a darker warm mass under the dust kick, so the residue keeps its shape on a light ground.
    ...one, id: 'grit_body', bursts: [{ time: 0.02, count: 1 }], space: 'world', lifetime: 0.95, size: 0.55,
    velocity: [0.55, 0.16, 0], rotation: 16,
    colorOverLifetime: g([0, DUST, 0.4], [0.25, DUST, 0.3], [0.6, DUST, 0.12], [1, DUST, 0]),
    sizeOverLifetime: [[0, 0.4], [0.35, 0.9], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // Grit smear: the generated sideways dust kick, sliding out along the face and thinning (the atlas fades itself out).
    ...one, id: 'grit', bursts: [{ time: 0.02, count: 1 }], space: 'world', lifetime: 0.95, size: 0.5,
    velocity: [0.55, 0.16, 0], rotation: 16,
    colorOverLifetime: g([0, '#ffffff', 0.4], [0.3, '#ffffff', 0.28], [0.7, '#ffffff', 0.1], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.5], [0.35, 0.95], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: KICK, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Chips: two tiny flakes knocked off the face, skittering forward low, skipping once and settling.
    ...at, id: 'chips', maxParticles: 3, bursts: [{ time: 0.01, count: 2 }],
    lifetime: [0.55, 0.75], speed: [0.2, 0.5], size: [0.04, 0.055], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [1.6, 0.9, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.05 },
    colorOverLifetime: g([0, P[3], 1], [0.12, '#b09a84', 1], [0.85, '#8a7868', 1], [1, '#8a7868', 0]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  {
    // Spit: a few short streaks kicked back the incoming way, low along the face.
    ...at, id: 'spit', maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    lifetime: [0.07, 0.14], speed: [0.2, 0.8], size: [0.016, 0.022],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [-1.6, 0.35, 0], gravity: 6,
    colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [1, HOT[2], 0]),
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Skid fan: the dense low part, skating forward close to the face, varied lengths, drooping and skipping.
    ...at, id: 'skid', maxParticles: 30, bursts: [{ time: 0, count: 18 }, { time: 0.025, count: 8 }],
    lifetime: [0.16, 0.36], speed: [0.2, 1.1], size: [0.018, 0.028],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [3.4, 0.75, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, HOT[0], 1], [0.08, HOT[1], 1], [0.32, HOT[2], 0.95], [0.8, HOT[3], 0.7], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.055, texture: 'soft_circle', blend: 'alpha', intensity: 1.15 },
  },
  {
    // Strays: the open, higher edge of the fan toward the tracer, fewer and longer.
    ...at, id: 'strays', maxParticles: 10, bursts: [{ time: 0.005, count: 8 }],
    lifetime: [0.2, 0.4], speed: [0.3, 1.0], size: [0.016, 0.024],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [2.9, 1.9, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, HOT[0], 1], [0.1, HOT[1], 1], [0.4, HOT[2], 0.9], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.1 },
  },
  {
    // Scuff shell: the darker halo under the scuff, laid flat along the face.
    ...one, id: 'scuff_shell', space: 'world', lifetime: 0.1, size: 0.2, velocity: [1, 0, 0],
    colorOverLifetime: g([0, SHELL, 0.95], [0.5, SHELL, 0.5], [1, P[1], 0]),
    render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  // The tracer: the round leaving the face (amber body, white-hot head), and one faint echo a beat behind.
  tracer('tracer_body', 0, 6.5, 0.07, 0.16, g([0, HOT[1], 1], [0.4, HOT[2], 0.8], [1, HOT[3], 0]), 'alpha', 1.3),
  tracer('echo', 0.045, 5.2, 0.04, 0.12, g([0, HOT[1], 0.55], [0.5, HOT[2], 0.35], [1, HOT[3], 0]), 'alpha', 1.1),
  tracer('tracer', 0, 6.5, 0.035, 0.15, g([0, '#ffffff', 1], [0.35, P[4], 0.9], [1, HOT[1], 0]), 'additive', 2.4, 1),
  {
    // Scuff: the white-hot glancing contact, a short flat streak along the face; the brightest value, frame 1 only.
    ...one, id: 'scuff', space: 'world', lifetime: 0.075, size: 0.05, velocity: [1, 0, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.7], [1, P[3], 0]),
    render: { mode: 'stretched', stretch: 0.34, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
  },
];

/** Neutral: the same keys in a cool slate of equal brightness (dark outline, slate body, near-white hot core). */
const slate = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  const l = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  const c = (k: number) => Math.max(0, Math.min(255, Math.round(l * k))).toString(16).padStart(2, '0');
  return `#${c(0.93)}${c(0.98)}${c(1.1)}`;
};
const neutral = (es: Emitter[]) => Object.fromEntries(es.map((e) => [e.id, e.colorOverLifetime.map((k) => ({ ...k, color: e.id === 'grit' ? k.color : slate(k.color) }))])) as Record<string, Gradient>;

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
    // Grit: the dust-kick atlas stays white; its luma picks a dull warm-grey ramp (darker than the sparks).
    clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([0, '#1e1b18', 1], [0.5, '#4e4943', 1], [1, '#8e857c', 1]) }, { node: 'soft', distance: 0.3 }] },
    // warped uvs break the round sprite into a ragged smear (no ramp: the gradient keeps its colour)
    dust: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.2, scroll: [0.05, 0.02] }, { node: 'soft', distance: 0.2 }] },
  },
  lights: [{ id: 'scuff', anchor: 'target', phase: 'impact', color: '#f2e2c8', intensity: [[0, 1.0], [0.4, 0.25], [1, 0]], range: 1.0 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.008, frequency: 36, seconds: 0.04 }] },
});
