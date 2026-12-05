// line_wave/fissure, toon: the ground tears open along a line from the caster. Anticipation: a hard ring pops at the
// caster's feet and pebbles hop. Travel: a white-hot head runs forward along the ground; behind it the crack opens in
// jagged flat segments (a dark lip under a hot core that cools band by band) and short tongues erupt out of it one after
// another, each with a lobed puff and the element's own debris (fire embers, lightning arcs, ice spikes, earth rocks,
// water drops, wind swirls). Impact: at the far end the head bursts in a six-ray flash, a ring snaps out and a tall fan
// of tongues erupts. Linger and dissipation: the crack cools and fades last, smoke drifts off.
// Placement: every eruption sits where a head carrier dies (sub emitters on death); carriers share one speed and differ
// in lifetime, so each eruption fires exactly as the front passes it. Forward is local +X (aimed at `to`).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; smoke: readonly [string, string] };
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark), lower in value and saturation than the burst. */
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

/** Lightning tongues flicker: the second band drops out for a beat (still four bands). */
const flick = (el: El, g: Gradient): Gradient =>
  el === 'lightning' ? g.map((k, i) => (i === 4 || i === 5 ? { ...k, a: 0 } : k)) : g;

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
const LEN = 2.2;
const RUN = 0.6;
const V = LEN / RUN;
/** Heads along the line (one eruption each) plus the tip. */
const HEADS = 14;

const build = (el: El): Emitter[] => {
  const { p, smoke } = LOOKS[el]!;
  const eruption = ['crack_back', 'crack', 'tongue_dark', 'tongue', 'tongue_hot', 'puff', 'embers', 'arcs', 'spikes', 'rocks', 'drops', 'swirls'];
  return [
    // ---- Anticipation: a ring pops at the caster's feet, pebbles hop.
    em({
      id: 'pre_ring', phase: 'anticipation', lifetime: 0.2, size: 1.1,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.6]]),
      sizeOverLifetime: [[0, 0.2], [0.35, 1.1], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'pre_pebbles', phase: 'anticipation', lifetime: [0.2, 0.26], size: [0.07, 0.1], speed: [0.4, 0.8], maxParticles: 8,
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.5, 0], gravity: 12,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // The running head on a darker backing (it reads on the light background too).
    em({
      id: 'head_back', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.56, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The running head: overlapping hot flashes moving together; each dies at its own point and erupts there.
    em({
      id: 'head', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.42, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      subEmitters: eruption.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The tip head: dies exactly at the far end and fires the impact.
    em({
      id: 'tip', phase: 'travel', lifetime: RUN, size: 0.5, rotation: [0, 0], velocity: [V, 0, 0], maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1.15]],
      subEmitters: [...eruption, 'tip_ring', 'tip_smoke', 'tip_tongues', 'tip_core', 'tip_flash_back', 'tip_flash'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Travel: the crack segments (sub emitters, under everything).
    sub({
      id: 'crack_back', lifetime: [1.05, 1.2], size: [0.85, 1.0], rotation: [-22, 22], maxParticles: 20,
      colorOverLifetime: bandsAt([[0, p[0], 0.95], [0.6, p[0], 0.7], [0.85, p[0], 0.3], [0.95, p[0], 0]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.1], [0.16, 1], [1, 0.95]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'crack', lifetime: [0.95, 1.05], size: [0.6, 0.72], rotation: [-22, 22], maxParticles: 20,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.14, p[3], 1], [0.45, p[2], 1], [0.75, p[1], 0.7]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.15], [0.16, 1], [0.7, 0.9], [1, 0.6]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Smoke from each eruption: a lobed puff rising off the crack, under the tongues.
    sub({
      id: 'puff', lifetime: [0.7, 0.85], size: [0.3, 0.38], speed: [0.1, 0.3], rotation: [0, 360], maxParticles: 20,
      bursts: [{ time: 0.08, count: 1 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 0.75, 0],
      colorOverLifetime: bandsAt([[0, smoke[0], 0.8], [0.45, smoke[1], 0.6], [0.75, smoke[1], 0.3]]),
      sizeOverLifetime: [[0, 0.2], [0.2, 0.85], [0.7, 1.15], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Tongues: dark outer, mid, hot inner; short hard stretched streaks erupting up out of the crack.
    sub({
      id: 'tongue_dark', lifetime: [0.36, 0.44], size: [0.38, 0.45], speed: [0.2, 0.5], maxParticles: 40,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3.6, 0], gravity: 8,
      colorOverLifetime: flick(el, bandsAt([[0, p[2], 0], [0.22, p[2], 1], [0.45, p[1], 1], [0.8, p[1], 0.7]])),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.35, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'tongue', lifetime: [0.3, 0.36], size: [0.3, 0.35], speed: [0.1, 0.3], maxParticles: 40,
      bursts: [{ time: 0.01, count: 2 }], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 4.2, 0], gravity: 9,
      colorOverLifetime: flick(el, bandsAt([[0, p[3], 0], [0.22, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.35, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'tongue_hot', lifetime: [0.22, 0.26], size: [0.21, 0.25], speed: [0, 0.2], maxParticles: 20,
      bursts: [{ time: 0.02, count: 1 }], velocity: [0, 4.8, 0], gravity: 10,
      colorOverLifetime: bandsAt([[0, p[4], 0], [0.25, p[4], 1], [0.5, p[3], 1], [0.85, p[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.35, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // Element debris, one layer per element (transparent for the others).
    sub({
      id: 'embers', lifetime: [0.6, 0.9], size: [0.07, 0.1], speed: [0.3, 0.9], rotation: [0, 90], maxParticles: 40,
      bursts: [{ time: 0.04, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 1.7, 0], gravity: 1,
      colorOverLifetime: only(el, 'fire', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.6, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'arcs', lifetime: [0.16, 0.22], size: [0.08, 0.1], speed: [3.5, 5.5], maxParticles: 100,
      bursts: [{ time: 0, count: 4 }, { time: 0.1, count: 3 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 1.5, 0],
      colorOverLifetime: only(el, 'lightning', bandsAt([[0, p[4], 1], [0.3, p[3], 0], [0.45, p[3], 1], [0.75, p[2], 1]])),
      render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'spikes', lifetime: [0.8, 0.95], size: [0.12, 0.16], speed: [0, 0.1], rotation: [0, 0], maxParticles: 40,
      bursts: [{ time: 0.02, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.9, 0],
      colorOverLifetime: only(el, 'ice', bandsAt([[0, p[4], 0], [0.28, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 0.6]])),
      sizeOverLifetime: [[0, 0.3], [0.28, 0.6], [0.36, 1.25], [0.5, 1], [0.85, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.42, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'rocks', lifetime: [0.7, 0.8], size: [0.12, 0.18], speed: [0.6, 1.2], rotation: [0, 360], maxParticles: 40,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 3.4, 0], gravity: 9,
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]])),
      sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'drops', lifetime: [0.55, 0.7], size: [0.08, 0.11], speed: [0.8, 1.6], maxParticles: 60,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 3.6, 0], gravity: 9,
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.7, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'swirls', lifetime: [0.5, 0.65], size: [0.3, 0.4], speed: [0.2, 0.4], rotation: [0, 360], maxParticles: 40,
      bursts: [{ time: 0.03, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 1.4, 0],
      colorOverLifetime: only(el, 'wind', bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 0.8]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.3]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    // ---- Impact at the far end: the tip head bursts.
    sub({
      id: 'tip_ring', lifetime: 0.4, size: 1.35,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 0.9], [0.8, p[1], 0.4]]),
      sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [0.5, 1], [1, 1.05]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'tip_smoke', lifetime: [0.85, 1], size: [0.42, 0.52], speed: [0.3, 0.6], rotation: [0, 360], maxParticles: 6,
      bursts: [{ time: 0.1, count: 3 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0, 0.9, 0],
      colorOverLifetime: bandsAt([[0, smoke[0], 0.9], [0.5, smoke[1], 0.75], [0.8, smoke[1], 0.35]]),
      sizeOverLifetime: [[0, 0.2], [0.2, 0.85], [0.7, 1.15], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'tip_tongues', lifetime: [0.42, 0.5], size: [0.42, 0.5], speed: [0.3, 0.7], maxParticles: 12,
      bursts: [{ time: 0, count: 5 }, { time: 0.04, count: 4 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 5, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, p[3], 0], [0.16, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.3, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'tip_core', lifetime: [0.3, 0.34], size: [0.26, 0.3], speed: [0.1, 0.4], maxParticles: 6,
      bursts: [{ time: 0.01, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 6, 0], gravity: 10,
      colorOverLifetime: bandsAt([[0, p[4], 0], [0.16, p[4], 1], [0.5, p[3], 1], [0.85, p[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.3, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.13, texture: 'streak', blend: 'alpha', intensity: 1 },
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
  id: 'line_wave/fissure',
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
