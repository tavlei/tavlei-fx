// impact/blunt, realistic (basic): a heavy thud of a club or fist. The weight is in the dust, not the light: a dull
// warm pop (never white-hot for long), then a low dome of dust thrown up and rolling out along the ground from two
// generated smoke puffs (Kandinsky 6 Lite video -> 4x4 flipbooks, textures/flipbooks/k6lite/smoke_puff_s21.png and
// smoke_puff_s22.png, played untinted over a ragged layer in the element's dust colour), a spray of fine grit, a few heavy chunks that arc out under gravity and
// bounce to rest, only a handful of short sparks, and a faint haze that hangs after. Low and wide, the opposite of a
// spark burst; no rings. `neutral` swaps the warm tint for cool slate blues and adds a few more clean blue-white sparks. Numbers are art, tuned by
// eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Look = {
  /** taxonomy/element.yaml ramp, dark to light. */
  ramp: readonly [string, string, string, string, string];
  /** Dust greys, dark to light (lower saturation than the ramp). */
  dust: readonly [string, string, string, string];
  /** Spark cooling, hot to cold. */
  hot: readonly [string, string, string, string];
  /** Chunk colour: a mid-dark that reads against the dust without turning into a black coin. */
  chunk: string;
  /** Alpha of the extra clean sparks: neutral's look is clean sparks, so it shows more of them; physical none. */
  clean: number;
};
const PHYSICAL: Look = {
  // white-hot core and amber pop over a mid grey-brown dust (warm but muted, so the hit stays the brightest thing)
  ramp: ['#2e1a10', '#6e3c20', '#c4702e', '#f4b866', '#fff4e0'],
  dust: ['#3e3029', '#5e4c40', '#806c5c', '#a08c7a'],
  hot: ['#fff4e0', '#f6c27a', '#d0702c', '#8a3a14'],
  chunk: '#2a1810',
  clean: 0,
};
const NEUTRAL: Look = {
  // a definite cool blue: blue-white core and sparks, steel-blue body, blue dust with dark blue edges
  ramp: ['#14223a', '#2e5080', '#5a8cc8', '#a8ccf4', '#f0f8ff'],
  dust: ['#1c2c48', '#34527e', '#5a80b4', '#8eaed6'],
  hot: ['#f0f8ff', '#b4d4f8', '#5a8cc8', '#2e5080'],
  chunk: '#142038',
  clean: 1,
};
const PUFF_A = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
const PUFF_B = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
const one = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

type Motion = Pick<Emitter, 'lifetime' | 'size' | 'rotation' | 'bursts' | 'velocity' | 'gravity' | 'sizeOverLifetime'>;
/** A dust billow: the flipbook played untinted (the atlas carries its colour; `alpha` keys only) over a ragged soft
 * body in the element's dust colour (`body`) that moves with it, so the dust has a darker coloured mass under its pale
 * billows and reads on a light ground too. Both use a point shape and no random speed, so they stay together. */
const dusty = (id: string, file: { file: string }, m: Motion, alpha: [number, number][], body: Gradient): Emitter[] => {
  const base = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: 1, speed: 0, shape: { type: 'point' as const }, space: 'world' as const, ...m };
  return [
    { ...base, id: `${id}_body`, size: (m.size as number) * 1.15, colorOverLifetime: body,
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' } },
    { ...base, id, colorOverLifetime: alpha.map(([t, a]) => ({ t, color: '#ffffff', a })),
      textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
      render: { mode: 'billboard', texture: file, blend: 'alpha', intensity: 1, material: 'clip' } },
  ];
};

const build = ({ ramp: P, dust: D, hot: H, chunk: CHUNK, clean: C }: Look): Emitter[] => [
  {
    // Haze: faint ragged dust hanging low over the spot after the rest has settled; the last thing to go.
    id: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [1.2, 1.45], speed: [0.05, 0.12], size: [1.0, 1.25], bursts: [{ time: 0.12, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0.08, 0.14, 0],
    colorOverLifetime: g([0, D[1], 0], [0.25, D[1], 0.2], [0.65, D[0], 0.12], [1, D[0], 0]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  // Roll: dust shoved out low along the ground all round, slower and lower than the main puff (five fixed headings).
  ...[0, 1, 2, 3, 4].flatMap((i) => {
    const a = (i / 5) * 2 * Math.PI + 0.4, v = 0.55 + 0.06 * i;
    return dusty(`roll_${i}`, PUFF_B, {
      lifetime: 1.0 + 0.04 * i, size: 0.75 + 0.05 * i, rotation: -30 + 15 * i, bursts: [{ time: 0.03, count: 1 }],
      velocity: [Math.cos(a) * v, 0.08, Math.sin(a) * v * 0.6], gravity: 0.1,
      sizeOverLifetime: [[0, 0.35], [0.3, 0.85], [1, 1.2]],
    }, [[0, 0.16], [0.3, 0.08], [0.6, 0.03], [1, 0]], g([0, D[2], 0.95], [0.3, D[1], 0.85], [0.6, D[1], 0.5], [1, D[0], 0]));
  }),
  // Puff: the main body, a low dome of dust thrown up by the blow, slowing as it billows; its body is lit warm by
  // the hit for its first moment.
  ...dusty('puff', PUFF_A, {
    lifetime: 1.2, size: 1.35, rotation: 8, bursts: [{ time: 0, count: 1 }], velocity: [0.05, 0.22, 0], gravity: 0.15,
    sizeOverLifetime: [[0, 0.3], [0.2, 0.8], [1, 1.15]],
  }, [[0, 0.18], [0.12, 0.16], [0.35, 0.08], [0.65, 0.03], [1, 0]], g([0, P[2], 0.7], [0.12, D[2], 0.95], [0.35, D[1], 0.85], [0.65, D[1], 0.5], [1, D[0], 0])),
  {
    // Grit: a fine spray of dirt thrown up out of the puff, falling back fast.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    lifetime: [0.4, 0.65], speed: [0.8, 1.6], size: [0.02, 0.035], bursts: [{ time: 0.01, count: 14 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.9, lifetimeLoss: 0.6 },
    colorOverLifetime: g([0, D[1], 1], [0.8, D[0], 1], [1, D[0], 0]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Chunks: a few heavy pieces knocked loose, arcing out at ~45 degrees and bouncing to rest before they fade.
    id: 'chunks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.85, 1.1], speed: [1.8, 2.6], size: [0.09, 0.13], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.8, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.65, lifetimeLoss: 0.05 },
    colorOverLifetime: g([0, P[2], 1], [0.08, CHUNK, 1], [0.85, CHUNK, 1], [1, CHUNK, 0]),
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Thud: a dull warm pop of light, wide and low-value, cooling over three frames.
    id: 'thud', phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: 0.2, size: 0.7, rotation: 25,
    colorOverLifetime: g([0, P[3], 0.8], [0.35, P[2], 0.35], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.1, material: 'dust_breakup' },
  },
  {
    // Sparks: only a handful of short ones; this is a blunt hit, not a blade.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.16, 0.28], speed: [1.8, 3], size: [0.026, 0.034], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, H[0], 1], [0.3, H[1], 1], [0.7, H[2], 0.9], [1, H[3], 0]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
  },
  {
    // Clean sparks: a few more short white streaks, shown only where the element asks for clean sparks (neutral).
    id: 'clean', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.16, 0.28], speed: [2, 3.2], size: [0.026, 0.034], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, H[0], C], [0.3, H[1], C], [0.7, H[2], 0.9 * C], [1, H[3], 0]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
  },
  {
    // Blaze: the flash itself, a few small ragged hot blobs scattered off the contact (never one round disc).
    id: 'blaze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.09, 0.15], speed: [0.3, 0.8], size: [0.18, 0.32], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    colorOverLifetime: g([0, P[4], 1], [0.35, P[3], 0.85], [0.7, P[2], 0.4], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'dust_breakup', order: 1 },
  },
  {
    // Core: a small hot point at the contact, the brightest thing, gone in two frames.
    id: 'core', phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: 0.1, size: 0.22,
    colorOverLifetime: g([0, P[4], 1], [0.45, P[3], 0.5], [1, P[2], 0]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
  },
];

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/blunt',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'hold', start: 0.12, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(PHYSICAL),
  materials: {
    // recolor: its own elements keep the clip's colour (tinted by the gradients); others map its brightness onto their ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    // warped uvs break the round sprite into a ragged wisp; no ramp, so the element's gradient keeps its tint
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.15, scale: 1.2, scroll: [0.02, 0.05] },
        { node: 'soft', distance: 0.15 },
      ],
    },
  },
  lights: [{ id: 'thud', anchor: 'target', phase: 'impact', color: '#e8d4bc', intensity: [[0, 2.5], [0.5, 0.8], [1, 0]], range: 2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 18, seconds: 0.18 }], hitstop: { seconds: 0.06 } },
});
