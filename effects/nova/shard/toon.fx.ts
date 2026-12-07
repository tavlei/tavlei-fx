// nova/shard, toon: sharp shards burst out of the caster on the ground and skid to a stop in a ring. Anticipation: a
// charge core pulls in over a cold frost/dust ring telegraph. Impact: a one-frame six-ray flash, a fat ring pops out to
// the reach (the damage edge) over a dark backing ring and settles, and two fans of flat shards (long and short, each
// with a dark outline band) shoot out with it, stay on the ground and skid to a stop at the ring edge (ground friction
// on every step), then shrink out in steps. Element debris: ice throws snowflakes that drift up, earth throws pebbles
// that hop. Lobed mist/dust puffs slide out to the edge and outlive the shards; a mid-value spiky decal under it all
// fades last. Elevated rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; dust: readonly [string, string] };
/** taxonomy/element.yaml ramps, dark to light; dust pair (light, dark) lower in saturation than the shards. */
const LOOKS = {
  ice: { p: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'], dust: ['#b4cfdc', '#86a6b8'] },
  earth: { p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'], dust: ['#a8916e', '#7f6c4e'] },
} satisfies Record<string, Look>;
type El = keyof typeof LOOKS;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A layer that only one element shows: its own bands there, fully transparent elsewhere. */
const only = (el: El, want: El, g: Gradient): Gradient => (el === want ? g : g.map((k) => ({ ...k, a: 0 })));

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

/** Reach (m): ring_hard's outer edge sits at 0.9 of the half size. */
const R = 1.5;
const ringSize = (r: number) => (2 * r) / 0.9;
const FLAKE = 'textures/toon/frost_flake.png';

/** Shard fans: `n` flat shards evenly round the circle (offset by `turn` of a step), each its own emitter with a fixed
 * direction so the outline band and the fill band move as one. Ground friction (collision `dampen` on every step,
 * gravity holding them down) skids them to a stop; `v` sets where (about v * 0.27 m out). */
type Fan = { key: string; n: number; turn: number; v: [number, number]; len: [number, number]; life: number; delay: number };
const FANS: Fan[] = [
  { key: 'long', n: 9, turn: 0, v: [5.2, 6.2], len: [0.95, 1.2], life: 0.95, delay: 0 },
  { key: 'short', n: 9, turn: 0.5, v: [3.6, 4.6], len: [0.55, 0.72], life: 0.85, delay: 0.03 },
];
/** Deterministic spread 0..1 per shard (no random range: both bands must take the same values). */
const jit = (k: number, s: number) => ((Math.sin(k * 12.9898 + s * 78.233) * 43758.5453) % 1 + 1) % 1;

const shardBands = (el: El) => {
  const { p } = LOOKS[el];
  return {
    outline: bandsAt([[0, p[0], 1], [0.82, p[0], 0.8]]),
    fill: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.45, p[2], 1], [0.82, p[1], 0.9]]),
  };
};
/** Stepped shrink: pop out long, settle, hold, shrink out in two steps. */
const SHARD_SIZE: [number, number][] = [[0, 0.3], [0.08, 1.25], [0.2, 1], [0.7, 1], [0.71, 0.75], [0.86, 0.75], [0.87, 0.45], [1, 0.3]];

const shards = (el: El): Emitter[] => {
  const g = shardBands(el);
  return FANS.flatMap((f) =>
    Array.from({ length: f.n }, (_, k): Emitter[] => {
      const deg = ((k + f.turn) * 360) / f.n + (jit(k, f.n) - 0.5) * 14;
      const a = (deg * Math.PI) / 180;
      const v = f.v[0] + (f.v[1] - f.v[0]) * jit(k, 3);
      const len = f.len[0] + (f.len[1] - f.len[0]) * jit(k, 7);
      const common = {
        phase: 'impact' as const, lifetime: f.life, maxParticles: 2, bursts: [{ time: f.delay, count: 1 }],
        velocity: [Math.cos(a) * v, -0.4, Math.sin(a) * v] as [number, number, number], gravity: 60,
        space: 'world' as const, rotation: 180 - deg, sizeOverLifetime: SHARD_SIZE,
        collision: { plane: 'ground' as const, bounce: 0, dampen: 0.065, lifetimeLoss: 0 },
      };
      return [
        em({ ...common, id: `shard_${f.key}_${k}_o`, size: len * 1.15, colorOverLifetime: g.outline,
          render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1 } }),
        em({ ...common, id: `shard_${f.key}_${k}`, size: len, colorOverLifetime: g.fill,
          render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 } }),
      ];
    }).flat(),
  );
};

const build = (el: El): Emitter[] => {
  const { p, dust } = LOOKS[el];
  const pop: [number, number][] = [[0, 0.1], [0.22, 1.12], [0.4, 0.95], [1, 1]];
  return [
    // Decal under everything: a spiky frost/crack star that lands with the ring and fades last, in steps.
    em({
      id: 'decal', phase: 'impact', lifetime: 0.95, size: ringSize(R) * 0.7, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[1], 0.7], [0.5, p[1], 0.45], [0.78, p[1], 0.22]]),
      sizeOverLifetime: [[0, 0.1], [0.14, 1], [1, 1.04]],
      render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Anticipation: a thin telegraph ring on the ground closes in while the charge core pulls in.
    em({
      id: 'tele', phase: 'anticipation', lifetime: 0.2, size: ringSize(R) * 0.8,
      colorOverLifetime: bandsAt([[0, p[1], 0.6], [0.5, p[2], 0.85]]),
      sizeOverLifetime: [[0, 1], [1, 0.25]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'charge', phase: 'anticipation', lifetime: 0.2, size: 1.0, rotation: [0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.4, p[2], 1], [0.75, p[3], 1]]),
      sizeOverLifetime: [[0, 1], [0.8, 0.35], [1, 0.45]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
    }),
    // The ring (damage edge): dark backing ring under a bright ring, popping past the reach and settling.
    em({
      id: 'ring_back', phase: 'impact', lifetime: 0.5, size: ringSize(R) * 1.05,
      colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.25]]),
      sizeOverLifetime: pop,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'ring', phase: 'impact', lifetime: 0.5, size: ringSize(R),
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.32, p[2], 1], [0.72, p[2], 0.45]]),
      sizeOverLifetime: pop,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    // Ground puffs: frost mist / dust slides out flat to the ring edge and outlives the shards.
    em({
      id: 'dust', phase: 'impact', lifetime: [0.6, 0.75], size: [0.42, 0.56], speed: [5.2, 6.2], maxParticles: 16, rotation: [0, 360],
      bursts: [{ time: 0.05, count: 12 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 200,
      collision: { plane: 'ground', bounce: 0, dampen: 0.06, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, dust[0], 1], [0.5, dust[1], 1], [0.82, dust[1], 0.55]]),
      sizeOverLifetime: [[0, 0], [0.18, 0], [0.3, 1], [0.7, 1.15], [0.85, 0.8], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    ...shards(el),
    // Ice: snowflakes thrown up that drift down slowly, turning.
    em({
      id: 'flakes', phase: 'impact', lifetime: [0.7, 0.9], size: [0.16, 0.24], speed: [1.0, 1.8], maxParticles: 14, rotation: [0, 360],
      bursts: [{ time: 0.02, count: 12 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 2.2, 0], gravity: 4,
      collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0.6 },
      colorOverLifetime: only(el, 'ice', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8]])),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.25, 1], [0.8, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: { file: FLAKE }, blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Earth: pebbles hop out and bounce on the ground.
    em({
      id: 'pebbles', phase: 'impact', lifetime: [0.6, 0.8], size: [0.1, 0.16], speed: [2.6, 3.8], maxParticles: 14, rotation: [0, 360],
      bursts: [{ time: 0.02, count: 12 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 3.4, 0], gravity: 14,
      collision: { plane: 'ground', bounce: 0.35, dampen: 0.3, lifetimeLoss: 0 },
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 1]])),
      sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'core', phase: 'impact', lifetime: 0.24, size: 0.7,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]),
      sizeOverLifetime: [[0, 1], [0.4, 0.8], [1, 0.3]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Flash: one frame, the brightest and biggest shape. A darker rim disc, a light disc, a six-ray star on top.
    em({
      id: 'flash_rim', phase: 'impact', lifetime: 0.1, size: 1.75,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.7, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'flash', phase: 'impact', lifetime: 0.1, size: 3.0, rotation: [0, 30],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 0.9]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'flash_disc', phase: 'impact', lifetime: 0.1, size: 1.35,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'nova/shard',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.25,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.25 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: Object.fromEntries((Object.keys(LOOKS) as El[]).map((k) => [k, { gradients: grads(k) }])),
  emitters: build('ice'),
  rigView: 'elevated',
  lights: [{ id: 'shard_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2.0], [1, 0.3]], range: 4 }],
});
