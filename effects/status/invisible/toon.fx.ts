// status/invisible, toon (neutral; basic): a unit that has turned invisible. The body itself is never drawn: it is
// see-through, and only its rim shows. Proc (the unit vanishes): the rim (an upright oval round the unit) flashes thick
// and white with a ring snapping out round the middle and star glints flying off, then shimmers apart in hard noise
// chunks over a few frames (four copies with the same noise: the inner ones first, the dark outline last) down to the
// thin rim of the loop. Loop (the unit is hidden): a thin banded rim, a dark outline band outside a light band, with a
// light shimmer sliding along it and small star glints popping on it. Outro (the state ends): the rim breaks apart in
// hard chunks over a few frames and the effect ends on nothing. Neutral as a faint cool slate in hard value bands;
// near-white only in the flash and the glint centres. In a game the rim layers stand in for the unit's own fresnel.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral as a faint cool slate (orchestrator ruling, b018 round 2), dark to light: outline, mid body, light, core.
 * Only the core is near-white, and only in small amounts (the flash, glint centres); the bulk is outline and mid. */
const N = ['#222a36', '#5f6b7d', '#a6b0c0', '#c9d0db', '#f2f6fb'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const LOOP_END = 1.8;
const END = 2.4;
const PROC = 0.7;

/** The stand-in body: a flat quad turned 62 degrees round y, so the `disc` on it reads as an upright oval
 * (half as wide as tall) centred on the anchor; `size` is its height. */
const capsule = (size: number, material: string | undefined, life: number, time = 0, texture: 'disc' | 'ring_hard' = 'disc'): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  anchor: 'source', loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: life,
  rotation3d: [[0, 0], [62, 62], [0, 0]], shape: { type: 'point' }, space: 'local',
  render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture, blend: 'alpha', intensity: 1, cull: 'none', ...(material ? { material } : {}) },
});
const once = { loop: false, rate: 0 } as const;
/** A camera-facing hard ring that snaps out past full size. */
const ring = (id: string, phase: 'proc' | 'outro', time: number, life: number, size: number, colorOverLifetime: Gradient): Emitter => ({
  id, phase, anchor: 'source', ...once, bursts: [{ time, count: 1 }], maxParticles: 1, lifetime: life, speed: 0, size,
  shape: { type: 'point' }, space: 'local', sizeOverLifetime: [[0, 0.3], [0.35, 1.05], [1, 1.15]], colorOverLifetime,
  render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
});

/** The body's rim: hard oval rings on the stand-in quad, `ring_hard` at a few sizes so they nest into bands. */
const rim = (id: string, phase: 'proc' | 'loop' | 'outro', size: number, colorOverLifetime: Gradient, material: string | undefined, life: number, loop = false): Emitter =>
  ({ id, phase, colorOverLifetime, ...capsule(size, material, life, 0, 'ring_hard'), ...(loop ? { loop: true, maxParticles: 2 } : {}) }) as Emitter;

// Draw order (one order, back to front): proc ring, the rims (outline, mid, light, shimmer), glints, flying stars.
const emitters: Emitter[] = [
  // Proc: a ring snaps out round the middle as the unit vanishes, outline band behind; gone before the rim settles.
  ring('ring_outline', 'proc', 0.02, 0.24, 1.52, flat(N[0])),
  ring('ring', 'proc', 0.02, 0.24, 1.38, bandsAt([[0, N[2], 1], [0.4, N[1], 1]])),
  // Proc: the rim flashes wide (the loop's bands, a size step out, the crest near-white for a moment), then breaks
  // apart in hard noise chunks over a few frames (the inner copies first, the outline last) down to the loop rim.
  rim('flash_outline', 'proc', 1.74, flat(N[0]), 'vanish_late', 0.5),
  rim('flash_mid', 'proc', 1.68, flat(N[1]), 'vanish_mid', 0.5),
  rim('flash_crest', 'proc', 1.62, bandsAt([[0, N[4], 1], [0.12, N[3], 1], [0.35, N[2], 1]]), 'vanish', 0.5),
  rim('flash_inner', 'proc', 1.52, flat(N[1]), 'vanish', 0.5),
  rim('flash_inner_outline', 'proc', 1.44, flat(N[0]), 'vanish', 0.5),
  // Loop: the hidden body is a banded rim and nothing else: a dark outline, a mid band, a thin light crest with a
  // near-white shimmer sliding along it (scrolling noise at a fixed threshold), a mid band and a dark inner line. The
  // inside stays see-through. One particle per period, dies as the loop ends.
  rim('rim_outline', 'loop', 1.62, flat(N[0]), undefined, LOOP_END + 0.02, true),
  rim('rim_mid', 'loop', 1.56, flat(N[1]), undefined, LOOP_END + 0.02, true),
  rim('rim', 'loop', 1.5, flat(N[2]), undefined, LOOP_END + 0.02, true),
  rim('rim_inner', 'loop', 1.45, flat(N[2]), undefined, LOOP_END + 0.02, true),
  rim('rim_inner_outline', 'loop', 1.42, flat(N[1]), undefined, LOOP_END + 0.02, true),
  rim('shimmer_arc', 'loop', 1.47, flat(N[3]), 'shimmer_arc', LOOP_END + 0.02, true),
  rim('shimmer', 'loop', 1.47, flat(N[4]), 'shimmer', LOOP_END + 0.02, true),
  // Outro: the rim breaks apart in hard chunks over a few frames and is gone (the effect ends on nothing).
  rim('rim_out_outline', 'outro', 1.62, flat(N[0]), 'fade_late', 0.46),
  rim('rim_out_mid', 'outro', 1.56, flat(N[1]), 'fade', 0.42),
  rim('rim_out', 'outro', 1.5, bandsAt([[0, N[2], 1], [0.5, N[1], 1]]), 'fade', 0.42),
  rim('rim_out_inner', 'outro', 1.45, flat(N[2]), 'fade', 0.42),
  rim('rim_out_inner_outline', 'outro', 1.42, flat(N[1]), 'fade_late', 0.46),
  {
    // Loop: star glints pop on the contour: a white flick, then light, mid and outline slate.
    id: 'glints', phase: 'loop', anchor: 'source', loop: true, rate: 5, bursts: [], maxParticles: 5,
    lifetime: [0.3, 0.4], speed: 0, size: [0.17, 0.21], shape: { type: 'sphere', radius: 0.45 }, space: 'world',
    rotation: [-15, 15], sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.35, 1], [1, 0.2]],
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.2, N[2], 1], [0.5, N[1], 1], [0.8, N[0], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Proc: star glints fly off the vanishing body.
    id: 'stars', phase: 'proc', anchor: 'source', ...once, bursts: [{ time: 0.04, count: 8 }], maxParticles: 8,
    lifetime: [0.36, 0.46], speed: [1.6, 2.2], size: [0.15, 0.19], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    rotation: [-20, 20], gravity: -1, sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.5, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, N[3], 1], [0.25, N[2], 1], [0.6, N[1], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

/** Same noise for every copy of a body; only the dissolve threshold differs. Hard cut (edge 0): toon chunks. */
const vanishNoise = { node: 'noise' as const, scale: 1.2, scroll: [0, 0] as [number, number], octaves: 1 as const, seed: 7 };
const ghostNoise = { node: 'noise' as const, scale: 1.6, scroll: [0, -1.1] as [number, number], octaves: 1 as const, seed: 11 };
/** A broader bright arc that travels up the rim faster than the fine shimmer. */
const arcNoise = { node: 'noise' as const, scale: 0.5, scroll: [0, -1.8] as [number, number], octaves: 1 as const, seed: 23 };
const cut = (noise: typeof vanishNoise, from: number, to: number) => ({ nodes: [noise, { node: 'dissolve' as const, from, to, edge: 0, edgeColor: '#000000' }] });

export default defineEffect({
  id: 'status/invisible',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: PROC },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  materials: {
    vanish: cut(vanishNoise, 0.3, 1),
    vanish_mid: cut(vanishNoise, 0.1, 0.95),
    vanish_late: cut(vanishNoise, 0, 0.9),
    shimmer: cut(ghostNoise, 0.78, 0.78),
    shimmer_arc: cut(arcNoise, 0.66, 0.66),
    fade: cut(vanishNoise, 0, 1),
    fade_late: cut(vanishNoise, 0, 0.92),
  },
});
