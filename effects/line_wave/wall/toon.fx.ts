// line_wave/wall, toon: a standing barrier rises along a line from the caster. Anticipation: a fast scout streaks the
// whole line and leaves a thin bright mark on the ground. Travel: a hot head runs the mark and the wall shoots up behind
// it segment by segment: tall tapered slabs in three flat bands (dark outline, saturated body, pale inner core), a dark
// scar under them, the element's own life on top (fire embers, lightning arcs, ice frost, earth pebbles, water spray,
// wind swirls). Impact: the far end caps with a burst and a ring. Hold: the wall stands, eased to a stop at full height.
// Dissipation: each segment sinks back into the ground in the order it rose, puffing dust, the scar fades last.
// The slabs ride a slow ballistic arc (up fast, hover at the apex, sink): rise, hold and sink come from one motion.
// Placement: segments sit where head carriers die (sub emitters on death; heads share one speed, differ in lifetime).
// Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; smoke: readonly [string, string] };
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark), lower in value and saturation than the wall. */
const LOOKS: Record<string, Look> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#7a625a', '#56443e'] },
  lightning: { p: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'], smoke: ['#6a6a96', '#4a4a74'] },
  ice: { p: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'], smoke: ['#9cbccc', '#7898aa'] },
  earth: { p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'], smoke: ['#a8916e', '#83704f'] },
  water: { p: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'], smoke: ['#98c0da', '#7299b6'] },
  wind: { p: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'], smoke: ['#a8cac8', '#84a8a6'] },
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
/** Sub emitter: fires once per carrier death, where it died. Listed after its parents (a sub listed first draws its
 * fresh particles one frame in the start colour, white). */
const sub = (o: Parameters<typeof em>[0]): Emitter => ({ ...em(o), sub: true });

/** Wall length (m), scout and rise times (s). */
const LEN = 2.2;
const SCOUT = 0.16;
const RISE = 0.42;
const HEADS = 20;
const STRATA = HEADS / 2;
/** Slab arc: up at V0, gravity G: apex (full height) after V0 / G, back on the ground after twice that. */
const arc = (apexTime: number, height: number) => ({ v0: (2 * height) / apexTime, g: (2 * height) / apexTime ** 2 });
const SLAB = arc(0.62, 0.5);
const CORE = arc(0.62, 0.36);
const SLAB_LIFE = 1.2;

const build = (el: El): Emitter[] => {
  const { p, smoke } = LOOKS[el]!;
  const segment = ['scar', 'slab_back', 'slab', 'slab_core', 'base', 'sink_dust', 'embers', 'arcs', 'frost', 'pebbles', 'spray', 'swirls'];
  const slab = (id: string, size: [number, number], a: { v0: number; g: number }, g: Gradient, t = 0, count = 2): Emitter =>
    sub({
      id, lifetime: [SLAB_LIFE - 0.04, SLAB_LIFE], size, rotation: [-102, -78], maxParticles: 48,
      bursts: [{ time: t, count }], shape: { type: 'sphere', radius: 0.09 }, velocity: [0, a.v0, 0], gravity: a.g,
      colorOverLifetime: g,
      sizeOverLifetime: [[0, 0.35], [0.1, 1.15], [0.22, 1], [0.8, 0.95], [1, 0.5]],
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    });
  return [
    // ---- Anticipation: the scout streaks the line; each scout leaves a thin mark where it stops.
    em({
      id: 'scout', phase: 'anticipation', lifetime: [0.02, SCOUT], size: 0.22, maxParticles: 10,
      bursts: [{ time: 0.02, count: 10 }], velocity: [LEN / SCOUT, 0, 0],
      colorOverLifetime: bandsAt([[0, p[3], 1]]),
      subEmitters: [{ trigger: 'death', emitter: 'mark' }],
      render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Travel: the head runs the mark and raises the wall.
    em({
      id: 'head_back', phase: 'travel', lifetime: [0.03, RISE - 0.02], size: 0.5, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [LEN / RISE, 0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1]]),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Heads in even strata along the line (two per stratum), so the segments never bunch up or leave a gap.
    ...Array.from({ length: STRATA }, (_, k): Emitter => em({
      id: `head_${k}`, phase: 'travel', lifetime: [(RISE * (k + 0.1)) / STRATA, (RISE * (k + 0.95)) / STRATA], size: 0.38,
      maxParticles: 2, rotation: [0, 60], bursts: [{ time: 0, count: 2 }], velocity: [LEN / RISE, 0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      subEmitters: segment.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    })),
    em({
      id: 'tip', phase: 'travel', lifetime: RISE, size: 0.45, velocity: [LEN / RISE, 0, 0], maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      subEmitters: [...segment, 'cap_back', 'cap', 'cap_dust'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Ground mark (anticipation) and scar (under the wall, fades last).
    sub({
      id: 'mark', lifetime: [0.5, 0.6], size: [0.55, 0.65], rotation: [-6, 6], maxParticles: 12,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 0.9], [0.7, p[1], 0.5]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1], [1, 1]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'scar', lifetime: [1.45, 1.55], size: [0.8, 0.9], rotation: [-8, 8], maxParticles: 24,
      colorOverLifetime: bandsAt([[0, p[0], 0.85], [0.6, p[0], 0.6], [0.85, p[0], 0.3]]),
      sizeOverLifetime: [[0, 0.4], [0.1, 1.1], [0.2, 1], [1, 1]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // The wall: outline slab, body slab, inner core; tips up, hard flat bands, cooling as they sink.
    slab('slab_back', [0.9, 1.06], SLAB, bandsAt([[0, p[2], 1], [0.12, p[1], 1], [0.7, p[0], 0.9], [0.86, p[0], 0]])),
    slab('slab', [0.78, 0.96], SLAB, el === 'lightning'
      ? bandsAt([[0, p[4], 1], [0.12, p[2], 1], [0.3, p[2], 0.15], [0.38, p[2], 1]]) // ends in the sink dust // the electric wall flickers once
      : bandsAt([[0, p[4], 1], [0.12, p[2], 1], [0.62, p[1], 1], [0.84, p[1], 0]])),
    slab('slab_core', [0.5, 0.62], CORE, bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1], [0.82, p[2], 0]]), 0.02, 1),
    // A row of lobed rubble along the foot of the wall, in the wall's own dark band.
    sub({
      id: 'base', lifetime: [1.05, 1.15], size: [0.26, 0.32], speed: [0, 0.1], rotation: [0, 360], maxParticles: 24,
      bursts: [{ time: 0.03, count: 1 }], velocity: [0, 0.08, 0],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.2, p[1], 1], [0.8, p[1], 0.5]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [0.8, 0.9], [1, 0.3]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Dust puffed out as the segment sinks back.
    sub({
      id: 'sink_dust', lifetime: [0.6, 0.75], size: [0.28, 0.34], speed: [0.2, 0.4], rotation: [0, 360], maxParticles: 24,
      bursts: [{ time: 0.85, count: 1 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.5, 0],
      colorOverLifetime: bandsAt([[0, smoke[0], 0.85], [0.45, smoke[1], 0.65], [0.75, smoke[1], 0.3]]),
      sizeOverLifetime: [[0, 0.3], [0.25, 0.9], [0.7, 1.1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Element life on the wall, one layer per element (transparent for the others).
    sub({
      id: 'embers', lifetime: [0.7, 1], size: [0.07, 0.1], speed: [0.2, 0.5], rotation: [0, 90], maxParticles: 48,
      bursts: [{ time: 0.15, count: 1 }, { time: 0.45, count: 1 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 1.4, 0],
      colorOverLifetime: only(el, 'fire', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.6, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'arcs', lifetime: [0.12, 0.16], size: [0.07, 0.09], speed: [2.5, 4], maxParticles: 96,
      bursts: [{ time: 0.12, count: 2 }, { time: 0.3, count: 1 }, { time: 0.5, count: 1 }], shape: { type: 'sphere', radius: 0.3 },
      velocity: [0, 0.6, 0],
      colorOverLifetime: only(el, 'lightning', bandsAt([[0, p[4], 1], [0.35, p[3], 0], [0.5, p[3], 1], [0.8, p[2], 1]])),
      render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'frost', lifetime: [0.8, 1], size: [0.26, 0.32], speed: [0.2, 0.4], rotation: [0, 360], maxParticles: 24,
      bursts: [{ time: 0.1, count: 1 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.2, 0],
      colorOverLifetime: only(el, 'ice', bandsAt([[0, p[4], 0.9], [0.35, p[3], 0.7], [0.7, p[3], 0.35]])),
      sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'pebbles', lifetime: [0.55, 0.7], size: [0.1, 0.15], speed: [0.6, 1.2], rotation: [0, 360], maxParticles: 48,
      bursts: [{ time: 0.08, count: 1 }, { time: 0.8, count: 1 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 2.4, 0], gravity: 9,
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]])),
      sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'spray', lifetime: [0.5, 0.65], size: [0.07, 0.1], speed: [0.6, 1.2], maxParticles: 72,
      bursts: [{ time: 0.2, count: 2 }, { time: 0.5, count: 1 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 2.6, 0], gravity: 8,
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.7, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'swirls', lifetime: [0.5, 0.65], size: [0.28, 0.36], speed: [0.2, 0.4], rotation: [0, 360], maxParticles: 48,
      bursts: [{ time: 0.1, count: 1 }, { time: 0.45, count: 1 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 1.1, 0],
      colorOverLifetime: only(el, 'wind', bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 0.8]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.3]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    // ---- Impact: the far end slams up as a taller white-hot end post and kicks dust out sideways.
    slab('cap_back', [1.45, 1.5], arc(0.55, 0.72), bandsAt([[0, p[2], 1], [0.12, p[1], 1], [0.66, p[0], 0.9], [0.8, p[0], 0]])),
    slab('cap', [1.25, 1.3], arc(0.55, 0.72), bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.5, p[2], 1], [0.78, p[1], 0]])),
    sub({
      id: 'cap_dust', lifetime: [0.5, 0.65], size: [0.3, 0.38], speed: [0.6, 1], rotation: [0, 360], maxParticles: 8,
      bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 1.3, 0],
      colorOverLifetime: bandsAt([[0, smoke[0], 0.9], [0.5, smoke[1], 0.6]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [1, 0.5]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'line_wave/wall',
  style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'travel', start: 0.2, end: 0.2 + RISE },
    { name: 'impact', start: 0.2 + RISE, end: 0.8 },
    { name: 'hold', start: 0.8, end: 1.3 },
    { name: 'dissipation', start: 1.3, end: 2.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries((Object.keys(LOOKS) as El[]).map((k) => [k, { gradients: grads(k) }])),
  emitters: build('fire'),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 18, seconds: 0.3 }] },
});
