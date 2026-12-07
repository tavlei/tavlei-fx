// line_wave/frost_path, toon (ice, damage): a strip of frost and ice crystals spreads along the ground from the caster.
// Anticipation: a hard ice ring pops at the caster's feet and snowflakes hop. Travel: a white-cold head (the hit edge)
// runs forward over a dark backing; every spot it passes freezes: a dark frost patch lands with a pale frost disc over
// it, a crystal cluster (textures/toon/frost_shard.png: a pale body, near white on its first frames, over a dark
// concentric shell) pops up out of the ice, a puff of frost mist rises (a pale puff over a dark shell, so it reads on a
// light ground) and snowflakes twinkle off. Impact: at the far end the head bursts in a six-ray flash, a ring snaps out and a fan of three big crystal
// clusters erupts. Linger and dissipation: the crystals sink back into the ice, the frost strip fades last, in steps.
// Placement: every spot sits where a head carrier dies (sub emitters on death); carriers share one speed and differ in
// lifetime (one per even stratum of the line), so each spot freezes exactly as the front passes it. Forward is local +X (aimed at `to`).
// Shells: every band of a shard or a mist puff shares one fixed velocity, rotation and point origin, so the billboards
// scale about one centre and stay concentric. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ice ramp, dark to light. */
const p: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter is aimed: local +X points at `to`. */
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', aim: true, loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
/** Sub emitter: fires once per head death, where the head died. Listed after its parents. */
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};

/** Line length (m) and travel time (s): the head runs from the caster to the far end at a constant speed. */
const LEN = 2.2;
const RUN = 0.55;
const V = LEN / RUN;
const HEADS = 14;

/** Shard arc: up at v0 under gravity g, apex (full height) after `apex` s, back at the ground after twice that. */
const arc = (apex: number, height: number) => ({ v0: (2 * height) / apex, g: (2 * height) / apex ** 2 });

/** Shard shape over life: pops past full size, settles, holds, shrinks away over the last frames. */
const SHARD_SIZE: [number, number][] = [[0, 0.2], [0.08, 1.2], [0.18, 1], [0.78, 0.95], [1, 0.3]];

/** textures/toon/frost_shard.png: a cluster of three crystal shards, base at the bottom edge. */
const SHARD = { file: 'textures/toon/frost_shard.png' } as const;
/** The end crystals: hold, then sink back into the ice over the last three frames (never drop out in one step). */
const TIP_SIZE: [number, number][] = [[0, 0.2], [0.08, 1.2], [0.18, 1], [0.6, 1], [0.72, 0.82], [0.84, 0.6], [0.93, 0.38], [1, 0.15]];
type Shard = { life: number; rot: number; size: number; t: number; a: { v0: number; g: number }; curve?: [number, number][] };
/** One crystal cluster: a dark shell and a pale body (near white on its first frames), both from one centre. */
const shard = (id: string, s: Shard, maxParticles = 20): Emitter[] => {
  const band = (suffix: string, k: number, g: Gradient): Emitter => sub({
    id: `${id}${suffix}`, lifetime: s.life, size: s.size * k, rotation: s.rot, maxParticles,
    bursts: [{ time: s.t, count: 1 }], velocity: [0, s.a.v0, 0], gravity: s.a.g,
    colorOverLifetime: g, sizeOverLifetime: s.curve ?? SHARD_SIZE,
    render: { mode: 'billboard', texture: SHARD, blend: 'alpha', intensity: 1 },
  });
  return [
    band('_o', 1.16, bandsAt([[0, p[1], 1], [0.15, p[0], 1], [0.8, p[0], 0.8], [0.9, p[0], 0.4]])),
    band('', 1, bandsAt([[0, p[4], 1], [0.14, p[3], 1], [0.5, p[2], 1], [0.84, p[1], 0.6]])),
  ];
};



const spot = [
  'frost_back', 'frost', 'mist_o', 'mist',
  'shard_o', 'shard', 'flakes',
];

const emitters: Emitter[] = [
  // ---- Anticipation: an ice ring pops at the caster's feet, snowflakes hop.
  em({
    id: 'pre_ring', phase: 'anticipation', lifetime: 0.22, size: 1.0,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.55, p[1], 0.8]]),
    sizeOverLifetime: [[0, 0.2], [0.35, 1.1], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'pre_flakes', phase: 'anticipation', lifetime: [0.2, 0.26], size: [0.08, 0.11], speed: [0.4, 0.8], rotation: [0, 60],
    maxParticles: 8, bursts: [{ time: 0.01, count: 6 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0, 1.5, 0], gravity: 9,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // The running head on a darker backing (it reads on the light background too).
  em({
    id: 'head_back', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.54, maxParticles: HEADS, rotation: [0, 60],
    bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
    colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The running heads, spread evenly along the line (one per stratum, so spots never bunch or leave a gap): overlapping
  // cold flashes moving together; each dies at its own point and freezes a spot there.
  ...Array.from({ length: HEADS }, (_, k): Emitter => em({
    id: `head_${k}`, phase: 'travel', lifetime: [(RUN * (k + 0.2)) / HEADS, (RUN * (k + 0.9)) / HEADS], size: 0.4,
    maxParticles: 1, rotation: [0, 60], velocity: [V, 0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
    subEmitters: spot.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // The tip head: dies exactly at the far end and fires the impact.
  em({
    id: 'tip', phase: 'travel', lifetime: RUN, size: 0.48, rotation: [0, 0], velocity: [V, 0, 0], maxParticles: 1,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1.15]],
    subEmitters: [
      ...spot, 'tip_ring', 'tip_l_o', 'tip_l', 'tip_r_o', 'tip_r', 'tip_c_o', 'tip_c',
      'tip_flash_back', 'tip_flash', 'tip_chips',
    ].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // ---- Each spot: a dark frost patch on the ground (outlives everything) and a pale frost disc over it.
  sub({
    id: 'frost_back', lifetime: [1.35, 1.42], size: [0.66, 0.74], rotation: [0, 360], maxParticles: 20,
    // Opaque saturated blue (never a see-through dark: that read as grey soot on the light ground); it shrinks away.
    colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.06, 1.08], [0.14, 1], [0.66, 0.96], [0.8, 0.78], [0.9, 0.5], [1, 0]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  sub({
    id: 'frost', lifetime: [1.2, 1.28], size: [0.48, 0.54], rotation: [0, 360], maxParticles: 20,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.55, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.07, 1.15], [0.16, 1], [0.66, 0.92], [0.8, 0.7], [0.9, 0.42], [1, 0]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Frost mist: a pale lobed puff over a dark shell, rising and swelling off the spot.
  sub({
    id: 'mist_o', lifetime: 0.8, size: 0.4, rotation: 20, maxParticles: 20,
    bursts: [{ time: 0.12, count: 1 }], velocity: [0, 0.45, 0],
    colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.2, 0.9], [0.6, 1.1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'mist', lifetime: 0.8, size: 0.32, rotation: 20, maxParticles: 20,
    bursts: [{ time: 0.12, count: 1 }], velocity: [0, 0.45, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.2, 0.9], [0.6, 1.1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // A crystal cluster per spot: it pops up out of the ice, holds, and sinks back.
  ...shard('shard', { life: 0.9, rot: 0, size: 0.5, t: 0, a: arc(0.45, 0.2) }),
  // Snowflakes twinkle off the spot and step down in value (sparks: no outline).
  sub({
    id: 'flakes', lifetime: [0.5, 0.7], size: [0.07, 0.1], speed: [0.2, 0.5], rotation: [0, 72], maxParticles: 48,
    bursts: [{ time: 0.06, count: 1 }, { time: 0.3, count: 1 }], shape: { type: 'sphere', radius: 0.15 },
    velocity: [0, 1.1, 0], gravity: 0.6,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.15, 1], [0.8, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // ---- Impact at the far end: a ring snaps out, a fan of three big shards erupts, a six-ray flash.
  sub({
    id: 'tip_ring', lifetime: 0.42, size: 1.35,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 0.9], [0.8, p[1], 0.4]]),
    sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [0.5, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  ...shard('tip_l', { life: 1.12, rot: 28, size: 0.75, t: 0.03, a: arc(0.56, 0.3), curve: TIP_SIZE }, 1),
  ...shard('tip_r', { life: 1.12, rot: -28, size: 0.75, t: 0.05, a: arc(0.56, 0.3), curve: TIP_SIZE }, 1),
  ...shard('tip_c', { life: 1.22, rot: 0, size: 1.05, t: 0, a: arc(0.61, 0.44), curve: TIP_SIZE }, 1),
  // As the end crystals sink, ice chips snap off them and fall (pale chips with a blue last band).
  sub({
    id: 'tip_chips', lifetime: [0.3, 0.4], size: [0.1, 0.14], speed: [1.0, 1.6], rotation: [0, 72], maxParticles: 8,
    bursts: [{ time: 0.8, count: 4 }, { time: 0.95, count: 3 }], shape: { type: 'sphere', radius: 0.25 },
    velocity: [0, 1.4, 0], gravity: 7,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.3, 1], [0.8, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  sub({
    id: 'tip_flash_back', lifetime: 0.14, size: 1.5, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.8]]),
    sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  sub({
    id: 'tip_flash', lifetime: 0.14, size: 1.25, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

export default defineEffect({
  id: 'line_wave/frost_path',
  style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'travel', start: 0.18, end: 0.18 + RUN },
    { name: 'impact', start: 0.18 + RUN, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  emitters,
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 22, seconds: 0.25 }] },
});
