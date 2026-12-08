// line_wave/geysers, toon: geysers erupt one after another along a straight line from the caster. Anticipation: a hard
// ring pops at the caster's feet and sparks hop. Travel: a white-hot head (the hit edge) runs forward along the ground;
// at each spot it passes a vent pops (a ground ring and a dark wet/scorch patch), then a fat column shoots up (dark
// outline, body, hot core: three flat bands) and is crowned by a lobed puff; droplets (water) or embers (fire) arc out
// and fall back. The spots erupt in order, so the line goes off from the start to the far end. Impact: the last geyser
// is a big one: a six-ray flash, a ring, a tall fan of columns. Linger: the patches and smoke fade last.
// Placement: every eruption sits where a head carrier dies (sub emitters on death); carriers share one speed and differ
// in lifetime, so each geyser fires exactly as the front passes it. Forward is local +X (aimed at `to`).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; smoke: readonly [string, string] };
/** taxonomy/element.yaml ramps, dark to light; smoke/foam pair (light, dark), lower in value and saturation. */
const LOOKS: Record<string, Look> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#7a625a', '#56443e'] },
  water: { p: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'], smoke: ['#d4ecf8', '#8fb8d4'] },
};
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

/** Every emitter is aimed: local +X points at `to`. */
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', aim: true, loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
/** Sub emitter: fires once per head death, where the head died. */
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};

/** Line length (m) and travel time (s): the head runs from the caster to the far end at a constant speed. */
const LEN = 2.4;
const RUN = 0.6;
const V = LEN / RUN;
/** Heads along the line (one geyser each) plus the tip. */
const HEADS = 9;
/** Geyser columns: billboard streaks turned point-up, swelling fast (scale pop), then settling and shrinking. */
const UP = -90;
const COL = { lifetime: 0.5, velocity: [0, 2.2, 0] as [number, number, number] };
const COL_SIZE: [number, number][] = [[0, 0.2], [0.1, 1.3], [0.25, 1.05], [0.7, 1], [1, 0.2]];

const build = (el: El): Emitter[] => {
  const { p, smoke } = LOOKS[el]!;
  const geyser = [
    'vent_back', 'vent', 'ring', 'foot', 'col_o', 'col', 'col_core', 'crown', 'crown_hi', 'drops', 'embers',
  ];
  const column = (id: string, size: number, g: Gradient, big = 1): Emitter =>
    sub({
      id, ...COL, size: size * big, rotation: UP, maxParticles: 16, colorOverLifetime: g, sizeOverLifetime: COL_SIZE,
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    });
  return [
    // ---- Anticipation: a ring pops at the caster's feet, sparks hop.
    em({
      id: 'pre_ring', phase: 'anticipation', lifetime: 0.2, size: 1.0,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.6]]),
      sizeOverLifetime: [[0, 0.2], [0.35, 1.1], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'pre_sparks', phase: 'anticipation', lifetime: [0.2, 0.26], size: [0.06, 0.09], speed: [0.4, 0.8], maxParticles: 8,
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0, 1.6, 0], gravity: 10,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // The running head on a darker backing (it reads on the light background too).
    em({
      id: 'head_back', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.5, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The running head: overlapping hot flashes moving together; each dies at its own point and erupts there.
    em({
      id: 'head', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.36, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      subEmitters: geyser.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The tip head: dies exactly at the far end and fires the big geyser and the impact.
    em({
      id: 'tip', phase: 'travel', lifetime: RUN, size: 0.46, rotation: [0, 0], velocity: [V, 0, 0], maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1.15]],
      subEmitters: [...geyser, 'tip_ring', 'tip_col_o', 'tip_col', 'tip_col_core', 'tip_fan', 'tip_flash_back', 'tip_flash']
        .map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Each vent: a dark patch (scorch / wet ground) under everything, a lighter rim over it.
    sub({
      id: 'vent_back', lifetime: [1.0, 1.1], size: [0.62, 0.7], rotation: [0, 360], maxParticles: 12,
      colorOverLifetime: bandsAt([[0, p[0], 0.95], [0.6, p[0], 0.7], [0.85, p[0], 0.3], [0.95, p[0], 0]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.15], [0.2, 1], [1, 0.9]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'vent', lifetime: [0.85, 0.95], size: [0.44, 0.5], rotation: [0, 360], maxParticles: 12,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.55, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.2], [0.2, 1], [0.7, 0.85], [1, 0.5]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // A thin ring snaps out of each vent.
    sub({
      id: 'ring', lifetime: 0.32, size: 0.85, maxParticles: 12,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.8]]),
      sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Foot: a lobed puff swells at the base of the column (spray cloud / flame base).
    sub({
      id: 'foot', lifetime: [0.5, 0.6], size: [0.34, 0.4], rotation: [0, 360], maxParticles: 12,
      colorOverLifetime: bandsAt([[0, smoke[0], 0.95], [0.4, smoke[1], 0.8], [0.75, smoke[1], 0.35]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.5, 1.1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // ---- Columns: outline, body, hot core.
    column('col_o', 1.5, bandsAt([[0, p[1], 1], [0.7, p[0], 1]])),
    column('col', 1.25, bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.7, p[1], 1]])),
    column('col_core', 0.75, bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.55, p[2], 1]])),
    // Crown: a lobed puff that pops out at the top of the column and drifts up.
    sub({
      id: 'crown', lifetime: [0.5, 0.6], size: [0.4, 0.46], speed: [0, 0.1], rotation: [0, 360], maxParticles: 12,
      bursts: [{ time: 0.09, count: 1 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 3.6, 0],
      colorOverLifetime: bandsAt([[0, smoke[1], 1], [0.4, smoke[1], 0.9], [0.75, smoke[1], 0.4]]),
      sizeOverLifetime: [[0, 0.25], [0.18, 1.2], [0.5, 1.1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'crown_hi', lifetime: [0.45, 0.55], size: [0.26, 0.3], speed: [0, 0.1], rotation: [0, 360], maxParticles: 12,
      bursts: [{ time: 0.11, count: 1 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 3.9, 0],
      colorOverLifetime: bandsAt([[0, el === 'fire' ? p[3] : p[4], 1], [0.4, el === 'fire' ? p[2] : p[3], 1], [0.75, p[2], 0.6]]),
      sizeOverLifetime: [[0, 0.25], [0.18, 1.2], [0.5, 1.1], [1, 0.5]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Element debris: water drops arc out and fall; fire embers fly up and cool.
    sub({
      id: 'drops', lifetime: [0.55, 0.7], size: [0.08, 0.11], speed: [0.8, 1.5], maxParticles: 60,
      bursts: [{ time: 0.06, count: 4 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3.2, 0], gravity: 9,
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.7, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'embers', lifetime: [0.6, 0.9], size: [0.07, 0.1], speed: [0.3, 0.9], rotation: [0, 90], maxParticles: 40,
      bursts: [{ time: 0.06, count: 3 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 2.2, 0], gravity: 1,
      colorOverLifetime: only(el, 'fire', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.6, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Impact at the far end: the last geyser is bigger, a ring and flash burst, a fan of columns.
    sub({
      id: 'tip_ring', lifetime: 0.4, size: 1.5,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 0.9], [0.8, p[1], 0.4]]),
      sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [0.5, 1], [1, 1.05]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    column('tip_col_o', 1.5, bandsAt([[0, p[1], 1], [0.7, p[0], 1]]), 1.3),
    column('tip_col', 1.25, bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.7, p[1], 1]]), 1.3),
    column('tip_col_core', 0.75, bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.55, p[2], 1]]), 1.3),
    sub({
      id: 'tip_fan', lifetime: [0.42, 0.5], size: [0.4, 0.5], speed: [0.3, 0.9], maxParticles: 12,
      bursts: [{ time: 0.02, count: 5 }, { time: 0.06, count: 4 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 5, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, p[3], 0], [0.16, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.3, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'tip_flash_back', lifetime: 0.14, size: 1.55, rotation: [15, 15],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'tip_flash', lifetime: 0.14, size: 1.3, rotation: [15, 15],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'line_wave/geysers',
  style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'travel', start: 0.18, end: 0.18 + RUN },
    { name: 'impact', start: 0.18 + RUN, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: 1.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries((Object.keys(LOOKS) as El[]).map((k) => [k, { gradients: grads(k) }])),
  emitters: build('fire'),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 22, seconds: 0.3 }] },
});
