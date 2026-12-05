// status/weaken, toon, neutral: an armour-down debuff on a unit. Proc (start): an intact triangular shield mark pops in on
// the chest and breaks: a white flash of its face, and flat triangular shards drop off it and tumble to the ground.
// Loop: the mark stays, cracked and askew (mid-grey frame under a light band, a thick jagged red crack (in through the top edge, two side branches) with a light-red core
// across it, the brightest thing in the hold), red down-pointing triangles slide down past the body (the stat-down
// arrows), and twice a second the crack throbs: a red triangle outline sags out of the mark and drops away (the weight
// pulling it down) while a flat red jagged tint snaps behind. Outro: a stepped dissolve: the crack goes out, the outer
// frame breaks off in shards, then the inner band, until the last chips fall. Basic tier: small, low saturation. Light-background read:
// alpha-blended flat bands, a mid-grey frame band and mid-value reds (no near-black, no additive layer).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const P = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** The debuff accent (the catalog cell asks for red arrows), muted for the basic tier: light, mid, deep. */
const RED = ['#e07a6c', '#c24a3e', '#8f342c'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Light-red crack core band. */
const CORE = '#f6b2a6';
/** Mark circumradius (m). */
const M = 0.5;
/** Stand a flat 3-segment ring up facing the camera with one corner pointing down (`tilt` degrees askew). */
const down = (tilt = 0): [number, number, number] => [90, -90 + tilt, 0];
/** A flat triangle band (inner..outer as fractions of `r`). */
const tri = (inner: number, outer: number, r = M) =>
  ({ mode: 'mesh', mesh: { procedural: 'ring', inner: r * inner, outer: r * outer, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' }) as const;

const T0 = 0.2;
const LOOP_END = 1.8;
const END = 2.4;
const TILT = 9;
/** Loop layers: short overlapping particles whose linear fades sum to a constant (steady mark, clean stop). */
const PERIOD = 0.25;
const LIFE = 0.3;
const FADE = (LIFE - PERIOD) / LIFE;
const steady = (color: string, a = 1): Gradient => [
  { t: 0, color, a: 0 }, { t: FADE, color, a }, { t: 1 - FADE, color, a }, { t: 1, color, a: 0 },
];

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', ...o,
});
const flatMesh = { textureSheet: FLAT };
const loopLayer = { phase: 'loop' as const, loop: true, lifetime: LIFE, rate: 1 / PERIOD, bursts: [] };
/** Crack arm: a thin hard bar (flat sheet cell, square ends) from the middle of the mark out towards `angle` degrees (a disc stretched along a
 * tiny drift the other way: the quad trails its drift, length = size + drift x stretch). Two near-opposite arms of
 * unequal length make one crooked line that enters at the top edge and stops short of the lower-left edge. */
const crack = (id: string, angle: number, length: number, o: Partial<Emitter>, w = 0.09, order = 1): Emitter => {
  const k = 0.01, rad = ((angle + 180) * Math.PI) / 180;
  return em({
    id, lifetime: LIFE, size: w, velocity: [k * Math.cos(rad), k * Math.sin(rad), 0], colorOverLifetime: [], ...flatMesh,
    render: { mode: 'stretched', stretch: (length - w) / k, texture: 'disc', blend: 'alpha', intensity: 1, order }, ...o,
  });
};
/** The crack's light core: a thinner capsule over the same arm, a little shorter. */
const crackCore = (id: string, angle: number, length: number, o: Partial<Emitter>): Emitter =>
  crack(id, angle, length * 0.9, o, 0.035, 2);
/** Side branch: a 3-segment crescent is a bent sliver whose tips and kinks lie on a circle of radius `r` round the mark
 * centre (thickest, ~`w`, in the middle, tapering to the tips). Placed with one tip on a main arm, it splits off the arm,
 * kinks twice and runs on: a jagged branch that does not meet the other arms at the centre. `from` is the screen angle
 * of the tip on the arm, `arc` the signed sweep (degrees, negative = clockwise). */
const branch = (id: string, from: number, arc: number, r: number, w: number, o: Partial<Emitter>, order = 1): Emitter => em({
  id, lifetime: LIFE, size: 1, rotation3d: [90, from + arc / 2, 0], ...flatMesh, colorOverLifetime: [],
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r, width: w, arc: Math.abs(arc), segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
  ...o,
});
/** Pulse period of the throbbing crack (s). */
const THROB = 0.5;
/** Main crack arms [angle, length] from the middle of the mark: in through the top edge (long), out towards the
 * lower-left edge (shorter, bent 32 degrees off straight). */
const ARMS: [number, number][] = [[66, 0.35], [214, 0.21]];
/** Branches [from, arc, radius, width]: a long one off the upper arm, sweeping clockwise to the right; a short one off
 * the lower arm, sweeping the other way. */
const BRANCHES: [number, number, number, number][] = [[66, -64, 0.19, 0.065], [214, 56, 0.14, 0.05]];

const emitters: Emitter[] = [
  // Loop: jagged tint and arrows behind, the cracked mark (frame, light band, crack arms) on top (order 1).
  em({
    // Jagged tint: a flat red burst shape behind the mark that snaps in on each throb (one hard band, no fade), at a
    // new random turn each time.
    id: 'tint', phase: 'loop', loop: true, lifetime: 0.14, size: [1.0, 1.15], rate: 1 / THROB, maxParticles: 2,
    rotation: [0, 360], bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, RED[1], 0.32], [0.55, RED[1], 0.18]]),
    sizeOverLifetime: [[0, 0.85], [0.3, 1.05], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({ id: 'mark_back', ...loopLayer, ...flatMesh, size: 1, rotation3d: down(TILT), colorOverLifetime: steady(P[1]), render: { ...tri(0.5, 1), order: 1 } }),
  em({ id: 'mark', ...loopLayer, ...flatMesh, size: 1, rotation3d: down(TILT), colorOverLifetime: steady(P[2]), render: { ...tri(0.62, 0.86), order: 1 } }),
  ...ARMS.map(([angle, length], i) => crack(`crack_${i}`, angle, length, { ...loopLayer, colorOverLifetime: steady(RED[1]) })),
  ...ARMS.map(([angle, length], i) => crackCore(`crack_core_${i}`, angle, length, { ...loopLayer, colorOverLifetime: steady(CORE) })),
  ...BRANCHES.map(([from, arc, r, w], i) => branch(`branch_${i}`, from, arc, r, w, { ...loopLayer, colorOverLifetime: steady(RED[1]) })),
  branch('branch_core_0', BRANCHES[0]![0], BRANCHES[0]![1], BRANCHES[0]![2] - (BRANCHES[0]![3] - 0.018) / 2, 0.018, { ...loopLayer, colorOverLifetime: steady(CORE) }, 2),
  em({
    // Throb: a red triangle outline ripples out of the mark as it grows, in flat stepped bands.
    id: 'throb', phase: 'loop', loop: true, lifetime: 0.36, size: 1, rate: 1 / THROB, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }], rotation3d: down(TILT), ...flatMesh,
    colorOverLifetime: bandsAt([[0, RED[0], 0.95], [0.4, RED[1], 0.7], [0.75, RED[2], 0.4]]),
    sizeOverLifetime: [[0, 0.98], [0.25, 1.12], [1, 1.28]],
    render: { ...tri(0.9, 1.02), order: 0 },
  }),
  em({
    // Stat-down arrows: red triangles, corner down, pop in and slide down past the body, shrinking away.
    id: 'arrows', phase: 'loop', loop: true, lifetime: [0.5, 0.6], size: [0.26, 0.32], rate: 6, maxParticles: 8,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.62 }, space: 'world', velocity: [0, -1.6, 0],
    rotation3d: down(), ...flatMesh,
    colorOverLifetime: bandsAt([[0, RED[0], 1], [0.2, RED[1], 1], [0.75, RED[2], 1], [0.9, RED[2], 0.5]]),
    sizeOverLifetime: [[0, 0.2], [0.12, 1.25], [0.25, 1], [0.8, 0.9], [1, 0.2]],
    render: tri(0, 1, 0.5),
  }),
  // Proc (start): the intact mark pops in, flashes white and breaks into falling triangular shards.
  em({
    id: 'whole_back', phase: 'proc', lifetime: 0.2, size: 1, rotation3d: down(), ...flatMesh,
    colorOverLifetime: bandsAt([[0, P[1], 1]]), sizeOverLifetime: [[0, 0.3], [0.4, 1.2], [0.7, 1], [1, 1.05]],
    render: tri(0.5, 1),
  }),
  em({
    id: 'whole', phase: 'proc', lifetime: 0.2, size: 1, rotation3d: down(), ...flatMesh,
    colorOverLifetime: bandsAt([[0, P[2], 1]]), sizeOverLifetime: [[0, 0.3], [0.4, 1.2], [0.7, 1], [1, 1.05]],
    render: tri(0, 0.86),
  }),
  em({
    id: 'whole_core', phase: 'proc', lifetime: 0.2, size: 1, rotation3d: down(), ...flatMesh,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.6, P[4], 1]]), sizeOverLifetime: [[0, 0.3], [0.4, 1.2], [0.7, 1], [1, 1.05]],
    render: tri(0, 0.55),
  }),
  em({
    id: 'break_flash', phase: 'proc', lifetime: 0.1, size: 1, rotation3d: down(), ...flatMesh, bursts: [{ time: 0.18, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[2], 0.7]]), sizeOverLifetime: [[0, 1.05], [1, 1.25]],
    render: tri(0, 1),
  }),
  em({
    id: 'shards_back', phase: 'proc', lifetime: [0.4, 0.5], size: [0.16, 0.22], speed: [1.2, 2.2], maxParticles: 10,
    bursts: [{ time: 0.18, count: 8 }], shape: { type: 'sphere', radius: M * 0.6 }, space: 'world', gravity: 7,
    velocity: [0, 0.6, 0], rotation3d: [[0, 360], [0, 360], [0, 360]], ...flatMesh,
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.4, P[1], 1], [0.85, P[1], 0.5]]),
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [1, 0.5]],
    render: tri(0, 1, 0.5),
  }),
  em({
    id: 'shards', phase: 'proc', lifetime: [0.36, 0.46], size: [0.11, 0.15], speed: [1.4, 2.4], maxParticles: 10,
    bursts: [{ time: 0.18, count: 8 }], shape: { type: 'sphere', radius: M * 0.6 }, space: 'world', gravity: 7,
    velocity: [0, 0.6, 0], rotation3d: [[0, 360], [0, 360], [0, 360]], ...flatMesh,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, P[3], 1], [0.75, P[2], 0.7]]),
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [1, 0.5]],
    render: tri(0, 1, 0.5),
  }),
  // Outro, a stepped dissolve: the crack goes out first, then the outer frame breaks off in shards, then the inner
  // band, then the last chips fall. Each step is a hard cut on a frame plus a burst of falling pieces.
  ...ARMS.map(([angle, length], i) => crack(`drop_crack_${i}`, angle, length, {
    phase: 'outro', lifetime: 0.1, colorOverLifetime: bandsAt([[0, RED[0], 1], [0.5, RED[1], 1]]),
  })),
  ...BRANCHES.map(([from, arc, r, w], i) => branch(`drop_branch_${i}`, from, arc, r, w, {
    phase: 'outro', lifetime: 0.1, colorOverLifetime: bandsAt([[0, RED[0], 1], [0.5, RED[1], 1]]),
  })),
  em({
    id: 'drop_back', phase: 'outro', lifetime: 0.17, size: 1, rotation3d: down(TILT), ...flatMesh, velocity: [0, -0.4, 0],
    colorOverLifetime: bandsAt([[0, P[1], 1]]), render: tri(0.5, 1),
  }),
  em({
    id: 'drop', phase: 'outro', lifetime: 0.26, size: 1, rotation3d: down(TILT), ...flatMesh, velocity: [0, -0.4, 0], gravity: 2,
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.5, P[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.49, 1], [0.5, 0.78], [1, 0.72]],
    render: tri(0.62, 0.86),
  }),
  em({
    // The pieces: grey shards break off at each step (frame, band, last chips) and tumble down.
    id: 'crumble', phase: 'outro', lifetime: [0.3, 0.38], size: [0.12, 0.2], speed: [0.2, 0.7], maxParticles: 28,
    bursts: [{ time: 0.1, count: 8 }, { time: 0.17, count: 8 }, { time: 0.25, count: 8 }],
    shape: { type: 'sphere', radius: M * 0.6 }, space: 'world', gravity: 6, velocity: [0, -0.2, 0],
    rotation3d: [[0, 360], [0, 360], [0, 360]], ...flatMesh,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.25, P[2], 1], [0.7, P[1], 1], [0.9, P[1], 0.5]]),
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [1, 0.4]],
    render: tri(0, 1, 0.5),
  }),
];

export default defineEffect({
  id: 'status/weaken',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: T0 },
    { name: 'loop', start: T0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
