// status/petrify, toon, earth: a unit turning to stone. Loop: a crust of flat grey stone tiles (hexagonal facets: dark
// brown outline, warm ochre rim, grey stone face) covers the body from the feet up. The tiles are laid level by level
// from the feet to the chest on a beat, and each level is relaid one beat later than the one under it, so a wave of
// fresh tiles popping in creeps up the body over and over (on the first pass the crust grows from the feet; after the
// loop the tiles go level by level from the feet up as the crust crumbles). Dark crack
// strokes snap open on the stone, small pale glints flick on it, grit trickles down and a little dust settles at the
// feet. Proc (petrify starts): a stone ring snaps round the feet with a puff of dust and a few chips. Outro: the crust
// crumbles: tiles drop and bounce on the ground, dust puffs roll out. Grey stone with earth-tinted dust; basic tier,
// low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of earth, dark to light (dust and the proc flash). */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
/** Stone: warm slate grey with hard bands (outline, shadow, body, top facet, glint). */
const STONE = ['#4a4540', '#77716a', '#a7a198', '#d2cdc3', '#faf8f2'] as const;
/** Low-saturation earth dust. */
/** Warm bands of the crust tiles: dark brown outline, ochre rim (the warm middle band), its light first band on the pop. */
const ROCK = ['#4b3b2c', '#a88a62', '#d9ccb2'] as const;
const DUST = ['#e3d6b6', '#c9b48e', '#a89574'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = (c: string): Gradient => [{ t: 0, color: c, a: 0 }, { t: 1, color: c, a: 0 }];

const LOOP_END = 1.8;
const END = 2.6;
/** Body centre is the source; the feet are 1 m below it. */
const FEET = -0.95;
/** Levels of tiles from the feet up; the relay wave climbs one level per STEP and repeats every WAVE (divides the loop). */
const LEVELS = 4;
const LEVEL_DY = 0.38;
const STEP = 0.18;
const WAVE = 0.9;
const TILE_LIFE = 1.0;
const CARRY = 0.05;
/** A held full-alpha cell of `disc`: a flat solid fill for the facet meshes. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const HEX = { procedural: 'ring' as const, inner: 0, outer: 0.5, segments: 6 };
/** Tiles pop in past full size, settle, hold, then shrink away (hidden under newer tiles). */
const TILE_POP: [number, number][] = [[0, 0], [0.06, 1.25], [0.12, 0.95], [0.18, 1], [0.86, 1], [1, 0]];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

type TileSet = { name: string; rot: [number, number, number]; size: number };
/** Two tile sets with their own facing, so neighbouring levels do not line up like a honeycomb. */
const SETS: TileSet[] = [
  { name: 'a', rot: [78, 0, 8], size: 0.56 },
  { name: 'b', rot: [98, 30, -10], size: 0.48 },
];

const tileBands = (s: TileSet): Emitter[] => {
  const tile = (band: string, scale: number, g: Gradient, order: number): Emitter => em({
    id: `tile_${s.name}_${band}`, sub: true, lifetime: TILE_LIFE, size: s.size * scale, maxParticles: 60, bursts: [{ time: 0, count: 1 }],
    rotation3d: s.rot, textureSheet: SOLID, sizeOverLifetime: TILE_POP, colorOverLifetime: g,
    render: { mode: 'mesh', mesh: HEX, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
  });
  return [
    tile('ol', 1, bandsAt([[0, ROCK[0], 1]]), 0),
    tile('rim', 0.86, bandsAt([[0, ROCK[2], 1], [0.1, ROCK[1], 1]]), 0),
    tile('body', 0.7, bandsAt([[0, STONE[3], 1], [0.1, STONE[2], 1]]), 0),
  ];
};

const build = (p: Palette): Emitter[] => [
  // ---- Crust carriers: one per level; each lands 3 tiles round its level and fires the tile bands there (and on some
  // levels a crack or a glint).
  ...Array.from({ length: LEVELS }, (_, k): Emitter => {
    const s = SETS[k % 2]!;
    const extra = [k === 2 ? 'crack' : null, k === 1 || k === 3 ? 'glint' : null].filter((e): e is string => !!e);
    const t0 = k * STEP;
    return em({
      id: `level_${k}`, phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, maxParticles: 12,
      bursts: [{ time: +t0.toFixed(3), count: 3 }, { time: +(t0 + WAVE).toFixed(3), count: 3 }],
      shape: { type: 'circle', radius: 0.001 }, speed: [4, 10 - k],
      velocity: carry([0, FEET + 0.08 + k * LEVEL_DY, 0], CARRY), colorOverLifetime: hidden(STONE[0]),
      subEmitters: [...['ol', 'rim', 'body'].map((b) => `tile_${s.name}_${b}`), ...extra].map((e) => ({ trigger: 'death' as const, emitter: e })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    });
  }),
  ...SETS.flatMap(tileBands),
  // Cracks: on one level only, short dark strokes snap open on the stone, a little off the tile centre, two per site at
  // random angles (a jagged V), and hold. Stretched along a slow drift that only sets their direction.
  em({
    id: 'crack', sub: true, lifetime: [0.6, 0.75], size: 0.065, speed: 0.12, maxParticles: 12, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'circle', radius: 0.03 },
    colorOverLifetime: bandsAt([[0, STONE[0], 0], [0.15, STONE[0], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 0], [0.2, 1.3], [0.28, 1], [0.9, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 1.6, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Glints: a pale star flicks on a tile and is gone (the brightest value of the loop).
  em({
    id: 'glint', sub: true, lifetime: 0.25, size: 0.14, maxParticles: 8, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'sphere', radius: 0.08 },
    colorOverLifetime: bandsAt([[0, STONE[4], 0], [0.3, STONE[4], 1], [0.7, STONE[3], 1]]),
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.4, 1.3], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Grit trickles down off the crust.
  em({
    id: 'grit', phase: 'loop', loop: true, lifetime: [0.4, 0.6], size: [0.05, 0.07], rate: 10, maxParticles: 10,
    shape: { type: 'sphere', radius: 0.45 }, gravity: 6, rotation: [0, 360], velocity: [0, -0.4, 0],
    colorOverLifetime: bandsAt([[0, DUST[1], 1], [0.6, DUST[2], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Dust settling at the feet: flat low-alpha puffs rolling out, under the crust.
  em({
    id: 'feet_carrier', phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, maxParticles: 4,
    bursts: [0, 0.45, 0.9, 1.35].map((time) => ({ time, count: 1 })),
    velocity: carry([0, FEET, 0], CARRY), colorOverLifetime: hidden(DUST[1]),
    subEmitters: [{ trigger: 'death', emitter: 'feet_dust' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'feet_dust', sub: true, lifetime: [0.8, 0.9], size: [0.2, 0.26], speed: [0.35, 0.55], maxParticles: 10,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.3 }, rotation: [0, 360], velocity: [0, 0.08, 0],
    colorOverLifetime: bandsAt([[0, DUST[0], 0.85], [0.5, DUST[1], 0.7], [0.8, DUST[1], 0.45]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [0.8, 0.9], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  }),
  // ---- Proc: the stone ring snaps round the feet, dust puffs out, a few chips fly.
  em({
    id: 'proc_carrier', phase: 'proc', lifetime: CARRY, size: 0.01, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    velocity: carry([0, FEET + 0.05, 0], CARRY), colorOverLifetime: hidden(DUST[1]),
    subEmitters: ['proc_dust', 'proc_ring', 'proc_flash_ol', 'proc_flash', 'proc_chips'].map((e) => ({ trigger: 'death' as const, emitter: e })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'proc_dust', sub: true, lifetime: [0.5, 0.6], size: [0.36, 0.44], speed: [1.2, 1.7], maxParticles: 8,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'circle', radius: 0.2 }, rotation: [0, 360], velocity: [0, 0.4, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, DUST[0], 0.95], [0.45, DUST[1], 0.85], [0.75, DUST[1], 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  }),
  em({
    id: 'proc_ring', sub: true, lifetime: 0.6, size: 1.8, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 0.9], [0.4, p[3], 0.6], [0.7, p[2], 0.3]]),
    sizeOverLifetime: [[0, 1.3], [0.2, 0.85], [1, 0.95]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'proc_flash_ol', sub: true, lifetime: 0.14, size: 1.35, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 8,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 0.85]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'proc_flash', sub: true, lifetime: 0.14, size: 1.1, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 8,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.85]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }),
  em({
    id: 'proc_chips', sub: true, lifetime: [0.45, 0.55], size: [0.09, 0.13], speed: [2, 3], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'cone', angle: 35, radius: 0.2 }, gravity: 9, rotation: [0, 360],
    textureSheet: SOLID, rotation3d: [[60, 120], [0, 360], [-30, 30]],
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, ROCK[2], 1], [0.5, ROCK[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'mesh', mesh: HEX, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  }),
  // ---- Outro: the crust crumbles in two waves (one per rendered step). Outlined tiles drop and bounce, dust rolls out.
  ...(['ol', 'body'] as const).map((band): Emitter => em({
    id: `crumble_${band}`, sub: true, lifetime: [0.4, 0.45], size: band === 'ol' ? 0.24 : 0.19, maxParticles: 24,
    bursts: [{ time: 0, count: 1 }], gravity: 10, velocity: [0, 0.6, 0],
    textureSheet: SOLID, rotation3d: [84, 12, 4],
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt(band === 'ol' ? [[0, ROCK[0], 1], [0.7, ROCK[0], 0.7]] : [[0, ROCK[1], 1], [0.7, STONE[1], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'mesh', mesh: HEX, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  })),
  em({
    id: 'crumble_carrier', phase: 'outro', lifetime: CARRY, size: 0.01, maxParticles: 16,
    bursts: [{ time: 0.25, count: 6 }, { time: 0.45, count: 6 }], shape: { type: 'sphere', radius: 0.001 }, speed: [2, 9],
    velocity: carry([0, -0.4, 0], CARRY), colorOverLifetime: hidden(STONE[0]),
    subEmitters: ['crumble_ol', 'crumble_body'].map((e) => ({ trigger: 'death' as const, emitter: e })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'crumble_dust', phase: 'outro', lifetime: [0.45, 0.55], size: [0.34, 0.42], speed: [0.6, 1], maxParticles: 8,
    bursts: [{ time: 0.3, count: 3 }, { time: 0.48, count: 3 }], shape: { type: 'sphere', radius: 0.4 }, rotation: [0, 360], velocity: [0, -0.3, 0],
    colorOverLifetime: bandsAt([[0, DUST[0], 0.9], [0.4, DUST[1], 0.75], [0.75, DUST[1], 0.45]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/petrify',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: grads(EARTH) } },
  materials: {
    // Flat lobed dust puffs; `soft` fades them where they cut into the unit's body or the ground.
    dust: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters: build(EARTH),
});
