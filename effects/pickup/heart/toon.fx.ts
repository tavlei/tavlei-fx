// pickup/heart, toon, holy: an idle heart pickup. Loop: a flat banded heart (dark gold rim, pale gold body, a white
// crescent highlight on the left lobe) that beats lub-dub every 0.8 s, thin additive rays fanning up behind it from its
// tip, and feather-like crescent motes and tiny stars drifting up around it. Proc (collect): a gold-rimmed near-white
// flash heart scale-pops and is gone, a thin halo ring snaps out, short gold rays burst from the heart and pale feathers
// float off. Idle tier: small, low saturation, soft pale gold. Numbers are art, tuned by eye on the factory renders; none
// is a target.
//
// The heart is built from flat meshes: a procedural crescent with radius ~0 and width 1 folds through its centre into a
// petal whose tip sits on the particle (r = cos(theta * 180 / arc)). Two petals leaning +-LEAN from the vertical make the
// heart, tip on the pickup point; a very thin petal is a ray. `FLAT` holds the inner
// cell of `disc` so the mesh is one solid colour.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of holy, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral: the taxonomy neutral ramp shifted one band darker in the middle (rim #3a3a40, body #a8a8b0), so the grey heart and rays read on light ground. */
const NEUTRAL: Palette = ['#26262b', '#3a3a40', '#6b6b73', '#a8a8b0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;
const BEAT = 0.8;
const LEAN = 20;
const HEART = 0.48;
const ARC = 76;
const RIM_ARC = 88;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** Lub-dub: two scale pops early in each beat, then rest. */
const BEAT_CURVE: [number, number][] = [[0, 0.94], [0.07, 1.16], [0.15, 0.98], [0.22, 1.09], [0.3, 1], [0.92, 1], [1, 0.94]];

/** A flat petal mesh, tip on the particle, pointing up and turned `turn` degrees (+ = to the left on screen). */
const petal = (arc: number, turn: number, blend: 'alpha' | 'additive' = 'alpha') => ({
  textureSheet: FLAT,
  rotation3d: [90, -90 - turn, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: 0.001, width: 1, arc, segments: 48 },
    texture: 'disc' as const, blend, intensity: 1, cull: 'none' as const,
  },
});
/** A thin arc sliver at `radius` (a toon highlight), centred on the direction `turn` degrees from up. */
const sliver = (radius: number, width: number, arc: number, turn: number) => ({
  textureSheet: FLAT,
  rotation3d: [90, 90 - turn, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 32 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  },
});

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', ...o,
});

/** One heart beat particle per beat (a little overlap at the hand-over, same size there, so no gap). */
/** Bob: each beat the heart hops ~0.06 up and settles back on the spot by the next beat (launch + gravity). */
const HOP = { space: 'world' as const, velocity: [0, 0.3, 0] as [number, number, number], gravity: 0.75 };
const beat = { loop: true, maxParticles: 3, lifetime: BEAT + 0.02, rate: 1.3, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BEAT_CURVE, ...HOP };

const build = (p: Palette): Emitter[] => [
  // Rays: thin flat rays fan up from the heart's tip behind it, pop in at random angles and fade (holy light; the
  // only additive layer, so it glows on dark ground and stays out of the way on light ground).
  em({
    id: 'rays_back', phase: 'loop', loop: true, maxParticles: 8, lifetime: [0.5, 0.7], size: [0.72, 0.92], rate: 8,
    bursts: [{ time: 0, count: 4 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.55], [0.55, p[2], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.4, 1], [1, 0.85]],
    ...petal(6, 0, 'additive'), rotation3d: [90, [-135, -45], 0],
  }),
  // Rim: the dark gold band, slightly wider and longer petals, so the heart reads on a light background.
  em({ id: 'rim_l', phase: 'loop', ...beat, size: HEART * 1.1, colorOverLifetime: bandsAt([[0, p[1], 1]]), ...petal(RIM_ARC, LEAN) }),
  em({ id: 'rim_r', phase: 'loop', ...beat, size: HEART * 1.1, colorOverLifetime: bandsAt([[0, p[1], 1]]), ...petal(RIM_ARC, -LEAN) }),
  // Body: the pale gold heart.
  em({ id: 'body_l', phase: 'loop', ...beat, size: HEART, colorOverLifetime: bandsAt([[0, p[3], 1]]), ...petal(ARC, LEAN) }),
  em({ id: 'body_r', phase: 'loop', ...beat, size: HEART, colorOverLifetime: bandsAt([[0, p[3], 1]]), ...petal(ARC, -LEAN) }),
  // Highlight: a white crescent sliver along the top of the left lobe.
  em({ id: 'shine', phase: 'loop', ...beat, size: HEART, colorOverLifetime: bandsAt([[0, p[4], 1]]), ...sliver(0.8, 0.11, 34, -30) }),
  // Feathers: small crescent motes drifting up and turning, gold stepping to pale and fading in value.
  em({
    id: 'feathers', phase: 'loop', loop: true, maxParticles: 6, lifetime: [1.1, 1.4], size: [0.07, 0.09], rate: 3,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.32 }, space: 'world', velocity: [0, 0.32, 0],
    rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.15], [0.3, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Rising sparks: small stars float up from around the heart and step down in value as they go.
  em({
    id: 'sparks', phase: 'loop', loop: true, maxParticles: 6, lifetime: [0.6, 0.75], size: [0.07, 0.1], rate: 5,
    bursts: [{ time: 0.1, count: 1 }], shape: { type: 'circle', radius: 0.22 }, space: 'world', velocity: [0, 0.85, 0],
    rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Twinkles: tiny stars that pop on and off around the heart between beats.
  em({
    id: 'twinkles', phase: 'loop', loop: true, maxParticles: 4, lifetime: [0.28, 0.36], size: [0.08, 0.11], rate: 2.5,
    bursts: [{ time: 0.45, count: 1 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.6, 0],
    rotation: [-12, 12],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Collect: the heart flashes near-white inside a gold rim (so the flash reads on light ground too), scale-pops and
  // shrinks to nothing.
  ...([['l', LEAN], ['r', -LEAN]] as const).map(([side, lean]) => em({
    id: `pop_rim_${side}`, phase: 'proc', lifetime: 0.24, size: HEART * 1.1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.25, 1.45], [1, 0]],
    ...petal(RIM_ARC, lean),
  })),
  ...([['l', LEAN], ['r', -LEAN]] as const).map(([side, lean]) => em({
    id: `pop_${side}`, phase: 'proc', lifetime: 0.24, size: HEART, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]), sizeOverLifetime: [[0, 1], [0.25, 1.45], [1, 0]],
    ...petal(ARC, lean),
  })),
  // Collect: a thin halo ring snaps out around the heart and thins away.
  em({
    id: 'ring', phase: 'proc', lifetime: 0.28, size: 1.0, bursts: [{ time: 0.03, count: 1 }], space: 'world',
    velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.35, 1.05], [0.8, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Collect: short gold rays burst out from the heart, stretched along their flight, stepping down in value.
  em({
    id: 'rays', phase: 'proc', maxParticles: 10, lifetime: [0.26, 0.32], size: [0.1, 0.13], speed: [2.6, 3.2],
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'circle', radius: 0.12 }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.2], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Collect: pale feathers float off and drift down slowly, the last layer to go (lower value and opacity).
  em({
    id: 'feather_off', phase: 'proc', maxParticles: 8, lifetime: [0.55, 0.7], size: [0.1, 0.13], speed: [0.9, 1.3],
    bursts: [{ time: 0.06, count: 6 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.7, 0],
    gravity: 1.6, rotation: [-60, 60],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 0.8], [0.8, p[2], 0.45]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.35, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/heart',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: grads(HOLY) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(HOLY),
});
