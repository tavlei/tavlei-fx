// status/poison, toon (poison, neutral): a poisoned unit. Loop: a steady cap of lobed mist puffs hangs round the body,
// each puff three flat bands (dark outline, mid body, light highlight) so the lightest value sits inside every lobe;
// outlined bubble rings rise through it and pop, and short drips fall off the body. Proc (poison applied): a hard ring
// steps out and thins away over a few frames while outlined puffs pop out round the body with a one-frame pale first
// band and stars spit out. Outro: the mist thins out and a few last puffs ride off. Alpha-blended flat bands throughout,
// so it reads on light and dark backgrounds. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** [outline, body, highlight, light, flash]: dark to light. */
type Palette = readonly [string, string, string, string, string];
const PALETTES: Record<string, Palette> = {
  // taxonomy/element.yaml poison ramp, the outline band lifted off near-black so it never reads as dirt.
  poison: ['#2a5210', '#4f9018', '#94d424', '#d8f26a', '#fafde0'],
  // Cool slate, not pure grey: a dark outline, a mid body and a thin near-white core.
  neutral: ['#283246', '#56688a', '#8ea4c8', '#cfdcf0', '#f6f9ff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' },
  space: 'world', colorOverLifetime: [], ...o,
});
const sprite = (texture: 'puff' | 'ring_hard' | 'star' | 'disc', order = 0): Emitter['render'] =>
  ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });

/** One banded puff layer: the body spawns (on birth) an outline puff under it and a highlight puff over it with the
 * same spawn point, motion, life and size curve, so the three stay concentric. Fixed life and size on purpose. */
const puffs = (id: string, o: Partial<Emitter>, size: number, curve: [number, number][], order = 0): Emitter[] => {
  const motion = { velocity: o.velocity, gravity: o.gravity, lifetime: o.lifetime! };
  return [
    em({ id: `${id}_outline`, sub: true, size: size * 1.18, maxParticles: o.maxParticles, bursts: [{ time: 0, count: 1 }],
      ...motion, sizeOverLifetime: curve, render: sprite('puff', order - 1) }),
    em({ id, phase: o.phase!, size, ...o, sizeOverLifetime: curve, render: sprite('puff', order),
      subEmitters: [{ trigger: 'birth', emitter: `${id}_outline` }, { trigger: 'birth', emitter: `${id}_hi` }] } as Emitter),
    em({ id: `${id}_hi`, sub: true, size: size * 0.52, maxParticles: o.maxParticles, bursts: [{ time: 0, count: 1 }],
      ...motion, sizeOverLifetime: curve, render: sprite('puff', order + 1) }),
  ];
};

const MIST_CURVE: [number, number][] = [[0, 0], [0.12, 1.12], [0.25, 1], [0.75, 1.05], [1, 0]];

const emitters: Emitter[] = [
  // Mist: steady stream of banded puffs, a big slow layer and a smaller one in front, renewed often with fixed lives
  // so the cap keeps one size and shape; a prewarm burst so it is full from the first frame.
  ...puffs('mist', { phase: 'loop', loop: true, lifetime: 1.3, rate: 6, maxParticles: 12,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.42 }, velocity: [0, 0.28, 0] }, 0.46, MIST_CURVE),
  ...puffs('mist_small', { phase: 'loop', loop: true, lifetime: 1.0, rate: 6, maxParticles: 10,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.36 }, velocity: [0, 0.4, 0] }, 0.3, MIST_CURVE, 3),
  // Bubbles: light rings on a dark ring a size up (born with it, same path): they rise and swell, then pop.
  em({ id: 'bubbles_back', sub: true, lifetime: 0.9, size: 0.3, maxParticles: 8, bursts: [{ time: 0, count: 1 }],
    velocity: [0, 0.75, 0], sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.8, 1.1], [0.9, 1.4], [1, 0]],
    render: sprite('ring_hard', 5) }),
  em({ id: 'bubbles', phase: 'loop', loop: true, lifetime: 0.9, size: 0.26, rate: 3.5, maxParticles: 8,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 0.75, 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.8, 1.1], [0.9, 1.4], [1, 0]],
    subEmitters: [{ trigger: 'birth', emitter: 'bubbles_back' }], render: sprite('ring_hard', 6) }),
  // Drips: short teardrops that slide off the body and shrink away before they get far.
  em({ id: 'drips', phase: 'loop', loop: true, lifetime: 0.4, size: 0.1, rate: 2.5, maxParticles: 4,
    shape: { type: 'sphere', radius: 0.3 }, velocity: [0, -0.3, 0], gravity: 2,
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 } }),
  // Outro: the last puffs ride up and off.
  ...puffs('outro_puff', { phase: 'outro', lifetime: 0.55, maxParticles: 6, bursts: [{ time: 0.02, count: 5 }],
    shape: { type: 'sphere', radius: 0.32 }, velocity: [0, 0.7, 0] }, 0.38, [[0, 0.9], [0.4, 1.05], [1, 0]]),
  // Proc: a hard ring steps out over a dark ring a size up; both thin away over the next few frames.
  em({ id: 'proc_ring_back', phase: 'proc', lifetime: 0.55, size: 1.95, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    space: 'local', sizeOverLifetime: [[0, 0.3], [0.22, 1.08], [0.6, 1.2], [1, 1.28]], render: sprite('ring_hard', -3) }),
  em({ id: 'proc_ring', phase: 'proc', lifetime: 0.55, size: 1.8, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    space: 'local', sizeOverLifetime: [[0, 0.3], [0.22, 1.08], [0.6, 1.2], [1, 1.28]], render: sprite('ring_hard', -2) }),
  // Proc: banded puffs pop out round the body, the first band pale.
  ...puffs('proc_puff', { phase: 'proc', lifetime: 0.6, maxParticles: 8, bursts: [{ time: 0, count: 7 }],
    shape: { type: 'sphere', radius: 0.36 }, velocity: [0, 0.3, 0] }, 0.44,
  [[0, 0.3], [0.12, 1.25], [0.3, 1], [0.8, 1], [1, 0]], 1),
  em({ id: 'proc_sparks', phase: 'proc', lifetime: [0.3, 0.4], speed: [2, 3], size: [0.11, 0.15], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.2 }, gravity: 3, rotation: [-15, 15],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]], render: sprite('star', 8) }),
];

const gradients = (p: Palette): Record<string, Gradient> => {
  const [outline, body, hi, light, flash] = p;
  const g: Record<string, Gradient> = {
    mist_outline: bandsAt([[0, outline, 1]]),
    mist: bandsAt([[0, body, 1]]),
    mist_hi: bandsAt([[0, hi, 1], [0.55, body, 1]]),
    mist_small_outline: bandsAt([[0, outline, 1]]),
    mist_small: bandsAt([[0, hi, 1]]),
    mist_small_hi: bandsAt([[0, light, 1], [0.6, hi, 1]]),
    bubbles_back: bandsAt([[0, outline, 1]]),
    bubbles: bandsAt([[0, hi, 1], [0.5, light, 1]]),
    drips: bandsAt([[0, light, 1], [0.5, hi, 1]]),
    outro_puff_outline: bandsAt([[0, outline, 1]]),
    outro_puff: bandsAt([[0, body, 1]]),
    outro_puff_hi: bandsAt([[0, hi, 1]]),
    // Ring thins by alpha steps over its last frames (never in one frame).
    proc_ring_back: bandsAt([[0, outline, 1], [0.6, outline, 0.6], [0.82, outline, 0.25]]),
    proc_ring: bandsAt([[0, light, 1], [0.4, hi, 1], [0.6, hi, 0.5], [0.82, hi, 0.15]]),
    proc_puff_outline: bandsAt([[0, outline, 1]]),
    proc_puff: bandsAt([[0, light, 1], [0.15, body, 1]]),
    proc_puff_hi: bandsAt([[0, flash, 1], [0.15, light, 1], [0.5, hi, 1]]),
    proc_sparks: bandsAt([[0, flash, 1], [0.5, light, 1], [0.8, hi, 1]]),
  };
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: gradients(p) }]));
const BASE = ELEMENTS.poison!.gradients;

export default defineEffect({
  id: 'status/poison',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
