// pickup/crate_break, toon, physical: a breakable crate bursts and its loot pops out (basic intensity). Anticipation: the
// crate strains: dust squirts out flat at its base and a small brass strain star swells at its heart. Impact (fired
// from the crate's centre): a lobed cream burst over a darker wood-brown backing puff and a fat shock ring, planks
// (long boards, light and dark wood, each with a dark edge and a light core band) fly up and out at fixed tilts, fall
// with gravity, bounce on the ground and shrink away, fast splinters streak out, and a
// flat skirt of lobed dust rolls out low. Loot: a cream star over a brass backing star pops up out of the burst with a
// scale pop, slows and hangs while little sparkles blink round it, then shrinks away. A few lobed dust puffs hang at the
// crate and outlive everything. Light-background read: alpha flat bands, wood and dust mid values, no near-black.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light. */
const PHYS: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
/** Dust, light to dark: warm and low saturation (the outro sits below the wood and the loot). */
const DUST = ['#cdb99c', '#a8937a', '#86735f'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  strain_back: bandsAt([[0, p[1], 1]]),
  strain: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
  squirt: bandsAt([[0, DUST[0], 1], [0.5, DUST[1], 0.9]]),
  linger: bandsAt([[0, DUST[0], 1], [0.35, DUST[1], 0.95], [0.65, DUST[2], 0.85], [0.85, DUST[2], 0.55]]),
  skirt: bandsAt([[0, DUST[0], 1], [0.45, DUST[1], 0.9], [0.75, DUST[2], 0.65]]),
  burst_back: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
  burst: bandsAt([[0, p[4], 1], [0.35, p[3], 1]]),
  plank_o: bandsAt([[0, p[1], 1]]),
  plank: bandsAt([[0, p[2], 1]]),
  plank_c: bandsAt([[0, p[3], 1]]),
  plankd_o: bandsAt([[0, '#4e3d30', 1]]),
  plankd: bandsAt([[0, '#8a6440', 1]]),
  plankd_c: bandsAt([[0, '#b07a48', 1]]),
  ring_o: bandsAt([[0, p[1], 1], [0.5, p[1], 0.7]]),
  ring: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.8]]),
  splinters: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
  loot_back: bandsAt([[0, p[2], 1], [0.75, p[2], 0.8]]),
  loot: bandsAt([[0, '#ffffff', 1], [0.15, p[4], 1], [0.5, p[3], 1]]),
  twinkle: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
});

const once = { loop: false, rate: 0, speed: 0 } as const;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Crate centre and the moment it bursts (the strain carrier flies there and fires the burst on its death). */
const CENTRE = 0.55;
const T = 0.13;
/** A board: a four-sided prism (a procedural cone with equal radii and 4 segments), one flat colour; tumbling shows
 * it as a long box from every side. */
const prism = (radius: number, height: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height, segments: 4 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
const ground = { plane: 'ground' as const, bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.15 };

/** Planks: each board is three prisms on one fixed path (fixed velocity, rotation, size and lifetime, so all three
 * move as one): a dark outline box, the wood box, and a thin lighter core box on top (two toon bands and a dark
 * edge). Boards are flung up and out across the screen (little depth, so none lands far behind and seems to hang),
 * fall, bounce once on the ground and shrink away. `[vx, vy, vz, rotation3d, dark]`. */
const PLANKS: [number, number, number, [number, number, number], boolean][] = [
  [-1.7, 3.2, 0.3, [20, 0, 70], false],
  [1.9, 2.9, 0.2, [0, 30, -60], true],
  [-0.7, 3.6, -0.1, [60, 0, 15], true],
  [1.0, 3.4, 0.4, [10, 40, 105], false],
];
/** Board lifetimes, staggered so the boards shrink away one after another, not all at once. */
const LIFE = [0.85, 1.05, 1.25, 0.95];
/** `[id suffix, prism radius, prism height, draw order]`: edge, wood, core. */
const PLANK_LAYERS = [['_o', 0.21, 1.08, 1], ['', 0.15, 1, 2], ['_c', 0.07, 0.86, 3]] as const;
const PLANK_IDS = PLANK_LAYERS.flatMap(([suf]) => PLANKS.map(([, , , , dark], i) => `plank${dark ? 'd' : ''}${suf}_${i}`));
const planks: Emitter[] = PLANK_LAYERS.flatMap(([suf, radius, height, order]) => PLANKS.map(([vx, vy, vz, rot, dark], i): Emitter => ({
  id: `plank${dark ? 'd' : ''}${suf}_${i}`, sub: true, anchor: 'source', ...once, maxParticles: 1,
  lifetime: LIFE[i]!, size: 0.62, bursts: [{ time: 0, count: 1 }], rotation3d: rot,
  shape: { type: 'point' }, space: 'world', velocity: [vx, vy, vz], gravity: 14, collision: ground,
  colorOverLifetime: [], textureSheet: FLAT, sizeOverLifetime: [[0, 0.6], [0.06, 1.1], [0.16, 1], [0.5, 1], [0.75, 0.5], [1, 0]],
  render: { ...prism(radius, height), order },
})));

/** Flat fan: `n` copies of an emitter thrown along their own horizontal directions (a flat skirt in the world). */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });
const baseId = (id: string) => id.replace(/_\d+$/, '');
const SKIRT_N = 8;

const BURST = ['linger', ...Array.from({ length: SKIRT_N }, (_, i) => `skirt_${i}`), 'ring_o', 'ring', 'burst_back', 'burst', ...PLANK_IDS,
  'splinters', 'loot_back', 'loot', 'twinkle'].map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: batches draw in the order of their first emitter: dust behind, the burst, wood, then the loot on top.
const emitters: Emitter[] = [
  // Anticipation: dust squirts out flat at the crate's base as it strains.
  ...fan({
    id: 'squirt', phase: 'anticipation', anchor: 'source', ...once, maxParticles: 1,
    lifetime: 0.26, size: 0.42, bursts: [{ time: 0, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.4, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, 4, 1.6, 0.5),
  ...fan({
    id: 'skirt', sub: true, anchor: 'source', ...once, maxParticles: 2,
    lifetime: [0.7, 0.85], size: [0.5, 0.62], bursts: [{ time: 0, count: 1 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, -0.75, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.7, 1], [1, 0.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, SKIRT_N, 1.9, 0.25),
  {
    // Linger: lobed dust puffs swell out of the burst and hang at the crate: the last layer to go.
    id: 'linger', sub: true, anchor: 'source', ...once, maxParticles: 6,
    lifetime: [1.0, 1.2], speed: [0.25, 0.5], size: [0.75, 0.95], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.1, 0], [0.3, 0.9], [0.7, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Anticipation: the strain star swells at the crate's heart (a dark wood star behind a brass one) and fires the
    // burst where it dies.
    id: 'strain_back', phase: 'anticipation', anchor: 'source', ...once, maxParticles: 1,
    lifetime: T, size: 1.2, bursts: [{ time: 0, count: 1 }], rotation: 10,
    shape: { type: 'point' }, space: 'world', velocity: carry([0, CENTRE, 0], T), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.7, 0.8], [1, 1.1]], subEmitters: BURST,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'strain', phase: 'anticipation', anchor: 'source', ...once, maxParticles: 1,
    lifetime: T, size: 0.92, bursts: [{ time: 0, count: 1 }], rotation: 10,
    shape: { type: 'point' }, space: 'world', velocity: carry([0, CENTRE, 0], T), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.7, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Shock ring: a fat ring snaps out of the burst on frames 2-3 (dark band behind a pale one) and fades.
    id: 'ring_o', sub: true, anchor: 'source', ...once, maxParticles: 1,
    lifetime: 0.22, size: 2.5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', sub: true, anchor: 'source', ...once, maxParticles: 1,
    lifetime: 0.22, size: 2.36, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Burst: a lobed cream pop over a wood-brown backing puff, past full size in two frames, gone in four.
    id: 'burst_back', sub: true, anchor: 'source', ...once, maxParticles: 1,
    lifetime: 0.16, size: 2.05, bursts: [{ time: 0, count: 1 }], rotation: 25,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.45], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'burst', sub: true, anchor: 'source', ...once, maxParticles: 1,
    lifetime: 0.13, size: 1.65, bursts: [{ time: 0, count: 1 }], rotation: 25,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.45], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  ...planks,
  {
    // Splinters: short hot streaks shot straight out, the fastest and first wood layer to die.
    id: 'splinters', sub: true, anchor: 'source', ...once, maxParticles: 12,
    lifetime: [0.2, 0.26], speed: [3.2, 4.2], size: [0.08, 0.1], bursts: [{ time: 0, count: 11 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.8, 0], gravity: 4,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Loot: a brass backing star and a cream star pop up out of the burst, slow, hang and shrink away.
    id: 'loot_back', sub: true, anchor: 'source', ...once, maxParticles: 1,
    lifetime: 0.95, size: 0.85, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 2.3, 0], gravity: 3.4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.1, 0.2], [0.22, 1.25], [0.32, 1], [0.8, 0.95], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'loot', sub: true, anchor: 'source', ...once, maxParticles: 1,
    lifetime: 0.95, size: 0.62, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 2.3, 0], gravity: 3.4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.1, 0.2], [0.22, 1.25], [0.32, 1], [0.8, 0.95], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Twinkles: little sparkles blink round the rising loot, slower and lower value than it.
    id: 'twinkle', sub: true, anchor: 'source', ...once, maxParticles: 6,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.13, 0.17], bursts: [{ time: 0.18, count: 3 }, { time: 0.36, count: 2 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 1.0, 0], rotation: [0, 360], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.3, 1.2], [0.5, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
];

const BASE = look(PHYS);

export default defineEffect({
  id: 'pickup/crate_break',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, BASE[baseId(e.id)]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
});
