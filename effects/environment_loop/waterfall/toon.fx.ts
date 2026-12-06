// environment_loop/waterfall, toon (water; idle): a small waterfall pouring from a ledge at the placement point to the
// ground about 1 m below. A flat lip of water (a horizontal disc, outline under a pale top) marks the ledge; the wide
// falling sheet is three flat bands of stretched discs (deep blue back, mid blue body, pale streaks running down), so
// it reads as banded water on dark and light backgrounds; at the bottom, a steady bed of foam puffs and small ripple
// rings pops where the water lands, droplets hop out, and a little mist hangs. Foam, ripples and droplets start with
// the falling water and stay hidden until they reach the ground (collision stops them there), so no sub-emitter is
// needed. Every loop layer is a steady stream, so the loop has no seam. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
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

const INTRO = 0.5;
const LOOP_END = 3.7;
const END = 4.3;
/** Seconds to fall from the ledge (y 1) to the ground (y 0) with the start speed and gravity below. */
const FALL = 0.36;
const DROP = { velocity: [0, -1, 0] as [number, number, number], gravity: 9.8 };
/** Hidden while falling, popping up at the ground: share of life spent falling for a given lifetime. */
const landAt = (life: number) => Math.round((FALL / life) * 100) / 100;

const gradients: Record<string, Gradient> = {
  lip_back: bandsAt([[0, W[1], 1]]),
  lip: bandsAt([[0, W[3], 1]]),
  back: bandsAt([[0, W[1], 1]]),
  sheet: bandsAt([[0, '#ffffff', 1]]),
  shine: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
  ripples: bandsAt([[0, W[3], 1], [0.6, W[2], 1]]),
  foam_back: bandsAt([[0, W[2], 1]]),
  foam: bandsAt([[0, W[4], 1], [0.7, W[3], 1]]),
  wave_back: bandsAt([[0, W[3], 1]]),
  wave: bandsAt([[0, W[4], 1]]),
  splash_back: bandsAt([[0, W[2], 1]]),
  splash: bandsAt([[0, W[4], 1], [0.9, W[3], 1]]),
  splash_ring: bandsAt([[0, W[4], 1], [0.9, W[3], 1], [0.95, W[2], 1]]),
  drops: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
  mist: bandsAt([[0, W[3], 0.85], [0.6, W[3], 0.7]]),
};

/** The curtain: an open cone hanging from the lip (flipped, so it runs down from y 0 at the source), its top edge flat
 * at the lip and a little wider at the bottom, so it reads as water pouring over an edge. Only the near side draws. A
 * steady stream of short lives keeps it on screen every frame with no seam. */
/** Plain white, full alpha (textures/toon/solid.png): the curtain's colour comes from its gradient or material. */
const SOLID = { file: 'textures/toon/solid.png' } as const;
/** Irregular vertical value stripes (textures/toon/stripes.png), cut into water bands by the `flow` material. */
const STRIPES = { file: 'textures/toon/stripes.png' } as const;
const curtainMesh = (top: number, bottom: number) =>
  ({ procedural: 'cone' as const, radiusBottom: top, radiusTop: bottom, height: 1, segments: 32 });
const curtain = (id: string, top: number, bottom: number, order: number, material?: string): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
  lifetime: 0.2, speed: 0, size: 1, rate: 8, bursts: [{ time: 0, count: 1 }],
  rotation3d: [[180, 180], [0, 0], [0, 0]],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  render: { mode: 'mesh', mesh: curtainMesh(top, bottom), texture: material ? STRIPES : SOLID, blend: 'alpha', intensity: 1, order, ...(material ? { material } : {}) },
});

/** Falling streaks over the curtain: born hidden at the lip (so the stretched tail never pokes above it), then long
 * pale dashes racing down. */
const fall = (
  id: string, size: Emitter['size'], rate: number, spread: number, order: number, stretch: number,
): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 80,
  lifetime: FALL, speed: 0, size, rate, bursts: [{ time: 0, count: 6 }],
  shape: { type: 'cone', angle: 0, radius: spread }, space: 'world', ...DROP,
  colorOverLifetime: [],
  sizeOverLifetime: [[0, 0], [0.5, 0], [0.52, 1], [1, 1]],
  render: { mode: 'stretched', stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** Something that falls with the water, hidden until it lands, then pops on the ground. */
const landing = (id: string, life: Emitter['lifetime'], o: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>): Emitter => {
  const l = typeof life === 'number' ? life : life[0];
  const at = landAt(l);
  return {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: life, speed: 0, rate: 8, bursts: [],
    shape: { type: 'sphere', radius: 0.28 }, space: 'world', ...DROP,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [at, 0], [at + 0.08, 1.2], [at + 0.2, 1], [1, 0.6]],
    ...o,
  };
};

/** Seconds between wave bands; divides the loop period (3.2 s), so the beat has no seam. */
const BEAT = 0.8;
/** Wave bands and splashes fall at this steady speed (no gravity), so a splash lands exactly when its band does. */
const WAVE_V = 1.05;
const WAVE_LIFE = 1.2;
/** Share of the splash life spent falling unseen. */
const BEAT_LAND = Math.round((1 / WAVE_V / WAVE_LIFE) * 100) / 100;
const wave = (id: string, height: number, color: string, order: number, r: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
  lifetime: 1 / WAVE_V, speed: 0, size: 1, rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [0, -WAVE_V, 0],
  colorOverLifetime: bandsAt([[0, color, 1]]),
  sizeOverLifetime: [[0, 0], [0.1, 0], [0.11, 1], [1, 1]],
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: r, radiusTop: r - 0.004, height, segments: 32 }, texture: SOLID, blend: 'alpha', intensity: 1, order },
});
const beatLanding = (id: string, o: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
  lifetime: WAVE_LIFE, speed: 0, rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [0, -WAVE_V, 0],
  collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
  colorOverLifetime: [],
  sizeOverLifetime: [[0, 0], [BEAT_LAND, 0], [BEAT_LAND + 0.03, 1.35], [BEAT_LAND + 0.08, 1], [0.92, 0.5], [1, 0]],
  ...o,
});

const emitters: Emitter[] = [
  // Mist hanging over the pool: rides down hidden with the water, then swells slowly at the base; behind everything.
  landing('mist', [1.3, 1.5], {
    size: [0.42, 0.52], rate: 4, bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, maxParticles: 10,
    sizeOverLifetime: [[0, 0], [landAt(1.3), 0], [landAt(1.3) + 0.06, 0.5], [0.8, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  landing('ripples', [0.9, 1.0], {
    size: [0.6, 0.8], rate: 4, shape: { type: 'sphere', radius: 0.12 },
    sizeOverLifetime: [[0, 0], [landAt(0.9), 0], [landAt(0.9) + 0.02, 0.3], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  {
    // The lip: a flat ledge of water seen slightly from above (a horizontal disc reads as a thin lens), outline under
    // a pale top, where the sheet tips over. Renewed steadily, constant look.
    id: 'lip_back', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.12, speed: 0, size: 1.4, rate: 12, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'lip', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.12, speed: 0, size: 1.22, rate: 12, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
  curtain('back', 0.33, 0.37, 0),
  curtain('sheet', 0.3, 0.335, 1, 'flow'),
  fall('shine', [0.045, 0.06], 60, 0.27, 3, 0.08),
  // The beat: every BEAT s a pale wave band slides down the curtain (a short ring of the cone, white over light blue)
  // and lands with a splash pop and a ripple at the base, on the same frame.
  wave('wave_back', 0.12, W[3], 2, 0.318),
  wave('wave', 0.06, W[4], 3, 0.324),
  beatLanding('splash_back', { size: 0.62, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 5 } }),
  beatLanding('splash', { size: 0.46, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 6 } }),
  beatLanding('splash_ring', {
    size: 1.0, sizeOverLifetime: [[0, 0], [BEAT_LAND, 0], [BEAT_LAND + 0.02, 0.5], [0.9, 1.2], [1, 1.25]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  }),
  landing('foam_back', [0.75, 0.85], { size: [0.32, 0.36], rate: 18, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 3 } }),
  landing('foam', [0.7, 0.8], { size: [0.24, 0.28], rate: 18, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 4 } }),
  {
    // Droplets hopping out of the splash: they ride down hidden, bounce off the ground and show on the way up.
    id: 'drops', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.75, 0.85], speed: [0.3, 0.6], size: [0.05, 0.065], rate: 9, bursts: [],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', ...DROP,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.2, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [landAt(0.75), 0], [landAt(0.75) + 0.02, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
];

const CURTAIN = ['lip_back', 'lip', 'back', 'sheet', 'shine'];
/** Intro: the first rush comes over the ledge fast (4 m/s down, ~0.2 s to the ground), so the curtain is whole almost
 * at once. */
const RUSH = 0.2;
const intro: Emitter[] = emitters
  .filter((e) => CURTAIN.includes(e.id))
  .map((e): Emitter => e.id.startsWith('lip') || e.render.mode === 'mesh'
    ? { ...e, id: `${e.id}_in`, phase: 'intro' }
    : { ...e, id: `${e.id}_in`, phase: 'intro', velocity: [0, -4, 0], lifetime: RUSH });
/** Intro splash: the first water hits the ground at once (thrown down at 8 m/s, ~0.115 s to the ground), so the foam,
 * ripples and mist are there from the first frame, as in every frame of the loop. */
const SPLASH = ['mist', 'ripples', 'foam_back', 'foam', 'drops'];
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
    const n = Math.max(2, Math.round(e.rate * 0.4));
    return e.id === 'mist'
      ? { ...e, id: `${e.id}_in`, phase: 'intro', velocity: [0, -8, 0], bursts: [{ time: 0, count: 3 }], sizeOverLifetime: shiftLanding(e.sizeOverLifetime, life) }
      : { ...e, id: `${e.id}_in`, phase: 'intro', velocity: [0, -8, 0], bursts: [{ time: 0, count: n }],
        sizeOverLifetime: shiftLanding(e.sizeOverLifetime, life) };
  });
/** Outro: the curtain keeps pouring to the end (only the splash layers stop), so the last frame is not empty. */
const outro: Emitter[] = emitters
  .filter((e) => CURTAIN.includes(e.id))
  .map((e): Emitter => ({ ...e, id: `${e.id}_out`, phase: 'outro' }));

const allGradients: Record<string, Gradient> = {
  ...gradients,
  ...Object.fromEntries([...intro, ...introSplash, ...outro].map((e) => [e.id, gradients[e.id.replace(/_(in|out)$/, '')]!])),
};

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
  },
  emitters: [...intro, ...introSplash, ...emitters, ...outro].map((e) => ({ ...e, colorOverLifetime: allGradients[e.id]! })),
});
