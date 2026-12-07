// impact/pierce, realistic (basic; physical, lightning): a round that goes clean through. Everything is aimed (local +X
// is the hit direction) and leans forward and up (the exit cone is tilted up so it reads inside the frame); nothing is
// radial. Frame 1: a small hot glint at the entry and a thin tracer punching out of the far side. Then a dense forward
// cone of hot streaks sprays out of the exit and droops under gravity, a pinch of spatter kicks back out of the entry,
// angular debris flies out with the cone, arcs down and leaves, and an elongated exit wake (procedural noise-eroded
// dust strung out at four speeds, plus long drawn-out wisps racing ahead) stretches along the exit line, drifts and
// thins, the last thing left. Lightning swaps the debris for forked arcs (procedural storm_bolt channels over a darker
// indigo rim) that crack forward from the exit, flicker and re-strike weaker over three beats, and thins the wake to
// faint ozone haze.
// No rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Look = {
  /** taxonomy/element.yaml ramp, dark to light. */
  P: readonly [string, string, string, string, string];
  /** Streak cooling, hot to cold. */
  HOT: readonly [string, string, string, string];
  /** Darker shell under the glint, so it keeps its shape on a light ground. */
  SHELL: string;
  /** Exit dust body (darker) and the smoke clip's alpha scale. */
  DUST: string;
  smoke: number;
  /** Chips on (physical) or off; arcs on (lightning) or off. */
  chips: boolean;
  arcs: boolean;
};
const PHYSICAL: Look = {
  P: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  // basic: moderate blackbody, a little duller than the damage-tier hits
  HOT: ['#fff6e6', '#ecc488', '#b86a30', '#6e3a1c'],
  SHELL: '#5a3a22',
  DUST: '#5e554d',
  smoke: 1,
  chips: true,
  arcs: false,
};
const LIGHTNING: Look = {
  P: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  HOT: ['#ffffff', '#d4e0ff', '#8496d8', '#3e3c86'],
  SHELL: '#2a2660',
  DUST: '#565a70',
  smoke: 0.4,
  chips: false,
  arcs: true,
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_RIM = { file: 'textures/procedural/storm_bolt_rim.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Every emitter sits on the target and is aimed: +X is the hit direction. */
const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
/** Exit wake: a carrier flies this far out of the far side before the wake opens. */
const EXIT = 0.26;
const CARRY = 0.05;

const build = (L: Look): Emitter[] => {
  const { P, HOT } = L;
  const on = (v: boolean, a: number) => (v ? a : 0);
  /** One beat of arcs: forked channels cracking forward out of the exit, a different random fork each beat. */
  const arcs = (id: string, time: number, count: number, rim: boolean, peak: number): Emitter => ({
    ...at, id, phase: time < 0.1 ? 'impact' : 'hold', maxParticles: count + 2, bursts: [{ time: time < 0.1 ? time : time - 0.1, count }],
    lifetime: [0.05, 0.075], speed: [0.8, 2.6], size: rim ? [0.4, 0.48] : [0.24, 0.3],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [3.6, 0.3, 0],
    colorOverLifetime: rim
      ? g([0, L.SHELL, on(L.arcs, 1)], [0.5, L.SHELL, on(L.arcs, 0.8)], [1, P[0], 0])
      : g([0, P[4], on(L.arcs, peak)], [0.3, P[3], on(L.arcs, 0.9 * peak)], [0.6, P[4], on(L.arcs, 0.8 * peak)], [1, P[2], 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
    render: rim
      ? { mode: 'stretched', stretch: 0.1, texture: BOLT_RIM, blend: 'alpha', intensity: 1 }
      : { mode: 'stretched', stretch: 0.1, texture: BOLT, blend: 'additive', intensity: 2.2, order: 1 },
  });

  /** One strand of the exit wake: eroded dust wisps opening where the round left, drifting on along the exit line. */
  const wake = (id: string, v: number, size: [number, number], a: number, life: [number, number]): Emitter => ({
    id, sub: true, anchor: 'target', aim: true, loop: false, rate: 0, speed: [0.05, 0.25], maxParticles: 6,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    lifetime: life, size, rotation: [0, 360], velocity: [v * 0.72, v * 0.7 + 0.1, 0],
    colorOverLifetime: g([0, L.DUST, 0], [0.05, L.DUST, a * L.smoke], [0.3, L.DUST, 0.7 * a * L.smoke], [0.65, L.DUST, 0.3 * a * L.smoke], [1, L.DUST, 0]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 2.0]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  });

  return [
    {
      // Exit carrier: flies out of the far side and opens the wake where it dies.
      ...one, id: 'exit_carrier', bursts: [{ time: 0.01, count: 1 }], lifetime: CARRY, size: 0.01, space: 'world',
      velocity: [EXIT / CARRY, 0.16 / CARRY, 0], colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
      subEmitters: ['wake_root', 'wake_near', 'wake_mid', 'wake_far', 'jet', 'exit_bloom'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    // Exit wake: an elongated trail of eroded dust strung out along the exit line (three speeds, so it stretches out
    // as it drifts), widening and thinning; the residue.
    wake('wake_root', 0.2, [0.3, 0.42], 0.9, [0.85, 1.05]),
    wake('wake_near', 0.6, [0.26, 0.36], 1, [0.75, 0.95]),
    wake('wake_mid', 1.1, [0.2, 0.3], 1, [0.6, 0.75]),
    wake('wake_far', 1.6, [0.15, 0.22], 0.9, [0.45, 0.6]),
    {
      // Jet: long thin drawn-out wisps racing out along the exit line ahead of the wake, the elongated exit plume.
      id: 'jet', sub: true, anchor: 'target', aim: true, loop: false, rate: 0, speed: [0.1, 0.4], maxParticles: 8,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
      lifetime: [0.4, 0.55], size: [0.09, 0.14], velocity: [1.5, 1.5, 0],
      colorOverLifetime: g([0, P[3], 0], [0.3, P[3], 0.7 * L.smoke], [0.55, L.DUST, 0.5 * L.smoke], [1, L.DUST, 0]),
      sizeOverLifetime: [[0, 0.6], [1, 1.8]],
      render: { mode: 'stretched', stretch: 0.13, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp' },
    },
    {
      // Exit bloom: the hot burst where the round tears out, stretched forward; frames 1-2.
      id: 'exit_bloom', sub: true, anchor: 'target', aim: true, loop: false, rate: 0, speed: [0.3, 0.9], maxParticles: 5,
      bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
      lifetime: [0.06, 0.1], size: [0.16, 0.26], rotation: [0, 360], velocity: [1.1, 1.1, 0],
      colorOverLifetime: g([0, P[4], 1], [0.4, HOT[1], 0.85], [1, HOT[2], 0]),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flare', order: 1 },
    },
    {
      // Debris: angular fragments thrown out of the exit in the cone, arcing down and leaving (physical only).
      ...at, id: 'chips', maxParticles: 14, bursts: [{ time: 0.01, count: 12 }],
      lifetime: [0.45, 0.7], speed: [0.3, 0.8], size: [0.05, 0.09], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0.9, 2.6, 0], gravity: 9.8,
      colorOverLifetime: g([0, P[3], on(L.chips, 1)], [0.12, '#a08a74', on(L.chips, 1)], [0.85, '#6e5e52', on(L.chips, 1)], [1, '#6e5e52', 0]),
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
    },
    {
      // Back spatter: a pinch of short streaks kicked back out of the entry.
      ...at, id: 'spatter', maxParticles: 8, bursts: [{ time: 0, count: 6 }],
      lifetime: [0.08, 0.16], speed: [0.4, 1.2], size: [0.016, 0.022],
      shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [-1.8, 0.6, 0], gravity: 6,
      colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [1, HOT[2], 0]),
      render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
    },
    {
      // Exit spray: the dense forward cone of hot streaks out of the far side, angled up, drooping under gravity.
      ...at, id: 'spray', maxParticles: 80, bursts: [{ time: 0.01, count: 46 }, { time: 0.035, count: 24 }],
      lifetime: [0.22, 0.42], speed: [0.2, 0.7], size: [0.026, 0.04],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [1.8, 2.3, 0], gravity: 7,
      colorOverLifetime: g([0, HOT[0], 0], [0.22, HOT[0], 1], [0.3, HOT[1], 1], [0.45, HOT[2], 0.95], [0.8, HOT[3], 0.7], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.5]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
    },
    // arcs: three beats, each a fresh fork, weaker each time (lightning only)
    arcs('arcs_rim', 0, 3, true, 1),
    arcs('arcs', 0, 3, false, 1),
    arcs('arcs_rim2', 0.11, 2, true, 0.8),
    arcs('arcs2', 0.11, 2, false, 0.8),
    arcs('arcs_rim3', 0.21, 1, true, 0.55),
    arcs('arcs3', 0.21, 1, false, 0.55),
    {
      // Shell: the darker halo under the glint, along the shot line.
      ...one, id: 'shell', space: 'world', lifetime: 0.1, size: 0.2, velocity: [-1, 0, 0],
      colorOverLifetime: g([0, L.SHELL, 0.95], [0.5, L.SHELL, 0.55], [1, P[1], 0]),
      render: { mode: 'stretched', stretch: 0.42, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      // Tracer: the thin hot punch-through racing out of the far side, gone in two frames.
      ...one, id: 'tracer', space: 'world', lifetime: 0.09, size: 0.045, velocity: [8, 0.1, 0],
      colorOverLifetime: g([0, P[4], 1], [0.4, HOT[1], 0.85], [1, HOT[2], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.4]],
      render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
    },
    {
      // Glint: the white-hot entry, a short needle laid along the shot line; the brightest value, frame 1 only.
      ...one, id: 'glint', space: 'world', lifetime: 0.08, size: 0.06, velocity: [-1, 0, 0],
      colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.7], [1, P[3], 0]),
      render: { mode: 'stretched', stretch: 0.36, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
    },
  ];
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/pierce',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'hold', start: 0.1, end: 0.35 },
    { name: 'linger', start: 0.35, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, lightning: { gradients: grads(LIGHTNING) } },
  emitters: build(PHYSICAL),
  materials: {
    // Cloud: a soft blob warped and eaten by noise into a ragged, thinning wisp (never a clean puff).
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0.06, 0.05] },
      { node: 'noise', scale: 0.8, scroll: [0.03, 0.05], octaves: 3, seed: 11 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.3, edgeColor: '#2a2422' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Wisp: a drawn-out streak of smoke, warped so its edges tear.
    wisp: { nodes: [{ node: 'distortion', strength: 0.15, scale: 1.3, scroll: [0.1, 0] }, { node: 'soft', distance: 0.3 }] },
    // Flare: the bloom warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.6 }] },
  },
  lights: [{ id: 'entry', anchor: 'target', phase: 'impact', color: '#f0e2cc', intensity: [[0, 1.1], [0.4, 0.3], [1, 0]], range: 1.1 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.01, frequency: 34, seconds: 0.05 }], hitstop: { seconds: 0.04 } },
});
