// impact/pierce, realistic (basic; physical, lightning): a round that goes clean through. Everything is aimed (local +X
// is the hit direction) and leans forward and up along the exit line (A degrees above +X, so it reads inside the frame);
// nothing is radial and nothing flies back except a pinch of entry spatter. Frame 1: a white-hot glint at the entry, a
// tracer punching out along the exit line and a ragged hot bloom where the round tears out of the far side. A narrow
// cone of hot streaks jets out forward along the exit line and droops; spall chips fly out ahead with it and fall away
// off the far side. The residue is a long forward wake: torn, noise-eroded dust strands drawn out along the exit line
// at four speeds, so the wake lengthens, drifts on and thins, the last thing left. Lightning swaps the chips for forked
// arcs (procedural storm_bolt channels over a darker indigo rim) that crack forward from the exit point, flicker and
// re-strike weaker over three beats, and thins the wake to faint ozone haze.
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
  /** Exit dust body (darker) and the smoke alpha scale. */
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
  DUST: '#5a5148',
  smoke: 1,
  chips: true,
  arcs: false,
};
const LIGHTNING: Look = {
  P: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  HOT: ['#ffffff', '#b8c8ff', '#7486d0', '#3e3c86'],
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
const sub = { sub: true, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
/** The exit line: A degrees above the shot, so the forward wake has room in the frame. */
const A = 32;
const D = (v: number, up = 0): [number, number, number] => [Math.cos((A * Math.PI) / 180) * v, Math.sin((A * Math.PI) / 180) * v + up, 0];
/** Exit carrier: flies this far along the exit line (in CARRY seconds) and opens the exit layers where it dies. */
const EXIT = 0.36;
const CARRY = 0.02;
/** Arc carrier: the arcs open further out, so their channels (drawn head-first, tail behind) lie ahead of the exit. */
const ARC_OUT = 0.85;

const build = (L: Look): Emitter[] => {
  const { P, HOT } = L;
  const on = (v: boolean, a: number) => (v ? a : 0);
  /** One beat of arcs: forked channels cracking forward from the arc carrier, a different random fork each beat. */
  const arcs = (id: string, count: number, rim: boolean, peak: number): Emitter => ({
    ...sub, id, maxParticles: count + 2, bursts: [{ time: 0, count }],
    lifetime: [0.05, 0.075], speed: [0.2, 0.8], size: rim ? [0.56, 0.68] : [0.32, 0.4],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [3.2, 0.5, 0],
    colorOverLifetime: rim
      ? g([0, L.SHELL, on(L.arcs, 1)], [0.5, L.SHELL, on(L.arcs, 0.8)], [1, P[0], 0])
      : g([0, P[4], on(L.arcs, peak)], [0.3, P[3], on(L.arcs, 0.9 * peak)], [0.6, P[4], on(L.arcs, 0.8 * peak)], [1, P[2], 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
    render: rim
      ? { mode: 'stretched', stretch: 0.11, texture: BOLT_RIM, blend: 'alpha', intensity: 1 }
      : { mode: 'stretched', stretch: 0.11, texture: BOLT, blend: 'additive', intensity: 2.2, order: 1 },
  });
  /** A carrier for one beat of arcs: shoots out ahead along the shot and opens the beat where it dies. */
  const arcCarrier = (id: string, time: number, beat: string): Emitter => ({
    ...one, id, phase: time < 0.1 ? 'impact' : 'hold', bursts: [{ time: time < 0.1 ? time : time - 0.1, count: 1 }],
    lifetime: CARRY, size: 0.01, space: 'world', velocity: [ARC_OUT / CARRY, (0.18 + time) / CARRY, 0],
    colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
    subEmitters: [`arcs_rim${beat}`, `arcs${beat}`].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  });

  /** One strand of the forward wake: torn dust wisps thrown out along the exit line, drifting on and thinning. */
  const wake = (id: string, time: number, v: number, size: [number, number], a: number, life: [number, number], count: number): Emitter => ({
    ...at, id, speed: [0.05, 0.25], maxParticles: count + 2,
    bursts: [{ time, count }], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    lifetime: life, size, rotation: [0, 360], velocity: D(v, 0.06), gravity: -0.4,
    colorOverLifetime: g([0, L.DUST, 0], [0.12, L.DUST, a * L.smoke], [0.4, L.DUST, 0.8 * a * L.smoke], [0.75, L.DUST, 0.4 * a * L.smoke], [1, L.DUST, 0]),
    sizeOverLifetime: [[0, 0.45], [0.3, 1.0], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  });

  return [
    {
      // Exit carrier: flies out of the far side along the exit line and opens the bloom and its shell where it dies.
      ...one, id: 'exit_carrier', lifetime: CARRY, size: 0.01, space: 'world',
      velocity: D(EXIT / CARRY), colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
      subEmitters: ['exit_shell', 'exit_bloom'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    // Forward wake: torn dust strands thrown out along the exit line at four speeds, so the wake stretches longer as it
    // drifts on, rises a little, widens and thins (fast strands thin first).
    wake('wake_root', 0.012, 0.35, [0.3, 0.4], 0.95, [1.0, 1.15], 5),
    wake('wake_near', 0.016, 0.7, [0.26, 0.34], 1, [0.9, 1.05], 5),
    wake('wake_mid', 0.02, 1.1, [0.22, 0.3], 0.95, [0.8, 0.92], 5),
    wake('wake_far', 0.024, 1.6, [0.18, 0.24], 0.85, [0.66, 0.76], 5),
    {
      // Jet: long thin pale wisps racing out along the exit line ahead of the wake.
      ...at, id: 'jet', speed: [0.1, 0.4], maxParticles: 8,
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
      lifetime: [0.3, 0.42], size: [0.12, 0.18], velocity: D(2.0),
      colorOverLifetime: g([0, P[3], 0], [0.25, P[3], 0.75 * L.smoke], [0.55, L.DUST, 0.5 * L.smoke], [1, L.DUST, 0]),
      sizeOverLifetime: [[0, 0.6], [1, 1.6]],
      render: { mode: 'stretched', stretch: 0.18, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp' },
    },
    {
      // Exit shell: a darker torn halo under the exit bloom, so the frame-1 burst keeps its shape on a light ground.
      ...sub, id: 'exit_shell', speed: [0.1, 0.4], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
      lifetime: [0.08, 0.11], size: [0.46, 0.58], rotation: [0, 360], velocity: D(2.0),
      colorOverLifetime: g([0, L.SHELL, 0.9], [0.5, L.SHELL, 0.6], [1, P[1], 0]),
      render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flare' },
    },
    {
      // Exit bloom: the ragged hot burst where the round tears out, drawn out along the exit line; frames 1-2.
      ...sub, id: 'exit_bloom', speed: [0.2, 0.7], maxParticles: 6,
      bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
      lifetime: [0.07, 0.11], size: [0.3, 0.44], rotation: [0, 360], velocity: D(2.2),
      colorOverLifetime: g([0, P[4], 1], [0.25, HOT[1], 0.9], [0.6, HOT[2], 0.7], [1, HOT[3], 0]),
      render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flare', order: 1 },
    },
    {
      // Spall: angular fragments blown out ahead along the exit line, falling away off the far side (physical only).
      ...at, id: 'chips', maxParticles: 16, bursts: [{ time: 0.01, count: 14 }],
      lifetime: [0.3, 0.42], speed: [0.3, 0.8], size: [0.07, 0.11], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: D(1.9, 0.8), gravity: 9.8,
      colorOverLifetime: g([0, P[3], on(L.chips, 1)], [0.12, '#a08a74', on(L.chips, 1)], [0.85, '#6e5e52', on(L.chips, 1)], [1, '#6e5e52', 0]),
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
    },
    {
      // Back spatter: a pinch of short streaks kicked back out of the entry.
      ...at, id: 'spatter', maxParticles: 8, bursts: [{ time: 0, count: 6 }],
      lifetime: [0.08, 0.16], speed: [0.4, 1.2], size: [0.024, 0.032],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [-2.2, 0.7, 0], gravity: 6,
      colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [1, HOT[2], 0]),
      render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
    },
    {
      // Exit spray: a narrow cone of hot streaks jetting forward along the exit line, drooping under gravity.
      ...at, id: 'spray', maxParticles: 84, bursts: [{ time: 0, count: 52 }, { time: 0.03, count: 26 }],
      lifetime: [0.16, 0.32], speed: [0.3, 0.9], size: [0.05, 0.068],
      shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: D(3.0), gravity: 3,
      colorOverLifetime: g([0, HOT[0], 0], [0.12, HOT[0], 1], [0.3, HOT[1], 1], [0.5, HOT[2], 0.95], [0.8, HOT[3], 0.7], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.5]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 2 },
    },
    // arcs: three beats, each a fresh fork further out, weaker each time (lightning only)
    arcCarrier('arc_carrier', 0, ''),
    arcCarrier('arc_carrier2', 0.11, '2'),
    arcCarrier('arc_carrier3', 0.21, '3'),
    arcs('arcs_rim', 3, true, 1),
    arcs('arcs', 3, false, 1),
    arcs('arcs_rim2', 2, true, 0.8),
    arcs('arcs2', 2, false, 0.8),
    arcs('arcs_rim3', 1, true, 0.55),
    arcs('arcs3', 1, false, 0.55),
    {
      // Shell: the darker halo under the glint, drawn out along the shot line.
      ...one, id: 'shell', space: 'world', lifetime: 0.1, size: 0.36, velocity: [1.6, 0, 0],
      colorOverLifetime: g([0, L.SHELL, 0.95], [0.5, L.SHELL, 0.55], [1, P[1], 0]),
      render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      // Tracer: the hot punch-through racing out along the exit line, gone in two frames.
      ...one, id: 'tracer', space: 'world', lifetime: 0.1, size: 0.08, velocity: D(8),
      colorOverLifetime: g([0, P[4], 1], [0.4, HOT[1], 0.9], [1, HOT[2], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.5]],
      render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
    },
    {
      // Glint: the white-hot entry, a needle laid forward along the shot line; the brightest value, frame 1 only.
      ...one, id: 'glint', space: 'world', lifetime: 0.08, size: 0.11, velocity: [2, 0, 0],
      colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.7], [1, P[3], 0]),
      render: { mode: 'stretched', stretch: 0.22, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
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
      { node: 'distortion', strength: 0.16, scale: 1.2, scroll: [0.08, 0.04] },
      { node: 'noise', scale: 0.9, scroll: [0.05, 0.03], octaves: 3, seed: 11 },
      { node: 'dissolve', from: 0, to: 0.4, edge: 0.3, edgeColor: '#2a2422' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Wisp: a drawn-out streak of smoke, warped so its edges tear.
    wisp: { nodes: [{ node: 'distortion', strength: 0.15, scale: 1.3, scroll: [0.1, 0] }, { node: 'soft', distance: 0.3 }] },
    // Flare: the bloom warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.6 }] },
  },
  lights: [{ id: 'entry', anchor: 'target', phase: 'impact', color: '#f0e2cc', intensity: [[0, 1.2], [0.4, 0.35], [1, 0]], range: 1.6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.01, frequency: 34, seconds: 0.05 }], hitstop: { seconds: 0.04 } },
});
