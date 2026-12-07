// impact/pierce, realistic (basic; physical, lightning): a round that goes clean through. Everything is aimed (local +X
// is the hit direction) and leans forward; nothing is radial. Frame 1: a short hot glint lies along the shot line at the
// entry point, and a thin tracer punches out of the far side. Then a narrow jet of thin hot streaks sprays forward and
// droops under gravity, a pinch of spatter kicks back out of the entry, a few angular chips (physical) fly out ahead,
// arc down and skip, and a small exit puff (a generated smoke puff over a darker dust body, k6lite smoke_puff_r6_s802)
// opens a little way out on the exit side and drifts on, the last thing left. Lightning swaps the chips for forked arcs
// (procedural storm_bolt channels over a darker indigo rim) that crack forward from the exit, flicker and re-strike
// weaker over three beats, and turns the streaks into blue-white crackle and the puff into faint ozone haze.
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
  DUST: '#4e4640',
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
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_RIM = { file: 'textures/procedural/storm_bolt_rim.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Every emitter sits on the target and is aimed: +X is the hit direction. */
const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
/** Exit puff: a carrier flies this far out of the far side before the puff opens. */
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

  return [
    {
      // Exit carrier: flies out of the far side and opens the puff where it dies.
      ...one, id: 'exit_carrier', bursts: [{ time: 0.01, count: 1 }], lifetime: CARRY, size: 0.01, space: 'world',
      velocity: [EXIT / CARRY, 0.02 / CARRY, 0], colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
      subEmitters: [{ trigger: 'death', emitter: 'exit_body' }, { trigger: 'death', emitter: 'exit_puff' }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      // Exit body: a darker ragged dust mass under the puff, so the residue reads on a light ground.
      id: 'exit_body', sub: true, anchor: 'target', aim: true, loop: false, rate: 0, speed: 0, maxParticles: 1,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      lifetime: 1.15, size: 0.66, rotation: -20, velocity: [0.28, 0.16, 0],
      colorOverLifetime: g([0, L.DUST, 0.75 * L.smoke], [0.25, L.DUST, 0.6 * L.smoke], [0.6, L.DUST, 0.28 * L.smoke], [1, L.DUST, 0]),
      sizeOverLifetime: [[0, 0.35], [0.3, 0.85], [1, 1.25]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
    },
    {
      // Exit puff: the generated smoke puff (white atlas, fades out with no pop) drifting on along the shot.
      id: 'exit_puff', sub: true, anchor: 'target', aim: true, loop: false, rate: 0, speed: [0.05, 0.22], maxParticles: 2,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.07 }, space: 'world',
      lifetime: 1.1, size: 0.5, rotation: [0, 360], velocity: [0.28, 0.18, 0],
      colorOverLifetime: g([0, '#ffffff', 0.55 * L.smoke], [0.3, '#ffffff', 0.4 * L.smoke], [0.7, '#ffffff', 0.15 * L.smoke], [1, '#ffffff', 0]),
      sizeOverLifetime: [[0, 0.4], [0.3, 0.9], [1, 1.2]],
      textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
      render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'puff' },
    },
    {
      // Chips: a few angular fragments thrown out ahead, arcing down, skipping once and settling (physical only).
      ...at, id: 'chips', maxParticles: 7, bursts: [{ time: 0.01, count: 5 }],
      lifetime: [0.6, 0.85], speed: [0.4, 1.2], size: [0.05, 0.08], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [1.9, 1.3, 0], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.05 },
      colorOverLifetime: g([0, P[3], on(L.chips, 1)], [0.12, '#b09a84', on(L.chips, 1)], [0.85, '#8a7868', on(L.chips, 1)], [1, '#8a7868', 0]),
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
    },
    {
      // Back spatter: a pinch of short streaks kicked back out of the entry.
      ...at, id: 'spatter', maxParticles: 6, bursts: [{ time: 0, count: 5 }],
      lifetime: [0.08, 0.16], speed: [0.4, 1.2], size: [0.016, 0.022],
      shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [-1.8, 0.6, 0], gravity: 6,
      colorOverLifetime: g([0, HOT[0], 1], [0.3, HOT[1], 1], [1, HOT[2], 0]),
      render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
    },
    {
      // Spray: the narrow forward jet of thin hot streaks, varied lengths, drooping and skipping on the ground.
      ...at, id: 'spray', maxParticles: 34, bursts: [{ time: 0.005, count: 20 }, { time: 0.03, count: 10 }],
      lifetime: [0.14, 0.32], speed: [0.3, 1.3], size: [0.018, 0.028],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [3.7, 0.5, 0], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
      colorOverLifetime: g([0, HOT[0], 1], [0.08, HOT[1], 1], [0.3, HOT[2], 0.95], [0.8, HOT[3], 0.7], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.5]],
      render: { mode: 'stretched', stretch: 0.055, texture: 'soft_circle', blend: 'alpha', intensity: 1.15 },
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
    // Exit puff: the smoke atlas stays white; its luma picks a dull grey ramp, darker than the hit.
    puff: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([0, '#1c1a19', 1], [0.55, '#4c4845', 1], [1, '#7e7974', 1]) }, { node: 'soft', distance: 0.3 }] },
    // warped uvs break the round sprite into a ragged wisp (no ramp: the gradient keeps its colour)
    dust: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.2, scroll: [0.04, 0.04] }, { node: 'soft', distance: 0.2 }] },
  },
  lights: [{ id: 'entry', anchor: 'target', phase: 'impact', color: '#f0e2cc', intensity: [[0, 1.1], [0.4, 0.3], [1, 0]], range: 1.1 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.01, frequency: 34, seconds: 0.05 }], hitstop: { seconds: 0.04 } },
});
