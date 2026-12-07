// explosion/airburst, toon: a shell bursts in mid-air, about 1.7 m above the target (damage intensity). Anticipation: a
// dark shell darts up on a short tapered streak and stops. Impact (at the shell's death, all layers fire from there): a
// star flash with a dark backing star, a round fireball in three flat bands (dark-red outer lobes, orange middle, a
// cream core that dies first) that pops past full size and stays round in the air, a fat camera-facing shock ring and a
// horizontal ring of lobed smoke puffs thrown flat outward. Hold and linger: fragments (tapered hot streaks and dark
// tumbling chunks) rain down to the ground and skip; a few lobed smoke puffs hang at the burst point and outlive
// everything. The shock reaches the ground as a low, faint dust skirt far below the burst. Physical swaps the fire ramp
// for the physical one (a flak burst: dust and metal) and the smoke for brown dust.
// Light-background read: alpha-blended flat bands, outer bands the darkest; the only additive layer is a low glow.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element. */
const RAMPS: Record<string, { p: Palette; smoke: readonly [string, string] }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#86747c', '#64545c'] },
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#9a8470', '#6e5c4c'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, smoke }: { p: Palette; smoke: readonly [string, string] }): Record<string, Gradient> => ({
  shell: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  ground_dust: bandsAt([[0, smoke[0], 0.55], [0.55, smoke[1], 0.4], [0.85, smoke[1], 0.2]]),
  glow: [{ t: 0, color: p[3], a: 0.3 }, { t: 1, color: p[2], a: 0 }],
  smoke: bandsAt([[0, smoke[0], 1], [0.55, smoke[1], 1], [0.9, smoke[1], 0.6]]),
  smoke_ring: bandsAt([[0, p[2], 1], [0.15, smoke[0], 1], [0.6, smoke[1], 1], [0.9, smoke[1], 0.6]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.3, p[0], 0.6], [0.6, p[0], 0.3]]),
  ring: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 0.75]]),
  fireball: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
  fire_mid: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
  fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
  fragments: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1], [0.85, p[1], 1]]),
  chunks: bandsAt([[0, p[1], 1], [0.85, p[1], 0.7]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;

/** Burst height and the shell's flight: it darts up and fires the burst where it dies. */
const H = 1.5;
const FLIGHT = 0.14;
const SHELL_V = carry([0, H, 0], FLIGHT);
const T = FLIGHT; // impact time
/** Flat fan: `n` copies of an emitter, each thrown along its own horizontal direction (FXIR shapes spread in the
 * camera plane; a ring flat in the world needs a velocity per direction). Copies keep the base id's gradient. */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });
const baseId = (id: string) => id.replace(/_\d+$/, '');
const RING_N = 10;
const DUST_N = 8;
const BURST = ['smoke', ...Array.from({ length: RING_N }, (_, i) => `smoke_ring_${i}`), 'ring_outline', 'ring', 'glow', 'fireball', 'fire_mid', 'fire_core', 'flash_back', 'flash', 'fragments', 'chunks']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter, so the order below is: ground dust and smoke behind, the fireball from the outer band in, flash and
// fragments on top.
const emitters: Emitter[] = [
  // Ground dust skirt: the shock reaching the ground far below, low flat puffs rolling out; faint.
  ...fan({
    id: 'ground_dust', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [0.6, 0.8], speed: [0, 0.2], size: [0.3, 0.42], bursts: [{ time: 0.12, count: 1 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, DUST_N, 1.3, 0.5),
  {
    // Shell: a dark slug on a short tapered streak, darting straight up; its death fires the burst.
    id: 'shell', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: FLIGHT, size: 0.18, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: SHELL_V, colorOverLifetime: [],
    subEmitters: BURST,
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke: lobed puffs hidden in the fireball at first, then swelling out of it and hanging; the last layer to go.
    id: 'smoke', sub: true, anchor: 'target', ...once, maxParticles: 8,
    lifetime: [1.15, 1.3], speed: [0.25, 0.45], size: [0.7, 0.9], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.12, 0], [0.3, 0.85], [0.7, 1.05], [1, 0.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Horizontal smoke ring: puffs thrown flat outward from the burst (a wide, thin band of smoke), hot at birth.
  ...fan({
    id: 'smoke_ring', sub: true, anchor: 'target', ...once, maxParticles: 2,
    lifetime: [0.8, 0.95], speed: [0, 0.15], size: [0.45, 0.56], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.05, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, RING_N, 1.7),
  {
    // Shock ring, outline band behind: fat, snaps out, fades over a few frames before the fireball.
    id: 'ring_outline', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.26, size: 2.6, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.25, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.26, size: 2.46, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.25, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow over the burst: additive, smaller than the fireball.
    id: 'glow', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 2.0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Fireball, outer band: lobed puffs thrown out evenly (a round ball in the air, not a rising column), popping past
    // full size, cooling to dark red and shrinking.
    id: 'fireball', sub: true, anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.5, 0.62], speed: [0.4, 0.7], size: [0.85, 1.05], bursts: [{ time: 0, count: 9 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.55, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.45, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'fire_mid', sub: true, anchor: 'target', ...once, maxParticles: 8,
    lifetime: [0.34, 0.42], speed: [0.6, 0.9], size: [0.72, 0.85], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.45, 0.95], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: cream lobes, the brightest value, the first fire band to die.
    id: 'fire_core', sub: true, anchor: 'target', ...once, maxParticles: 5,
    lifetime: [0.2, 0.26], speed: [0.2, 0.4], size: [0.6, 0.7], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a six-ray star over a darker backing star, pure white for one or two frames only.
    id: 'flash_back', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.13, size: 2.0, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.13, size: 1.7, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Fragments: tapered hot streaks flung out and raining down, stretched along their fall, skipping off the ground.
    id: 'fragments', sub: true, anchor: 'target', ...once, maxParticles: 18,
    lifetime: [0.85, 1.05], speed: [2.0, 3.0], size: [0.1, 0.13], bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.6, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Chunks: dark casing pieces tumbling down and bouncing.
    id: 'chunks', sub: true, anchor: 'target', ...once, maxParticles: 10,
    lifetime: [0.95, 1.15], speed: [1.6, 2.4], size: [0.12, 0.17], bursts: [{ time: 0, count: 8 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.8, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
];

export default defineEffect({
  id: 'explosion/airburst',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.5 },
    { name: 'linger', start: 0.5, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 22, seconds: 0.16 }] },
});
