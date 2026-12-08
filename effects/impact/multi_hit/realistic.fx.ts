// impact/multi_hit, realistic (basic; physical, lightning): a rapid string of five small hits scattered over the
// target, 0.05-0.07 s apart, each a quick pop at its own spot and its own size (never a row of identical puffs). Each
// pop: a white-hot pin of contact (the brightest value, one or two frames), a ragged hot bloom over a darker torn
// shell (so it keeps its shape on a light ground), a short spray of hot streaks that droop and bounce under gravity,
// a few rock chips knocked loose that fall away, and a small uneven dust puff that rises, widens and thins out over
// ~1.5-2 s. The off-centre pops ride invisible carriers that stop on their spot and fire the pop on death. Lightning
// keeps the timing and scatter but swaps the chips for forked arc channels that crack out of each pop, turns the
// streaks into short blue-white crackle that barely falls, and thins the dust to faint ozone haze.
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
  /** Dust body colour (darker mass under the pale billows) and the dust alpha scale. */
  DUST: string;
  dust: number;
  /** Pale billows alpha scale (the flipbook over the body). */
  billow: number;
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
  DUST: '#5e554c',
  dust: 1,
  billow: 1,
  fall: 1,
  chips: true,
  arcs: false,
};
const LIGHTNING: Look = {
  P: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  HOT: ['#ffffff', '#c4d2ff', '#7486d0', '#3a3880'],
  SHELL: '#262258',
  DUST: '#3e4258',
  dust: 0.9,
  billow: 0.25,
  fall: 0.25,
  chips: false,
  arcs: true,
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_RIM = { file: 'textures/procedural/storm_bolt_rim.png' } as const;

/** One pop: where it lands (offset from the target), when, its scale, a turn for its dust and the side its spray leans. */
type Pop = { at: Vec3; t: number; s: number; turn: number; lean: number };
const POPS: Pop[] = [
  { at: [0, 0, 0], t: 0, s: 1.7, turn: 20, lean: 0.6 },
  { at: [0.52, 0.34, 0.05], t: 0.07, s: 1.3, turn: -40, lean: 1.4 },
  { at: [-0.48, 0.12, -0.04], t: 0.13, s: 1.5, turn: 70, lean: -1.3 },
  { at: [0.2, -0.4, 0.06], t: 0.2, s: 1.15, turn: -10, lean: 0.9 },
  { at: [-0.14, 0.52, 0], t: 0.28, s: 1.8, turn: 150, lean: -0.7 },
];

const build = (L: Look): Emitter[] => {
  const { P, HOT } = L;
  const on = (v: boolean, a: number) => (v ? a : 0);
  const out: Emitter[] = [];
  const carriers: Emitter[] = [];
  // Layers of all pops, grouped by layer kind back to front so each batch draws in a stable order.
  const groups: Record<string, Emitter[]> = { body: [], puff: [], shell: [], chips: [], rim: [], bloom: [], sparks: [], arcs: [], core: [] };

  POPS.forEach((pop, i) => {
    const { s } = pop;
    const id = `p${i}`;
    const direct = pop.t === 0;
    const base = direct
      ? { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0 }
      : { sub: true, anchor: 'target' as const, loop: false, rate: 0 };
    const at = (n: number, extra = 0) => ({ bursts: [{ time: direct ? extra : 0, count: n }] });
    const rot: [number, number] = [pop.turn - 25, pop.turn + 25];

    // Dust body: the darker warm mass of the puff, rising slowly, warped into a ragged shape and thinning out.
    groups.body!.push({
      ...base, id: `${id}_body`, ...at(2), maxParticles: 2, speed: [0.04, 0.12],
      lifetime: [1.3 + 0.3 * s, 1.6 + 0.3 * s], size: [0.4 * s, 0.6 * s], rotation: rot,
      shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [pop.lean * 0.05, 0.16, 0], gravity: -0.05,
      colorOverLifetime: g([0, L.DUST, 0], [0.06, L.DUST, 0.8 * L.dust], [0.3, L.DUST, 0.5 * L.dust], [0.65, L.DUST, 0.2 * L.dust], [1, L.DUST, 0]),
      sizeOverLifetime: [[0, 0.35], [0.15, 0.8], [0.5, 1.15], [1, 1.5]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
    });
    // Dust billows: the generated smoke puff over the body, lit pale on top, played once and thinning.
    groups.puff!.push({
      ...base, id: `${id}_puff`, ...at(1), maxParticles: 1, speed: 0,
      lifetime: [1.1 + 0.3 * s, 1.4 + 0.3 * s], size: [0.3 * s, 0.42 * s], rotation: [0, 360],
      shape: { type: 'point' }, space: 'world', velocity: [pop.lean * 0.06, 0.2, 0], gravity: -0.05,
      colorOverLifetime: g([0, '#ffffff', 0.2 * L.billow], [0.25, '#ffffff', 0.12 * L.billow], [0.6, '#ffffff', 0.04 * L.billow], [1, '#ffffff', 0]),
      sizeOverLifetime: [[0, 0.4], [0.25, 0.9], [1, 1.45]],
      textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
      render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
    });
    // Shell: a darker torn halo under the bloom, so each pop keeps its shape on a light ground.
    groups.shell!.push({
      ...base, id: `${id}_shell`, ...at(2), maxParticles: 2, speed: [0.1, 0.3],
      lifetime: [0.07, 0.1], size: [0.28 * s, 0.36 * s], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world',
      colorOverLifetime: g([0, L.SHELL, 0.85], [0.5, L.SHELL, 0.5], [1, P[1], 0]),
      sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flare' },
    });
    // Chips: a few rock flakes knocked loose, thrown up and out and falling away under gravity (physical only).
    groups.chips!.push({
      ...base, id: `${id}_chips`, ...at(Math.round(3 + 2 * s)), maxParticles: 6, speed: [0.9, 1.8],
      lifetime: [0.5, 0.7], size: [0.04 * s + 0.02, 0.06 * s + 0.02], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [pop.lean * 0.8, 1.9, 0.2], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.1 },
      colorOverLifetime: g([0, P[3], on(L.chips, 1)], [0.1, '#9a8672', on(L.chips, 1)], [0.85, '#6a5c50', on(L.chips, 1)], [1, '#6a5c50', 0]),
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
    });
    // Arc rims: darker indigo channels under the arcs, so the forks read on a light ground (lightning only).
    groups.rim!.push({
      ...base, id: `${id}_arc_rim`, ...at(2), maxParticles: 3, speed: [2.4, 3.8],
      lifetime: [0.05, 0.08], size: [0.3 * s, 0.38 * s],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world',
      colorOverLifetime: g([0, L.SHELL, on(L.arcs, 0.85)], [0.5, L.SHELL, on(L.arcs, 0.6)], [1, P[0], 0]),
      textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
      render: { mode: 'stretched', stretch: 0.09, texture: BOLT_RIM, blend: 'alpha', intensity: 1, order: 1 },
    });
    // Bloom: the ragged hot burst of the pop itself, a few torn blobs, gone in two or three frames.
    groups.bloom!.push({
      ...base, id: `${id}_bloom`, ...at(3), maxParticles: 3, speed: [0.2, 0.6],
      lifetime: [0.05, 0.09], size: [0.15 * s, 0.22 * s], rotation: [0, 360],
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
      lifetime: [0.05, 0.08], size: [0.18 * s, 0.22 * s],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world',
      colorOverLifetime: g([0, P[4], on(L.arcs, 1)], [0.3, P[3], on(L.arcs, 0.6)], [0.6, P[4], on(L.arcs, 0.85)], [1, P[2], 0]),
      textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
      render: { mode: 'stretched', stretch: 0.09, texture: BOLT, blend: 'additive', intensity: 2, order: 2 },
    });
    // Core: the white-hot pin of contact, the brightest value of each pop, one or two frames.
    groups.core!.push({
      ...base, id: `${id}_core`, ...at(1), maxParticles: 1, speed: 0,
      lifetime: 0.06, size: 0.12 * s, shape: { type: 'point' }, space: 'world',
      colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.6], [1, P[3], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
    });

    if (!direct) {
      const kids = Object.values(groups).map((list) => list[list.length - 1]!.id);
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
const KICKS: [number, number][] = [[0, 2.2], [0.12, 0.6], [0.23, 1.8], [0.32, 0.5], [0.43, 1.9], [0.53, 0.5], [0.67, 1.6], [0.77, 0.5], [0.93, 2], [1, 0.6]];

export default defineEffect({
  id: 'impact/multi_hit',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.32 },
    { name: 'hold', start: 0.32, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, lightning: { gradients: grads(LIGHTNING) } },
  emitters: build(PHYSICAL),
  materials: {
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    // warped uvs break the round sprite into a ragged wisp that keeps its dust tint
    dust_breakup: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 1.2, scroll: [0.03, 0.05] },
      { node: 'noise', scale: 0.9, scroll: [0.04, 0.03], octaves: 3, seed: 7 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.3, edgeColor: '#2a2422' },
      { node: 'soft', distance: 0.2 },
    ] },
    // Flare: the bloom warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.4 }] },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#ece6dc', intensity: KICKS, range: 2.6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.008, frequency: 30, seconds: 0.26 }], hitstop: { seconds: 0.02 } },
});
