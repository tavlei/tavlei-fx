// explosion/demolition, toon: a row of charges blows one after another (game_changer intensity), then a heavy dust
// cloud rolls out low along the ground and settles. Anticipation: small hot fuse sparks run out from the centre to the
// five charge spots. Impact: each spark's death pops its charge, left to right, a few frames apart: a six-ray flash
// over a darker backing star, a lobed fireball in flat bands (dark outer lobes, saturated middle, a cream core that dies
// first) and dark chunks thrown up that fall and skip. Hold, linger and dissipation: every charge throws out lobed dust
// puffs (a dark outline shell behind a lighter body) that roll out low, rise a little, sink and shrink away; the dust
// bank outlives the rest. Earth swaps the fire ramp for the earth one: rock-coloured bursts and sandy dust.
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

const look = ({ p, dust, chunk }: (typeof RAMPS)[string]): Record<string, Gradient> => ({
  fuse: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
  dust_back: bandsAt([[0, dust[2], 1]]),
  dust: bandsAt([[0, p[2], 1], [0.08, dust[0], 1], [0.5, dust[1], 1]]),
  glow: [{ t: 0, color: p[3], a: 0.25 }, { t: 1, color: p[2], a: 0 }],
  chunks: bandsAt([[0, chunk, 1]]),
  fireball: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
  fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const baseId = (id: string) => id.replace(/_\d+$/, '');

/** Charges: x positions along the row, popped left to right `GAP` s apart; the first pops at `T`. */
const CHARGES = [-1.2, -0.6, 0, 0.6, 1.2];
const CHARGE_Y = 0.3;
const T = 0.1;
const GAP = 0.07;

/** Dust puffs per charge: fixed directions (no randomness, so the outline shell and the body stay concentric). */
const DUST_V: Vec3[] = [
  [-0.42, 0.2, 0.1],
  [0.42, 0.24, -0.1],
  [0.1, 0.28, 0.5],
  [-0.08, 0.5, -0.3],
];
const DUST_SIZE = [0.7, 0.66, 0.6, 0.78];
const DUST_LIFE = 1.6;
const dustPuff = (back: boolean, i: number): Emitter => ({
  id: `${back ? 'dust_back' : 'dust'}_${i}`, sub: true, anchor: 'target', ...once, maxParticles: 12,
  lifetime: DUST_LIFE, size: DUST_SIZE[i]! * (back ? 1.16 : 1), rotation: i * 47,
  bursts: [{ time: 0.06, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: DUST_V[i]!, gravity: 0.34, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.3], [0.15, 1.05], [0.6, 1.15], [1, 0]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: back ? -2 : -1 },
});

const CHARGE_SUBS = [
  ...DUST_V.map((_, i) => `dust_back_${i}`),
  ...DUST_V.map((_, i) => `dust_${i}`),
  'glow', 'chunks', 'fireball', 'fire_core', 'flash_back', 'flash',
].map((emitter) => ({ trigger: 'death' as const, emitter }));

const emitters: Emitter[] = [
  // Fuse sparks: one per charge, running out from the centre along the row; each death pops its charge.
  ...CHARGES.map((x, i): Emitter => {
    const life = T + GAP * i;
    return {
      id: `fuse_${i}`, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
      lifetime: life, size: 0.16, bursts: [{ time: 0, count: 1 }], rotation: 20 * i,
      shape: { type: 'point' }, space: 'world', velocity: carry([x, CHARGE_Y, 0], life), colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
      subEmitters: CHARGE_SUBS,
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    };
  }),
  // Heavy dust bank: lobed puffs rolling out low from every charge; outline shell behind, body on top.
  ...DUST_V.map((_, i) => dustPuff(true, i)),
  ...DUST_V.map((_, i) => dustPuff(false, i)),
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
    lifetime: [0.9, 1.1], speed: [0.9, 1.5], size: [0.14, 0.2], bursts: [{ time: 0, count: 4 }],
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
