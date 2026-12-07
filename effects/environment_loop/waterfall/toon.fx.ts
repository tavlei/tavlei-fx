// environment_loop/waterfall, toon (water; idle): a waterfall about 2 m tall pouring to the ground, from 1 m above the
// placement point. The fall is an open cone, narrow at the top and widening as it falls, with hard vertical water
// stripes (deep, mid, light, foam white) whose edges ripple downward. On a steady beat (three review frames long) a
// surge runs down it: a bulge of lighter, faster streaks a little proud of the sheet, widening with it. It lands with a
// spray of droplets arcing outward and a foam ring that keeps spreading for a whole beat, so two rings step outward at
// once and the fall has a clear 1-2-3 rhythm. At the base a steady bed of staggered foam puffs, hopping droplets and a
// little mist. The fall's top and the surges are fired by unseen carriers that rise 1 m first; ground layers fall
// unseen and show when they land (collision stops them). Every loop layer is a steady stream or a beat that divides
// the loop period, so the loop has no seam. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry, reachSteps, STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const W: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** The 12 review frames fall every END / 12 = 0.367 s; the beat is three frames long and the loop three beats, and the
 * intro is set so the frames catch each beat at the same three moments: the surge at the top, the surge mid-fall, the
 * splash. So the rhythm reads as a steady 1-2-3 across the frames. */
const INTRO = 0.4;
const LOOP_END = 3.7;
const END = 4.4;
/** Seconds to fall from the source (y 1) to the ground (y 0) with the start speed and gravity below. */
const FALL = 0.36;
const DROP = { velocity: [0, -1, 0] as [number, number, number], gravity: 9.8 };
/** Hidden while falling, popping up at the ground: share of life spent falling for a given lifetime. */
const landAt = (life: number) => Math.round((FALL / life) * 100) / 100;

const gradients: Record<string, Gradient> = {
  back: bandsAt([[0, W[1], 1]]),
  sheet: bandsAt([[0, '#ffffff', 1]]),
  foam_back: bandsAt([[0, W[2], 1]]),
  foam: bandsAt([[0, W[4], 1], [0.7, W[3], 1]]),
  surge: bandsAt([[0, '#ffffff', 1]]),
  spray: bandsAt([[0, W[4], 1], [0.6, W[3], 1]]),
  splash_ring: bandsAt([[0, W[4], 1], [0.7, W[3], 1], [0.88, W[2], 1]]),
  drops: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
  mist: bandsAt([[0, W[3], 0.85], [0.6, W[3], 0.7]]),
};
const hidden = bandsAt([[0, '#ffffff', 0]]);

/** Plain white, full alpha (textures/toon/solid.png): the curtain's colour comes from its gradient or material. */
const SOLID = { file: 'textures/toon/solid.png' } as const;
/** Irregular vertical value stripes (textures/toon/stripes.png), cut into water bands by the `flow` material. */
const STRIPES = { file: 'textures/toon/stripes.png' } as const;

/** The fall: from TOP m above the source down to the ground. */
const TOP = 1;
const HEIGHT = TOP + 1;
/** Fall radius at the top and at the ground: it tapers, widening as it falls. */
const R_TOP = 0.15;
const R_BOTTOM = 0.4;
/** Carriers rise TOP m in this time, unseen, and fire their layer there. */
const CARRY_LIFE = 0.05;
const RISE = carry([0, TOP, 0], CARRY_LIFE);
const CARRY_T = reachSteps(CARRY_LIFE) * STEP;
const carrier = (id: string, sub: string, rate: number, bursts: Emitter['bursts']): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
  lifetime: CARRY_LIFE, speed: 0, size: 0.01, rate, bursts,
  shape: { type: 'point' }, space: 'world', velocity: RISE,
  colorOverLifetime: [], subEmitters: [{ trigger: 'death', emitter: sub }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** The curtain: an open cone hanging from the top (flipped, so it runs down from its particle), renewed steadily with
 * short lives, so it holds on screen every frame with no seam. Only the near side draws. */
const curtain = (id: string, top: number, bottom: number, order: number, material?: string): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 4,
  lifetime: 0.2, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  rotation3d: [[180, 180], [0, 0], [0, 0]],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: top, radiusTop: bottom, height: HEIGHT, segments: 32 }, texture: material ? STRIPES : SOLID, blend: 'alpha', intensity: 1, order, ...(material ? { material } : {}) },
});

/** Something that falls with the water, hidden until it lands, then shows on the ground. */
const landing = (id: string, life: Emitter['lifetime'], o: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>): Emitter => {
  const l = typeof life === 'number' ? life : life[0];
  const at = landAt(l);
  return {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: life, speed: 0, rate: 8, bursts: [],
    shape: { type: 'sphere', radius: 0.36 }, space: 'world', ...DROP,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [at, 0], [at + 0.08, 1.2], [at + 0.2, 1], [1, 0.6]],
    ...o,
  };
};

/** Seconds between surges; divides the loop period (3.3 s), so the beat has no seam. */
const BEAT = 1.1;
/** A surge runs down the whole fall at this steady speed (no gravity). */
const SURGE_V = 2.8;
const SURGE_T = HEIGHT / SURGE_V;
/** When a surge lands, from its carrier's birth. */
const LAND_T = CARRY_T + SURGE_T;
/** The surge: a short band of the cone, a little proud of the sheet, its streaks lighter and scrolling faster. It
 * grows as it falls (size scales the band), so it stays proud of the widening sheet all the way down. */
const SURGE_H = 0.32;
const surge: Emitter = {
  id: 'surge', sub: true, anchor: 'source', loop: false, maxParticles: 3,
  lifetime: SURGE_T, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  rotation3d: [[180, 180], [0, 0], [0, 0]],
  shape: { type: 'point' }, space: 'world', velocity: [0, -SURGE_V, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.6], [0.06, 1], [1, (R_BOTTOM + 0.05) / (R_TOP + 0.05)]],
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: R_TOP + 0.05, radiusTop: R_TOP + 0.05 + (R_BOTTOM - R_TOP) * SURGE_H / HEIGHT, height: SURGE_H, segments: 32 }, texture: STRIPES, blend: 'alpha', intensity: 1, order: 2, material: 'surge' },
};
/** A beat layer that rides down unseen from the source and lands with its surge. */
const beatLanding = (id: string, life: number, o: Partial<Emitter> & Pick<Emitter, 'render' | 'size' | 'sizeOverLifetime'>): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
  lifetime: life, speed: 0, rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [0, -1 / LAND_T, 0],
  collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
  colorOverLifetime: [],
  ...o,
});
/** A foam ring spreads for a whole beat after it lands, so two rings step outward at once. */
const RING_LIFE = LAND_T + BEAT;
const RING_LAND = Math.round((LAND_T / RING_LIFE) * 100) / 100;

const emitters: Emitter[] = [
  // Mist hanging over the pool: rides down hidden with the water, then swells slowly at the base; behind everything.
  landing('mist', [1.3, 1.5], {
    size: [0.46, 0.56], rate: 4, bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.4 }, maxParticles: 10,
    sizeOverLifetime: [[0, 0], [landAt(1.3), 0], [landAt(1.3) + 0.06, 0.5], [0.8, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  curtain('back', R_TOP + 0.02, R_BOTTOM + 0.03, 0),
  curtain('sheet', R_TOP, R_BOTTOM, 1, 'flow'),
  carrier('fall', 'back', 8, [{ time: 0, count: 1 }]),
  { ...carrier('fall_sheet', 'sheet', 8, [{ time: 0, count: 1 }]) },
  // The beat: a surge runs down the fall and lands with a spray of droplets and a spreading foam ring.
  surge,
  carrier('beat', 'surge', 1 / BEAT, [{ time: 0, count: 1 }]),
  beatLanding('splash_ring', RING_LIFE, {
    size: 1.15, maxParticles: 4,
    sizeOverLifetime: [[0, 0], [RING_LAND, 0], [RING_LAND + 0.01, 0.55], [1, 1.75]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  }),
  {
    // The spray: on each landing a fan of droplets arcs up and out from the foot of the fall.
    id: 'spray', sub: true, anchor: 'source', loop: false, maxParticles: 30,
    lifetime: [0.5, 0.65], speed: [1.2, 1.7], size: [0.09, 0.12], rate: 0, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2.2, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.4, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.1, 1.2], [0.25, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 6 },
  },
  beatLanding('spray_carrier', LAND_T, {
    size: 0.01, maxParticles: 3, collision: undefined, sizeOverLifetime: [[0, 1], [1, 1]],
    subEmitters: [{ trigger: 'death', emitter: 'spray' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Foam at the base: a steady bed of staggered puffs (two value layers), always there.
  landing('foam_back', [0.75, 0.85], { size: [0.32, 0.36], rate: 20, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 3 } }),
  landing('foam', [0.7, 0.8], { size: [0.24, 0.28], rate: 20, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 4 } }),
  {
    // Droplets hopping out of the foam: they ride down hidden, bounce off the ground and show on the way up.
    id: 'drops', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.75, 0.85], speed: [0.3, 0.6], size: [0.05, 0.065], rate: 9, bursts: [],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', ...DROP,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.2, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [landAt(0.75), 0], [landAt(0.75) + 0.02, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
];

/** Intro: the fall is there at once; the foam, droplets and mist hit the ground at once (thrown down at 8 m/s, ~0.115 s
 * to the ground), as in every frame of the loop. Outro: the fall keeps pouring to the end (only the beat and the base
 * layers stop), so the last frame is not empty. */
const FALL_CARRIERS = ['fall', 'fall_sheet'];
const intro: Emitter[] = emitters.filter((e) => FALL_CARRIERS.includes(e.id)).map((e): Emitter => ({ ...e, id: `${e.id}_in`, phase: 'intro' }));
const outro: Emitter[] = emitters.filter((e) => FALL_CARRIERS.includes(e.id)).map((e): Emitter => ({ ...e, id: `${e.id}_out`, phase: 'outro' }));
const SPLASH = ['mist', 'foam_back', 'foam', 'drops'];
const RUSH_FALL = 0.115;
const shiftLanding = (c: Emitter['sizeOverLifetime'], life: number): Emitter['sizeOverLifetime'] => {
  const d = landAt(life) - Math.round((RUSH_FALL / life) * 100) / 100;
  const pts = (c ?? []).map(([t, v]): [number, number] => [t === 0 ? 0 : Math.max(0.01, t - d), v]);
  return [...pts, [1, pts[pts.length - 1]![1]]];
};
const introSplash: Emitter[] = emitters
  .filter((e) => SPLASH.includes(e.id))
  .map((e): Emitter => {
    const life = typeof e.lifetime === 'number' ? e.lifetime : e.lifetime[0];
    const n = e.id === 'mist' ? 3 : Math.max(2, Math.round(e.rate * 0.4));
    return { ...e, id: `${e.id}_in`, phase: 'intro', velocity: [0, -8, 0], bursts: [{ time: 0, count: n }], sizeOverLifetime: shiftLanding(e.sizeOverLifetime, life) };
  });

const all = [...intro, ...introSplash, ...emitters, ...outro];
const allGradients: Record<string, Gradient> = Object.fromEntries(
  all.map((e) => [e.id, gradients[e.id.replace(/_(in|out)$/, '')] ?? hidden]),
);

export default defineEffect({
  id: 'environment_loop/waterfall',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: allGradients } },
  materials: {
    // The sheet: vertical value stripes cut into flat water bands (deep, mid, light, foam white); the distortion noise
    // scrolls down the cone, so the stripe edges ripple downward like falling water.
    flow: {
      nodes: [
        { node: 'distortion', strength: 0.035, scale: 0.6, scroll: [0, -1.4] },
        { node: 'ramp', input: 'luma', gradient: bandsAt([[0, W[1], 1], [0.3, W[2], 1], [0.57, W[3], 1], [0.85, W[4], 1]]) },
      ],
    },
    // The surge: the same stripes cut into lighter bands (mid, light, white), scrolling down faster: streaks.
    surge: {
      nodes: [
        { node: 'distortion', strength: 0.05, scale: 0.8, scroll: [0, -3.2] },
        { node: 'ramp', input: 'luma', gradient: bandsAt([[0, W[2], 1], [0.35, W[3], 1], [0.7, W[4], 1]]) },
      ],
    },
  },
  emitters: all.map((e) => ({ ...e, colorOverLifetime: allGradients[e.id]! })),
});
