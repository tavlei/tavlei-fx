// explosion/demolition, toon: a row of charges blows one after another (game_changer intensity), then a heavy dust
// cloud rolls out low along the ground and settles. Anticipation: small hot fuse sparks run out from the centre to the
// five charge spots. Impact: each spark's death pops its charge, left to right, a few frames apart: a six-ray flash
// over a darker backing star, a lobed fireball in flat bands (dark outer lobes, saturated middle, a cream core that dies
// first) and dark chunks thrown up that fall and skip. Hold, linger and dissipation: every charge throws out lobed dust
// puffs (a dark outline shell behind a lighter body) in its own column: each charge rises to its own height (1x to 2x)
// a frame or two apart, puff sizes and spacing vary, and the puffs drift up and shrink away one by one; the dust
// outlives the rest. Chunky rubble pieces arc out and fall. Earth swaps the fire ramp for the earth one: rock-coloured bursts and sandy dust.
// Light-background read: alpha-blended flat bands; dust has a dark outline shell; the only additive layer is a low glow.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; dust (light, dark, outline) per element. */
const RAMPS: Record<string, { p: Palette; dust: readonly [string, string, string]; chunk: string }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], dust: ['#a08e84', '#76665e', '#2e2220'], chunk: '#3a0a08' },
  earth: { p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'], dust: ['#c6a470', '#987448', '#2a1c10'], chunk: '#4a3218' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Mixes two colours, `k` of the way from `a` to `b` (sRGB). */
function mix(a: string, b: string, k: number): string {
  const c = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}

const look = ({ p, dust, chunk }: (typeof RAMPS)[string]): Record<string, Gradient> => ({
  fuse: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  dust_back: bandsAt([[0, dust[2], 1]]),
  dust: bandsAt([[0, p[2], 1], [0.08, dust[0], 1], [0.5, dust[1], 1]]),
  glow: [{ t: 0, color: p[3], a: 0.25 }, { t: 1, color: p[2], a: 0 }],
  chunks: bandsAt([[0, dust[1], 1], [0.5, mix(dust[1], chunk, 0.4), 1]]),
  fireball: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
  fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const baseId = (id: string) => id.replace(/(_\d+)+$/, '');

/** Charges: x positions along the row, popped left to right `GAP` s apart; the first pops at `T`. */
const CHARGES = [-1.2, -0.6, 0, 0.6, 1.2];
const CHARGE_Y = 0.3;
const T = 0.1;
const GAP = 0.07;

/** Fixed hash in [0, 1) for (charge, puff, salt): art jitter that differs per charge yet is the same every run. */
const h = (c: number, i: number, k: number) => {
  const v = Math.sin(c * 12.9898 + i * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
/** Dust: every charge throws its own lobed column (fast up, easing to a slow drift); height factor per charge (1x to 2x) and a staggered rise. */
const COLUMN = [0.9, 1.8, 1.15, 2.1, 1.35];
const RISE = [0.04, 0.16, 0.02, 0.22, 0.1];
const PUFFS = 4;
/** One dust puff of charge `c`: the outline shell and the body share every number, so they stay concentric. */
const dustPuff = (back: boolean, c: number, i: number): Emitter => {
  const col = COLUMN[c]!;
  const v: Vec3 = [
    (h(c, i, 1) - 0.5) * 0.5,
    (0.25 + 1.15 * i / (PUFFS - 1)) * col + h(c, i, 2) * 0.15,
    (h(c, i, 3) - 0.5) * 0.6,
  ];
  const size = 0.62 * (0.6 + 0.8 * h(c, i, 4)) * (1.25 - 0.22 * col + 0.06 * i);
  const life = 1.25 + 0.5 * h(c, i, 5);
  return {
    id: `${back ? 'dust_back' : 'dust'}_${c}_${i}`, sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: life, size: size * (back ? 1.16 : 1), rotation: Math.round(h(c, i, 6) * 360),
    bursts: [{ time: RISE[c]! + 0.025 * i, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: v, gravity: (0.85 * v[1]) / life, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.05], [0.6, 1.15], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: back ? -2 : -1 },
  };
};
const PUFF_IDS = Array.from({ length: PUFFS }, (_, i) => i);

const chargeSubs = (c: number) => [
  ...PUFF_IDS.map((i) => `dust_back_${c}_${i}`),
  ...PUFF_IDS.map((i) => `dust_${c}_${i}`),
  'glow', 'chunks', 'fireball', 'fire_core', 'flash_back', 'flash',
].map((emitter) => ({ trigger: 'death' as const, emitter }));

const emitters: Emitter[] = [
  // Fuse sparks: one per charge, running out from the centre along the row; each death pops its charge.
  ...CHARGES.map((x, i): Emitter => {
    const life = T + GAP * i;
    return {
      id: `fuse_${i}`, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
      lifetime: life, size: 0.22, bursts: [{ time: 0, count: 1 }], rotation: 20 * i,
      shape: { type: 'point' }, space: 'world', velocity: carry([x, CHARGE_Y, 0], life), colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
      subEmitters: chargeSubs(i),
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    };
  }),
  // Dust: a lobed column per charge, each its own height and timing; outline shell behind, body on top.
  ...CHARGES.flatMap((_, c) => PUFF_IDS.map((i) => dustPuff(true, c, i))),
  ...CHARGES.flatMap((_, c) => PUFF_IDS.map((i) => dustPuff(false, c, i))),
  {
    // Low glow over each charge: additive, smaller than its fireball.
    id: 'glow', sub: true, anchor: 'target', ...once, maxParticles: 5,
    lifetime: 0.3, size: 1.3, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Chunks: dark pieces thrown up out of each charge, tumbling down and skipping.
    id: 'chunks', sub: true, anchor: 'target', ...once, maxParticles: 20,
    lifetime: [0.9, 1.1], speed: [1.2, 1.9], size: [0.26, 0.34], bursts: [{ time: 0, count: 2 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 3.0, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Fireball per charge, outer bands: lobed puffs popping past full size and rising, cooling to dark red, shrinking.
    id: 'fireball', sub: true, anchor: 'target', ...once, maxParticles: 25,
    lifetime: [0.5, 0.6], speed: [0.35, 0.6], size: [0.72, 0.88], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.45, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: cream lobes, the brightest value, the first fire band to die; drawn over every fireball.
    id: 'fire_core', sub: true, anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.28, 0.34], speed: [0.1, 0.2], size: [0.56, 0.64], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Flash: a six-ray star over a darker backing star, white for one or two frames only.
    id: 'flash_back', sub: true, anchor: 'target', ...once, maxParticles: 5,
    lifetime: 0.13, size: 1.05, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'flash', sub: true, anchor: 'target', ...once, maxParticles: 5,
    lifetime: 0.13, size: 0.84, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'explosion/demolition',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.45 },
    { name: 'hold', start: 0.45, end: 0.8 },
    { name: 'linger', start: 0.8, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.35 }] },
});
