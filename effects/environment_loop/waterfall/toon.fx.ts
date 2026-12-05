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
  sheet: bandsAt([[0, W[2], 1]]),
  shine: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
  ripples: bandsAt([[0, W[3], 1], [0.6, W[2], 1]]),
  foam_back: bandsAt([[0, W[2], 1]]),
  foam: bandsAt([[0, W[4], 1], [0.7, W[3], 1]]),
  drops: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
  mist: bandsAt([[0, W[3], 0.85], [0.6, W[3], 0.7]]),
};

/** A falling stream across the ledge (sphere flattened by its small radius; the width comes from `size`). */
const fall = (
  id: string, size: Emitter['size'], rate: number, spread: number, order: number, stretch = 0.06,
): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 80,
  lifetime: FALL, speed: 0, size, rate, bursts: [{ time: 0, count: 6 }],
  shape: { type: 'sphere', radius: spread }, space: 'world', ...DROP,
  colorOverLifetime: [],
  // Born small at the lip, so the stretched tail does not bulge up above the ledge.
  sizeOverLifetime: [[0, 0.25], [0.25, 1], [1, 1]],
  render: { mode: 'stretched', stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** Something that falls with the water, hidden until it lands, then pops on the ground. */
const landing = (id: string, life: Emitter['lifetime'], o: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>): Emitter => {
  const l = typeof life === 'number' ? life : life[0];
  const at = landAt(l);
  return {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: life, speed: 0, rate: 8, bursts: [],
    shape: { type: 'sphere', radius: 0.18 }, space: 'world', ...DROP,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [at, 0], [at + 0.08, 1.2], [at + 0.2, 1], [1, 0.6]],
    ...o,
  };
};

const emitters: Emitter[] = [
  {
    // Mist rising off the pool: faint, flat, alpha; sits behind everything.
    id: 'mist', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [1.3, 1.5], speed: 0, size: [0.4, 0.5], rate: 4, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, -0.75, 0], rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.8, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  },
  landing('ripples', [0.9, 1.0], {
    size: [0.6, 0.8], rate: 4, shape: { type: 'sphere', radius: 0.12 },
    sizeOverLifetime: [[0, 0], [landAt(0.9), 0], [landAt(0.9) + 0.02, 0.3], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  {
    // The lip: a flat ledge of water seen slightly from above (a horizontal disc reads as a thin lens), outline under
    // a pale top, where the sheet tips over. Renewed steadily, constant look.
    id: 'lip_back', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.12, speed: 0, size: 1.0, rate: 12, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'lip', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.12, speed: 0, size: 0.84, rate: 12, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
  fall('back', [0.42, 0.48], 70, 0.04, 0),
  fall('sheet', [0.3, 0.34], 70, 0.04, 1),
  fall('shine', [0.05, 0.07], 36, 0.12, 2, 0.12),
  landing('foam_back', [0.75, 0.85], { size: [0.3, 0.34], rate: 14, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 3 } }),
  landing('foam', [0.7, 0.8], { size: [0.23, 0.27], rate: 14, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 4 } }),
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
  .map((e): Emitter => e.id.startsWith('lip')
    ? { ...e, id: `${e.id}_in`, phase: 'intro' }
    : { ...e, id: `${e.id}_in`, phase: 'intro', velocity: [0, -4, 0], lifetime: RUSH });
/** Outro: the curtain keeps pouring to the end (only the splash layers stop), so the last frame is not empty. */
const outro: Emitter[] = emitters
  .filter((e) => CURTAIN.includes(e.id))
  .map((e): Emitter => ({ ...e, id: `${e.id}_out`, phase: 'outro' }));

const allGradients: Record<string, Gradient> = {
  ...gradients,
  ...Object.fromEntries([...intro, ...outro].map((e) => [e.id, gradients[e.id.replace(/_(in|out)$/, '')]!])),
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
  emitters: [...intro, ...emitters, ...outro].map((e) => ({ ...e, colorOverLifetime: allGradients[e.id]! })),
});
