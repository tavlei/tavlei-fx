// impact/headshot, realistic (damage, physical): a tight, precise hit at the head, aimed along the shot (local +X).
// Frame 1: a small white-hot pinpoint with a short needle through it along the shot line (no star, no wide bloom), and a
// thin pressure shock (a ring sprite broken up by noise erosion, pale and faint) that opens fast and is gone by frame 3.
// A dense, fine spray of short hot needles bursts out the far side in a tight cone along the shot, with a few fine
// flecks all round; a handful of tiny metal fragments arc down and skip; and a fine grey mist plume (soft wisps
// drawn out along the shot) hangs behind the head and drifts on, the residue.
// Smaller and sharper than impact/finisher, narrower than impact/pierce. Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling (damage tier: the most saturated of the four hits). */
const HOT = ['#fffaf0', '#ffcf7e', '#e07628', '#8a3a12'] as const;
const SHELL = '#5e3418';
const MIST = '#5c544c';
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const sub = { anchor: 'target' as const, aim: true, sub: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

const emitters: Emitter[] = [
  {
    // Mist carrier: flies out of the far side of the head and opens the mist there.
    ...one, id: 'mist_carrier', bursts: [{ time: 0.005, count: 1 }], space: 'world', lifetime: 0.03, size: 0.01,
    velocity: [0.5 / 0.03, 0, 0], colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
    subEmitters: [{ trigger: 'death', emitter: 'mist' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Mist: a fine plume blown out behind the head, drawn out along the shot (stretched back to the head), thinning.
    ...sub, id: 'mist', speed: [0.05, 0.2], maxParticles: 4, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', lifetime: [0.85, 1.0], size: [0.3, 0.4],
    velocity: [0.55, 0.08, 0],
    colorOverLifetime: g([0, MIST, 0.75], [0.3, MIST, 0.55], [0.7, MIST, 0.22], [1, MIST, 0]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.8, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // Fragments: tiny metal/bone-hard flakes thrown out the far side, arcing down and skipping once.
    ...at, id: 'fragments', maxParticles: 6, bursts: [{ time: 0.01, count: 5 }],
    lifetime: [0.55, 0.8], speed: [0.3, 0.9], size: [0.03, 0.045], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [1.1, 1.5, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.05 },
    colorOverLifetime: g([0, P[3], 1], [0.12, '#b4a08c', 1], [0.85, '#8e7c6c', 1], [1, '#8e7c6c', 0]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  {
    // Flecks: a few fine flecks all round the contact, one to two frames.
    ...at, id: 'flecks', maxParticles: 14, bursts: [{ time: 0, count: 12 }],
    lifetime: [0.05, 0.11], speed: [1.6, 3.2], size: [0.012, 0.018],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world',
    colorOverLifetime: g([0, HOT[0], 1], [0.4, HOT[1], 1], [1, HOT[2], 0]),
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
  },
  {
    // Spray: the dense fine back-spray out the far side, a tight cone of short needles with varied lengths.
    ...at, id: 'spray', maxParticles: 60, bursts: [{ time: 0, count: 36 }, { time: 0.02, count: 18 }],
    lifetime: [0.1, 0.24], speed: [0.2, 1.0], size: [0.016, 0.024],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [3.6, 0.4, 0], gravity: 7,
    colorOverLifetime: g([0, HOT[0], 1], [0.1, HOT[1], 1], [0.4, HOT[2], 0.95], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.45]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.25 },
  },
  {
    // Shock: a thin pressure shell opening fast, eroded into broken arcs; pale and faint, gone by frame 3.
    ...one, id: 'shock', space: 'world', lifetime: 0.15, size: 1.0, rotation: [0, 360],
    colorOverLifetime: g([0, '#b08a62', 0.6], [0.35, '#9a7656', 0.3], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.45], [0.4, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring', blend: 'alpha', intensity: 1.2, material: 'shock' },
  },
  {
    // Shell: the darker halo under the needle, so the pinpoint keeps its shape on a light ground.
    ...one, id: 'shell', space: 'world', lifetime: 0.1, size: 0.24, velocity: [-1, 0, 0],
    colorOverLifetime: g([0, SHELL, 0.95], [0.5, SHELL, 0.5], [1, P[1], 0]),
    render: { mode: 'stretched', stretch: 0.42, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Pin shell: a small dark amber halo right under the pinpoint, so the white-hot point has an edge on a light ground.
    ...one, id: 'pin_shell', space: 'world', lifetime: 0.1, size: 0.3,
    colorOverLifetime: g([0, SHELL, 0.9], [0.5, SHELL, 0.5], [1, P[1], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Needle: a short white-hot line through the contact along the shot.
    ...one, id: 'needle', space: 'world', lifetime: 0.08, size: 0.03, velocity: [-1, 0, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.4, P[4], 0.75], [1, HOT[1], 0]),
    render: { mode: 'stretched', stretch: 0.42, texture: 'soft_circle', blend: 'alpha', intensity: 2.4, order: 1 },
  },
  {
    // Pin: the white-hot pinpoint at the contact, the brightest value; small, over everything for two frames.
    ...one, id: 'pin', space: 'world', lifetime: 0.1, size: 0.1,
    colorOverLifetime: g([0, '#ffffff', 1], [0.4, P[4], 0.6], [1, P[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 2.3, order: 1 },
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
    dust: { nodes: [{ node: 'distortion', strength: 0.09, scale: 0.9, scroll: [0.04, 0.03] }, { node: 'soft', distance: 0.2 }] },
    // noise erosion breaks the thin ring into uneven arcs that eat away as it opens (never a clean circle)
    shock: { nodes: [
      { node: 'distortion', strength: 0.05, scale: 1.2, scroll: [0, 0] },
      { node: 'noise', scale: 0.6, scroll: [0, 0], octaves: 2, seed: 13 },
      { node: 'dissolve', from: 0.3, to: 0.8, edge: 0.5, edgeColor: '#8a6440' },
    ] },
  },
  lights: [{ id: 'pin', anchor: 'target', phase: 'impact', color: '#f6e4c8', intensity: [[0, 1.2], [0.3, 0.3], [1, 0]], range: 1.0 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.014, frequency: 34, seconds: 0.06 }], hitstop: { seconds: 0.06 } },
});
