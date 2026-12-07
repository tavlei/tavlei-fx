// impact/ricochet, realistic (basic, physical): a round that glances off a hard face at a shallow angle and leaves.
// Aimed (local +X is the incoming shot; the face is the horizontal line through the hit). Frame 1: the incoming trace
// laid in at a shallow angle, a flat white-hot scuff streak along the face with a ragged bloom on it, and the deflected
// round already leaving at about 44 degrees. The deflected round is the dominant element: a bright white-headed tracer
// with an amber ribbon behind it that draws a long line up and out over three frames, then fades. A fan of sparks skates
// off the face at a shallow angle and droops; a short spit kicks back the incoming way. The residue is low and flat: a
// scuff smear of torn, noise-eroded dust drawn out along the face, drifting slowly forward and thinning, with a few late
// sparks skittering along the face in short hops. No chips, no hanging puff, no radial burst, no rings.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling (basic: a little duller than the damage hits). */
const HOT = ['#fff6e6', '#eec68a', '#bc6c30', '#70381a'] as const;
const SHELL = '#5a3a22';
const DUST = '#5a5046';
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
const dir = (deg: number, v: number): [number, number, number] => [Math.cos((deg * Math.PI) / 180) * v, Math.sin((deg * Math.PI) / 180) * v, 0];
/** The way the round leaves the face: 44 degrees up and forward. */
const OUT = 44;
/** The way it came in: a shallow 12 degrees down onto the face. */
const IN = -12;
/** Deflected round: speed and life (it draws its line over three frames). */
const TV = 4.4;
const TL = 0.3;

/** The deflected round: a ribbon of its own path behind a moving head (u = 0 at the head). */
const tracer = (id: string, size: number, grad: Gradient, trailColour: Gradient, blend: 'alpha' | 'additive', intensity: number, order: number): Emitter => ({
  ...one, id, space: 'world', lifetime: TL, size, velocity: dir(OUT, TV), gravity: 1.2,
  colorOverLifetime: grad,
  trail: { lifetime: 1, width: [[0, 1], [0.6, 0.7], [1, 0.25]], colorOverTrail: trailColour, minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'soft_circle', blend, intensity, order },
});

/** One strand of the scuff smear: torn dust drawn out flat along the face, drifting slowly forward and thinning. */
const smear = (id: string, time: number, v: number, size: [number, number], a: number, life: [number, number], count: number): Emitter => ({
  ...at, id, maxParticles: count + 2, bursts: [{ time, count }], speed: [0.02, 0.08], shape: { type: 'sphere', radius: 0.08 },
  space: 'world', lifetime: life, size, rotation: [0, 360], velocity: [v, 0.06, 0],
  colorOverLifetime: g([0, DUST, 0], [0.06, DUST, a], [0.35, DUST, 0.75 * a], [0.7, DUST, 0.35 * a], [1, DUST, 0]),
  sizeOverLifetime: [[0, 0.5], [0.3, 1.0], [1, 1.4]],
  render: { mode: 'stretched', stretch: 0.9, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
});

const emitters: Emitter[] = [
  // The scuff smear: flat strands of dust lying along the face, slow, the last thing left.
  smear('smear_root', 0.01, 0.4, [0.26, 0.34], 0.9, [0.8, 1.0], 5),
  smear('smear_far', 0.02, 0.8, [0.2, 0.28], 0.85, [0.6, 0.8], 4),
  smear('smear_back', 0.01, -0.3, [0.2, 0.26], 0.7, [0.55, 0.75], 3),
  {
    // Skitter: a few late sparks hopping low along the face in short arcs.
    ...at, phase: 'hold', id: 'skitter', maxParticles: 12,
    bursts: [{ time: 0, count: 4 }, { time: 0.06, count: 3 }, { time: 0.12, count: 3 }, { time: 0.18, count: 2 }],
    lifetime: [0.14, 0.24], speed: [0.1, 0.4], size: [0.036, 0.048],
    shape: { type: 'sphere', radius: 0.14 }, space: 'world', velocity: [2.4, 0.9, 0], gravity: 9.8,
    colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [0.7, HOT[2], 0.9], [1, HOT[3], 0]),
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
  },
  {
    // Spit: a few short streaks kicked back the incoming way, low along the face.
    ...at, id: 'spit', maxParticles: 8, bursts: [{ time: 0, count: 6 }],
    lifetime: [0.07, 0.14], speed: [0.2, 0.8], size: [0.024, 0.03],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [-1.9, 0.4, 0], gravity: 6,
    colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [1, HOT[2], 0]),
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Glance fan: the spark sheet skating off the face at a shallow angle, varied lengths, drooping.
    ...at, id: 'fan', maxParticles: 64, bursts: [{ time: 0.005, count: 38 }, { time: 0.03, count: 18 }],
    lifetime: [0.12, 0.26], speed: [0.3, 1.3], size: [0.032, 0.046],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [3.4, 0.9, 0], gravity: 9.8,
    colorOverLifetime: g([0, HOT[0], 0], [0.15, HOT[0], 1], [0.3, HOT[1], 1], [0.55, HOT[2], 0.95], [0.85, HOT[3], 0.7], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Incoming trace: the line the round came in on, laid in at a shallow angle onto the face; frame 1 only.
    ...one, id: 'incoming', space: 'world', lifetime: 0.07, size: 0.05, velocity: dir(IN, 0.5),
    colorOverLifetime: g([0, HOT[1], 0.85], [0.5, HOT[2], 0.6], [1, HOT[3], 0]),
    render: { mode: 'stretched', stretch: 1.4, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Scuff shell: the darker smear under the scuff, laid flat along the face.
    ...one, id: 'scuff_shell', space: 'world', lifetime: 0.12, size: 0.34, velocity: [1.2, 0, 0],
    colorOverLifetime: g([0, SHELL, 0.95], [0.5, SHELL, 0.5], [1, P[1], 0]),
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Bloom: a ragged pale burst flattened along the face around the scuff; frames 1-2.
    ...at, id: 'bloom', maxParticles: 6, bursts: [{ time: 0, count: 5 }], lifetime: [0.07, 0.11], speed: [0.1, 0.4],
    size: [0.34, 0.5], shape: { type: 'sphere', radius: 0.07 }, space: 'world', velocity: [1.4, 0.1, 0],
    colorOverLifetime: g([0, P[4], 0.95], [0.45, HOT[1], 0.7], [1, HOT[2], 0]),
    render: { mode: 'stretched', stretch: 0.14, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flare', order: 1 },
  },
  // The deflected round: a dark rust shell ribbon (holds its shape on light), an amber ribbon on it, a white-hot additive
  // ribbon inside, and a bright head glint.
  tracer('tracer_shell', 0.3, g([0, '#8a4418', 0.8], [0.6, '#6a3414', 0.7], [1, '#4a2410', 0]),
    g([0, '#ffffff', 1], [0.6, '#ffffff', 0.7], [1, '#ffffff', 0]), 'alpha', 1, 0),
  tracer('tracer_body', 0.2, g([0, '#f0a050', 1], [0.5, '#d07830', 1], [0.8, HOT[2], 0.8], [1, HOT[3], 0]),
    g([0, '#ffffff', 1], [0.6, '#ffffff', 0.85], [1, '#ffffff', 0.1]), 'alpha', 1.3, 1),
  tracer('tracer', 0.07, g([0, '#ffffff', 1], [0.6, P[4], 0.95], [0.85, HOT[1], 0.6], [1, HOT[1], 0]),
    g([0, '#ffffff', 1], [0.5, '#ffffff', 0.85], [1, '#ffffff', 0.05]), 'additive', 2.6, 2),
  {
    // Head: the bright glint on the front of the deflected round.
    ...one, id: 'tracer_head', space: 'world', lifetime: TL * 0.85, size: 0.16, velocity: dir(OUT, TV), gravity: 1.2,
    colorOverLifetime: g([0, '#ffffff', 1], [0.6, P[4], 0.85], [1, HOT[1], 0]),
    render: { mode: 'stretched', stretch: 0.02, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
  {
    // Scuff: the white-hot glancing contact, a flat streak along the face; the brightest value, frame 1 only.
    ...one, id: 'scuff', space: 'world', lifetime: 0.08, size: 0.18, velocity: [1.2, 0, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.7], [1, P[3], 0]),
    render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 3 },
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
      { node: 'distortion', strength: 0.16, scale: 1.2, scroll: [0.08, 0.02] },
      { node: 'noise', scale: 0.9, scroll: [0.05, 0.02], octaves: 3, seed: 17 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.3, edgeColor: '#2a2422' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flare: the bloom warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.6 }] },
  },
  lights: [{ id: 'scuff', anchor: 'target', phase: 'impact', color: '#f2e2c8', intensity: [[0, 1.1], [0.4, 0.3], [1, 0]], range: 1.4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.008, frequency: 36, seconds: 0.04 }] },
});
