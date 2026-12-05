// status/invisible, toon (neutral; basic): a unit that has turned invisible. Proc (the unit vanishes): a stand-in body
// silhouette (an upright oval) flashes white at its core and shimmers out in hard noise chunks (three copies with the same
// noise erode one after another: the pale core first, the mid band next, the dark outline band last, so every chunk
// keeps a dark edge), with a fat ring snapping out round the middle, lobed puffs thrown off the body and white star
// glints flying away. Loop (the unit is hidden): only its contour is left: a fat dashed oval line (outline, mid and a
// light centre band) whose dashes crawl upward (scrolling noise at a fixed threshold), short shimmer streaks rise along
// it and small star glints pop on its surface. Outro (the unit reappears): the silhouette chunks back in, mid band
// first, and pops away with a small ring. Neutral as a faint cool slate in hard value bands: dark outline, mid body,
// light, and a near-white core only in small amounts; nothing smooth. In a game the capsule layers stand in for the
// unit's own dissolve shader.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral as a faint cool slate (orchestrator ruling, b018 round 2), dark to light: outline, mid body, light, core.
 * Only the core is near-white, and only in small amounts (the flash, glint centres); the bulk is outline and mid. */
const N = ['#222a36', '#5f6b7d', '#a6b0c0', '#f2f6fb'] as const;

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
const capsule = (size: number, material: string, life: number, time = 0, texture: 'disc' | 'ring_hard' = 'disc'): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  anchor: 'source', loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: life,
  rotation3d: [[0, 0], [62, 62], [0, 0]], shape: { type: 'point' }, space: 'local',
  render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture, blend: 'alpha', intensity: 1, cull: 'none', material },
});
const once = { loop: false, rate: 0 } as const;
/** A camera-facing hard ring that snaps out past full size. */
const ring = (id: string, phase: 'proc' | 'outro', time: number, life: number, size: number, colorOverLifetime: Gradient): Emitter => ({
  id, phase, anchor: 'source', ...once, bursts: [{ time, count: 1 }], maxParticles: 1, lifetime: life, speed: 0, size,
  shape: { type: 'point' }, space: 'local', sizeOverLifetime: [[0, 0.3], [0.35, 1.05], [1, 1.15]], colorOverLifetime,
  render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
});

// Draw order (one order, back to front): puffs, ghost (outline, pale), the vanish capsule (outline, mid, core), the
// rings, streaks, glints, flying stars.
const emitters: Emitter[] = [
  {
    // Proc: lobed puffs thrown off the body as it vanishes: mid slate, then the outline slate; behind everything.
    id: 'puffs', phase: 'proc', anchor: 'source', ...once, bursts: [{ time: 0.06, count: 7 }], maxParticles: 7,
    lifetime: [0.42, 0.52], speed: [0.9, 1.3], size: [0.28, 0.36], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.4, 0],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.5, 1], [1, 0.25]],
    colorOverLifetime: bandsAt([[0, N[2], 1], [0.3, N[1], 1], [0.7, N[0], 0.9]]),
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Loop ghost: only the contour of the hidden body is left, broken into dashes that crawl upward (scrolling noise at
  // a fixed threshold). Five concentric hard rings cut by the same noise make one fat banded line: outline, mid, a
  // light centre line, mid, outline. One particle per period.
  ...([['ghost_outer', 1.74, 0], ['ghost_inner', 1.26, 0], ['ghost_mid_out', 1.62, 1], ['ghost_mid_in', 1.38, 1], ['ghost', 1.5, 2]] as const).map(
    ([id, size, c]) => ({ id, phase: 'loop', colorOverLifetime: flat(N[c]), ...capsule(size, 'ghost', LOOP_END + 0.02, 0, 'ring_hard'), loop: true, maxParticles: 2 }) as Emitter,
  ),
  // Proc: the body flashes and shimmers out; the small white core erodes first, the mid band next, the outline last.
  { id: 'vanish_outline', phase: 'proc', colorOverLifetime: flat(N[0]), ...capsule(1.66, 'vanish_late', 0.5) } as Emitter,
  { id: 'vanish_mid', phase: 'proc', colorOverLifetime: bandsAt([[0, N[2], 1], [0.15, N[1], 1]]), ...capsule(1.5, 'vanish_mid', 0.5) } as Emitter,
  { id: 'vanish_core', phase: 'proc', colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.12, N[3], 1], [0.3, N[2], 1]]), ...capsule(0.95, 'vanish', 0.5) } as Emitter,
  // Outro: the body chunks back in (dissolve runs backwards), then pops away.
  { id: 'appear_outline', phase: 'outro', colorOverLifetime: flat(N[0]), ...capsule(1.56, 'appear_wide', 0.42, 0.04) } as Emitter,
  { id: 'appear', phase: 'outro', colorOverLifetime: bandsAt([[0, N[1], 1], [0.6, N[2], 1]]), ...capsule(1.42, 'appear', 0.42, 0.04) } as Emitter,
  // Proc: a fat ring snaps out round the middle, outline band behind; gone before the capsule.
  ring('ring_outline', 'proc', 0.02, 0.3, 1.52, flat(N[0])),
  ring('ring', 'proc', 0.02, 0.3, 1.38, bandsAt([[0, N[2], 1], [0.55, N[1], 1]])),
  // Outro: a small ring as the body pops back, outline band behind.
  ring('ring_back_outline', 'outro', 0.42, 0.16, 1.22, flat(N[0])),
  ring('ring_back', 'outro', 0.42, 0.16, 1.1, bandsAt([[0, N[2], 1], [0.5, N[1], 1]])),
  {
    // Loop: bold shimmer streaks rising inside the contour: light head, mid, outline tail.
    id: 'streaks', phase: 'loop', anchor: 'source', loop: true, rate: 10, bursts: [], maxParticles: 8,
    lifetime: [0.4, 0.5], speed: 0, size: [0.26, 0.32], shape: { type: 'sphere', radius: 0.38 }, space: 'world',
    velocity: [0, 0.7, 0],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.35, 1], [1, 0.2]],
    colorOverLifetime: bandsAt([[0, N[2], 1], [0.4, N[1], 1], [0.75, N[0], 1]]),
    render: { mode: 'stretched', stretch: 0.14, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Loop: star glints pop on the contour: a white flick, then light, mid and outline slate.
    id: 'glints', phase: 'loop', anchor: 'source', loop: true, rate: 5, bursts: [], maxParticles: 5,
    lifetime: [0.3, 0.4], speed: 0, size: [0.17, 0.21], shape: { type: 'sphere', radius: 0.45 }, space: 'world',
    rotation: [-15, 15], sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.35, 1], [1, 0.2]],
    colorOverLifetime: bandsAt([[0, N[3], 1], [0.2, N[2], 1], [0.5, N[1], 1], [0.8, N[0], 1]]),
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
const ghostNoise = { node: 'noise' as const, scale: 1.6, scroll: [0, -0.5] as [number, number], octaves: 1 as const, seed: 11 };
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
    ghost: cut(ghostNoise, 0.5, 0.5),
    appear: cut(vanishNoise, 0.9, 0.05),
    appear_wide: cut(vanishNoise, 0.85, 0),
  },
});
