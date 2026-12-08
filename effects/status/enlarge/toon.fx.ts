// status/enlarge, toon, arcane (basic): a unit grown bigger. Loop: a violet frame ring (deep-indigo outline band) round
// the body pops bigger on each beat and settles; four magenta arrowheads at the frame corners pop out on the
// same beat, slide outward and shrink away (the "grow" sign); near-white light streaks (violet outline) rise past
// the body and a few pink sparkles drift up. Proc (the size change, start or end): a near-white flash burst, a pop ring
// that snaps out with an overshoot, steps down in value and settles onto the frame, and lobed puffs pushed out round the body.
// Basic tier: small, low saturation, hard bands. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of arcane, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

const LOOP_END = 2.0;
const BEAT = 1.0;
const CARRIER_LIFE = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});

/** Frame pulse: twice per loop the frame snaps bigger (overshoot) and settles back; same size at both ends (no seam). */
const PULSE: Curve = [[0, 1], [0.04, 1.13], [0.1, 1.03], [0.2, 1], [0.5, 1], [0.54, 1.13], [0.6, 1.03], [0.7, 1], [1, 1]];

/** Flat meshes face the camera: a ring mesh lies in XZ, so turn it up 90 degrees about x. FLAT samples a solid cell of
 * the disc mask, so the whole mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const disc = (o: { order: number; inner: number; outer: number; segments: number }) => ({
  mode: 'mesh' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: o.order, cull: 'none' as const,
  mesh: { procedural: 'ring' as const, inner: o.inner, outer: o.outer, segments: o.segments },
});

/** Corner arrowheads: flat magenta triangles (a three-segment ring with no hole, one vertex on +X) centred on the
 * particle, turned so the tip points out along the corner diagonal. One band each (a value band under the streaks); an
 * outline copy would double their draw calls. */
const ARROW_LIFE = 0.8;
const ARROW_SIZE: Curve = [[0, 0.3], [0.08, 1.35], [0.16, 0.95], [0.24, 1], [0.78, 1], [0.86, 1.1], [0.94, 0.3], [0.95, 0]];
const CORNERS: [string, number, number][] = [['ur', 0.6, 0.58], ['ul', -0.6, 0.58], ['lr', 0.6, -0.58], ['ll', -0.6, -0.58]];
/** An unseen carrier per corner fires the arrowhead there once per beat; the lower pair dies a little earlier than the
 * upper, so the four do not vanish on the same frame. */
const corner = (p: Palette, id: string, x: number, y: number): Emitter[] => {
  const len = Math.hypot(x, y);
  // [90, -90 - turn, 0] stands the +X vertex up, then leans it `turn` degrees counter-clockwise.
  const turn = (Math.atan2(-x, y) * 180) / Math.PI;
  return [
    em({
      id: `corner_${id}`, phase: 'loop', loop: true, lifetime: CARRIER_LIFE, size: 0.01, maxParticles: 2, rate: 1 / BEAT,
      velocity: carry([x, y, 0], CARRIER_LIFE), colorOverLifetime: flatC(p[2], 0),
      subEmitters: [{ trigger: 'death', emitter: `arrow_${id}` }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: `arrow_${id}`, sub: true, lifetime: y > 0 ? ARROW_LIFE : ARROW_LIFE - 0.08, size: 1, maxParticles: 3,
      velocity: [(x / len) * 0.2, (y / len) * 0.2, 0], sizeOverLifetime: ARROW_SIZE, textureSheet: FLAT,
      rotation3d: [90, -90 - turn, 0], colorOverLifetime: flatC(p[2], 1),
      render: disc({ order: 1, inner: 0, outer: 0.16, segments: 3 }),
    }),
  ];
};

/** Light streaks: one stroke STREAK_LEN long; both bands share the head so the outline shows on every side. */
const STREAK_V = 1.7;
const STREAK_LEN = 0.4;
const STREAK_REACH = 0.04;
const STREAK_BACK = 0.115;
const STREAK_CORE = 0.065;
const stretchFor = (w: number) => (STREAK_LEN + 2 * STREAK_REACH - w) / STREAK_V;

/** Pop ring scale: snaps out past the frame with an overshoot, then settles in to the frame's radius. */
const POP: Curve = [[0, 0.3], [0.16, 1.12], [0.28, 1], [0.55, 0.86], [1, 0.74]];

const build = (p: Palette): Emitter[] => [
  // Loop: the bigger frame, a ring round the body (outline band under a violet band), behind everything.
  em({
    id: 'frame_back', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1, colorOverLifetime: flatC(p[0], 1),
    sizeOverLifetime: PULSE, textureSheet: FLAT, rotation3d: [90, 0, 0], render: disc({ order: -1, inner: 0.71, outer: 0.83, segments: 64 }),
  }),
  em({
    id: 'frame', phase: 'loop', loop: true, lifetime: LOOP_END, size: 1, colorOverLifetime: flatC(p[1], 1),
    sizeOverLifetime: PULSE, textureSheet: FLAT, rotation3d: [90, 0, 0], render: disc({ order: -1, inner: 0.74, outer: 0.8, segments: 64 }),
  }),
  // Loop: corner arrowheads pop out with the frame beat and slide outward.
  ...CORNERS.flatMap(([id, x, y]) => corner(p, id, x, y)),
  // Loop: rising light streaks. An unseen seed fires both bands at its birth point with fixed speed, size and life.
  em({
    id: 'streak_seeds', phase: 'loop', loop: true, lifetime: 0.1, size: 0.01, maxParticles: 4, rate: 7,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, -0.3, 0],
    subEmitters: [{ trigger: 'birth', emitter: 'streaks_back' }, { trigger: 'birth', emitter: 'streaks' }],
    colorOverLifetime: flatC(p[2], 0), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'streaks_back', sub: true, lifetime: 0.5, size: STREAK_BACK, maxParticles: 8, velocity: [0, STREAK_V, 0],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.7, p[0], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.12, 1.15], [0.25, 1], [0.8, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: stretchFor(STREAK_BACK), texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  em({
    id: 'streaks', sub: true, lifetime: 0.5, size: STREAK_CORE, maxParticles: 8, velocity: [0, STREAK_V, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1], [0.8, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.12, 1.15], [0.25, 1], [0.8, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: stretchFor(STREAK_CORE), texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // Loop: a few small sparkles drift up round the body.
  em({
    id: 'sparkles', phase: 'loop', loop: true, lifetime: [0.6, 0.75], size: [0.07, 0.09], maxParticles: 6, rate: 4,
    bursts: [{ time: 0, count: 2 }], speed: [0.05, 0.15], shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 0.7, 0], rotation: [-20, 20],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // Proc: a short near-white flash burst on the body.
  em({
    id: 'flash', phase: 'proc', lifetime: 0.14, size: 1.1, colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // Proc: the pop ring snaps out past the frame with an overshoot, steps down in value and settles back in onto the frame
  // (radius ~0.8), ending there in the frame colour, so it hands over instead of popping off.
  em({
    id: 'pop_ring_back', phase: 'proc', lifetime: 0.5, size: 1, textureSheet: FLAT, rotation3d: [90, 0, 0],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
    sizeOverLifetime: POP, render: disc({ order: 1, inner: 0.9, outer: 1.12, segments: 64 }),
  }),
  em({
    id: 'pop_ring', phase: 'proc', lifetime: 0.5, size: 1, textureSheet: FLAT, rotation3d: [90, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: POP, render: disc({ order: 1, inner: 0.94, outer: 1.08, segments: 64 }),
  }),
  // Proc: lobed puffs pushed out round the body (alpha, flat bands stepping down), each shrinks away on its own.
  em({
    id: 'puffs', phase: 'proc', lifetime: [0.42, 0.58], size: [0.3, 0.38], maxParticles: 8, bursts: [{ time: 0.02, count: 7 }],
    speed: [1.5, 1.9], shape: { type: 'sphere', radius: 0.35 }, velocity: [0, 0, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.82, 0.85], [0.94, 0.35], [0.95, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/enlarge',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: grads(ARCANE) } },
  emitters: build(ARCANE),
});
