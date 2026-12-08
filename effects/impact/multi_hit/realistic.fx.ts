// impact/multi_hit, realistic (basic; physical, lightning): a rapid string of four small hits scattered over the
// target, about 0.165 s apart (one beat per rig frame over the first third), each a quick pop at its own spot. Each
// pop: a white-hot pin of contact (the brightest value) inside a warm blackbody burst (noise-eroded licks ramped
// white-yellow to soot, two or three frames) over a darker torn shell (so it keeps its shape on a light ground), a
// light kick, a short spray of hot streaks that droop and bounce under gravity, a few rock chips that arc out, land,
// settle and fade, and two puffs of the pre-lit plume flipbook mapped to warm dust greys that rise, drift and thin out
// over ~1.3 s. Every pop rides an invisible carrier that stops on its spot and fires the pop on death. Lightning keeps
// the timing and scatter but swaps the burst and chips for forked cool-blue arc channels (alpha-blended, so they hold
// on a light ground) over a blue-violet shell, short blue-white crackle that barely falls, and a cold slate ozone haze.
// No rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Look = {
  /** taxonomy/element.yaml ramp, dark to light. */
  P: readonly [string, string, string, string, string];
  /** Streak cooling, hot to cold. */
  HOT: readonly [string, string, string, string];
  /** Darker shell under the bloom. */
  SHELL: string;
  /** Warm blackbody burst core per hit (physical) or none (lightning, its arcs are the core). */
  burst: boolean;
  /** Streak gravity and speed scale. */
  fall: number;
  chips: boolean;
  arcs: boolean;
};
const PHYSICAL: Look = {
  P: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  // basic: moderate blackbody, a little duller than the damage-tier hits
  HOT: ['#fff6e6', '#eec48a', '#b86a30', '#6a381c'],
  SHELL: '#4e3624',
  burst: true,
  fall: 1,
  chips: true,
  arcs: false,
};
const LIGHTNING: Look = {
  P: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  HOT: ['#ffffff', '#c4d2ff', '#7486d0', '#3a3880'],
  SHELL: '#3a3c72',
  burst: false,
  fall: 0.25,
  chips: false,
  arcs: true,
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** Smoke, noise -> grey-brown: dark soot in the folds, paler lit curls; mid-dark, never near the flash value. */
const SMOKE_RAMP: Gradient = g([0, '#2a2522', 1], [0.45, '#4a423c', 1], [1, '#7a7068', 1]);
/** Ozone haze: plume brightness -> cold slate. */
const COLD_RAMP: Gradient = g([0, '#22262e', 1], [0.45, '#3a404c', 1], [1, '#666e7c', 1]);
/** Burst, alpha -> blackbody: thin rim soot, dark red, orange, yellow, white-hot in the dense middle. */
const FIRE_RAMP: Gradient = g([0, '#140c0a', 1], [0.1, '#3a1a10', 1], [0.22, '#7a2c12', 1], [0.36, '#c8561c', 1], [0.52, '#f09a3a', 1], [0.7, '#ffd890', 1], [0.88, '#fff6e2', 1]);
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;

/** One pop: where it lands (offset from the target), when, its scale, a turn for its dust and the side its spray leans. */
type Pop = { at: Vec3; t: number; s: number; turn: number; lean: number };
// Four hits about 0.165 s apart, so the string lands over the first third (a beat per rig frame), all equally strong.
const POPS: Pop[] = [
  { at: [0.04, 0.02, 0], t: 0.045, s: 1.6, turn: 20, lean: 0.6 },
  { at: [0.48, 0.3, 0.05], t: 0.21, s: 1.5, turn: -40, lean: 1.4 },
  { at: [-0.46, 0.14, -0.04], t: 0.375, s: 1.55, turn: 70, lean: -1.3 },
  { at: [0.12, -0.34, 0.06], t: 0.54, s: 1.5, turn: 150, lean: -0.7 },
];

const build = (L: Look): Emitter[] => {
  const { P, HOT } = L;
  const on = (v: boolean, a: number) => (v ? a : 0);
  const out: Emitter[] = [];
  const carriers: Emitter[] = [];
  // Layers of all pops, grouped by layer kind back to front so each batch draws in a stable order.
  const groups: Record<string, Emitter[]> = { smoke: [], shell: [], burst: [], chips: [], bloom: [], sparks: [], arcs: [], core: [] };

  POPS.forEach((pop, i) => {
    const { s } = pop;
    const id = `p${i}`;
    const direct = pop.t === 0;
    const base = direct
      ? { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0 }
      : { sub: true, anchor: 'target' as const, loop: false, rate: 0 };
    const at = (n: number, extra = 0) => ({ bursts: [{ time: direct ? extra : 0, count: n }] });
    const rot: [number, number] = [pop.turn - 25, pop.turn + 25];

    // Smoke: the pre-lit plume flipbook (two puffs per hit, own size, turn and start), mapped to warm dust greys
    // (physical) or cold blue-grey ozone (lightning); it rises, drifts downwind, widens and thins out.
    const smoke = (sid: string, material: string, a: number): Emitter => ({
      ...base, id: `${id}_${sid}`, ...at(2), maxParticles: 2, speed: [0.05, 0.2],
      lifetime: [1.2, 1.45], size: [0.32 * s, 0.46 * s], rotation: [pop.turn - 40, pop.turn + 40],
      shape: { type: 'sphere', radius: 0.06 * s }, space: 'world', velocity: [0.16 + pop.lean * 0.04, 0.42, 0], gravity: -0.12,
      colorOverLifetime: g([0, '#ffffff', 0], [0.06, '#ffffff', 0.62 * a], [0.4, '#ffffff', 0.45 * a], [0.75, '#ffffff', 0.18 * a], [1, '#ffffff', 0]),
      sizeOverLifetime: [[0, 0.45], [0.25, 0.9], [1, 1.6]],
      textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
      render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
    });
    groups.smoke!.push(smoke('smoke', 'plume', on(!L.arcs, 1)), smoke('ozone', 'cold_plume', on(L.arcs, 0.85)));
    // Shell: a darker torn halo under the bloom, so each pop keeps its shape on a light ground.
    groups.shell!.push({
      ...base, id: `${id}_shell`, ...at(2), maxParticles: 2, speed: [0.1, 0.3],
      lifetime: [0.09, 0.12], size: [0.3 * s, 0.38 * s], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world',
      colorOverLifetime: g([0, L.SHELL, 0.85], [0.5, L.SHELL, 0.5], [1, P[1], 0]),
      sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flare' },
    });
    // Burst: the warm blackbody core of each hit, a few warped licks hot white-yellow in the middle and sooty at the
    // rim (ramped on alpha), cooling through orange in two or three frames (physical only).
    groups.burst!.push({
      ...base, id: `${id}_burst`, ...at(3), maxParticles: 3, speed: [0.2, 0.6],
      lifetime: [0.1, 0.14], size: [0.34 * s, 0.46 * s], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.03 * s }, space: 'world', velocity: [0, 0.3, 0],
      colorOverLifetime: g([0, '#ffffff', on(L.burst, 1)], [0.35, '#ffffff', on(L.burst, 0.75)], [0.7, '#ffffff', on(L.burst, 0.4)], [1, '#ffffff', 0]),
      sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'fire', order: 1 },
    });
    // Chips: a few rock flakes knocked loose, thrown up and out and falling away under gravity (physical only).
    groups.chips!.push({
      ...base, id: `${id}_chips`, ...at(Math.round(3 + 2 * s)), maxParticles: 6, speed: [0.7, 1.4],
      lifetime: [1.0, 1.25], size: [0.04 * s + 0.02, 0.06 * s + 0.02], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [pop.lean * 0.7, 1.5, 0.2], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.25, dampen: 0.8, lifetimeLoss: 0 },
      colorOverLifetime: g([0, P[3], on(L.chips, 1)], [0.1, '#9a8672', on(L.chips, 1)], [0.7, '#6a5c50', on(L.chips, 1)], [1, '#6a5c50', 0]),
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
    });
    // Bloom: the ragged hot burst of the pop itself, a few torn blobs, gone in two or three frames.
    groups.bloom!.push({
      ...base, id: `${id}_bloom`, ...at(3), maxParticles: 3, speed: [0.2, 0.6],
      lifetime: [0.08, 0.11], size: [0.15 * s, 0.22 * s], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world',
      colorOverLifetime: g([0, P[4], 1], [0.3, HOT[1], 0.85], [0.65, HOT[2], 0.5], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flare', order: 1 },
    });
    // Sparks: short hot streaks leaning to one side, drooping and skipping off the ground (lightning: crackle that
    // barely falls and dies sooner).
    groups.sparks!.push({
      ...base, id: `${id}_sparks`, ...at(Math.round(7 + 5 * s)), maxParticles: 14,
      speed: [1.4, 3.8], lifetime: L.arcs ? [0.07, 0.16] : [0.16, 0.36], size: [0.026, 0.04],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [pop.lean * 1.8, 1.6, 0.2], gravity: 8 * L.fall,
      collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
      colorOverLifetime: g([0, HOT[0], 1], [0.15, HOT[1], 1], [0.5, HOT[2], 0.9], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.45]],
      render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
    });
    // Arcs: forked channels cracking out of the pop, a different random fork each time (lightning only).
    groups.arcs!.push({
      ...base, id: `${id}_arcs`, ...at(2), maxParticles: 3, speed: [2.4, 3.8],
      lifetime: [0.08, 0.11], size: [0.2 * s, 0.25 * s],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world',
      colorOverLifetime: g([0, '#9cb0ff', on(L.arcs, 1)], [0.3, '#7c8ee8', on(L.arcs, 0.75)], [0.6, '#9cb0ff', on(L.arcs, 0.9)], [1, '#5a60b8', 0]),
      textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
      render: { mode: 'stretched', stretch: 0.09, texture: BOLT, blend: 'alpha', intensity: 1.15, order: 2 },
    });
    // Core: the white-hot pin of contact, the brightest value of each pop, one or two frames.
    groups.core!.push({
      ...base, id: `${id}_core`, ...at(1), maxParticles: 1, speed: 0,
      lifetime: 0.08, size: 0.09 * s, shape: { type: 'point' }, space: 'world',
      colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.6], [1, P[3], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
    });

    if (!direct) {
      const kids = Object.values(groups).flatMap((list) => list.filter((e) => e.id.startsWith(`${id}_`)).map((e) => e.id));
      carriers.push({
        // Carrier: invisible, stops on its spot and fires the pop there on death.
        id: `${id}_carrier`, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 1,
        bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
        lifetime: pop.t, speed: 0, size: 0.01, velocity: carry(pop.at, pop.t),
        colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
        subEmitters: kids.map((emitter) => ({ trigger: 'death' as const, emitter })),
        render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
      });
    }
  });

  out.push(...carriers, ...Object.values(groups).flat());
  return out;
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

/** Contact light: a flicker that kicks on every pop and settles. */
const KICKS: [number, number][] = [[0, 0], [0.075, 2.6], [0.2, 0.3], [0.35, 2.5], [0.47, 0.3], [0.625, 2.5], [0.75, 0.3], [0.9, 2.5], [1, 0.4]];

export default defineEffect({
  id: 'impact/multi_hit',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.6 },
    { name: 'hold', start: 0.6, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, lightning: { gradients: grads(LIGHTNING) } },
  emitters: build(PHYSICAL),
  materials: {
    // The pre-lit plume clip: brightness picks warm dust greys or cold ozone slate (no bright centre).
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SMOKE_RAMP }, { node: 'soft', distance: 0.5 }] },
    cold_plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD_RAMP }, { node: 'soft', distance: 0.5 }] },
    // Fire: a soft blob warped and eaten by noise; alpha picks the blackbody ramp (soot rim to white-yellow heart).
    fire: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 1.2, scroll: [0, 0.2] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 9 },
      { node: 'ramp', input: 'alpha', gradient: FIRE_RAMP },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.25, edgeColor: '#2a1a14' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Flare: the bloom warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.4 }] },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#ece6dc', intensity: KICKS, range: 2.6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.008, frequency: 30, seconds: 0.26 }], hitstop: { seconds: 0.02 } },
});
