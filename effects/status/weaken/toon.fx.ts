// status/weaken, toon, neutral: an armour-down debuff on a unit. Proc (start): an intact triangular shield mark pops in on
// the chest and breaks: a white flash of its face, and flat triangular shards drop off it and tumble to the ground.
// Loop: the mark stays, cracked and askew (mid-grey frame under a light band, two red crack lines across it), red
// down-pointing triangles slide down past the body (the stat-down arrows), and a faint jagged red-grey tint flickers
// behind. Outro: the cracked mark drops and fades. Basic tier: small, low saturation. Light-background read:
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
/** Crack arm: a thin hard capsule from the middle of the mark out towards `angle` degrees (a disc stretched along a
 * tiny drift the other way: the quad trails its drift, length = size + drift x stretch). Three arms of different
 * length and angle make a jagged crack. */
const crack = (id: string, angle: number, length: number, o: Partial<Emitter>): Emitter => {
  const w = 0.04, k = 0.01, rad = ((angle + 180) * Math.PI) / 180;
  return em({
    id, lifetime: LIFE, size: w, velocity: [k * Math.cos(rad), k * Math.sin(rad), 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: (length - w) / k, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 }, ...o,
  });
};
/** Crack arms [angle, length] from the middle of the mark. */
const ARMS: [number, number][] = [[80, 0.33], [192, 0.24], [-62, 0.12]];

const emitters: Emitter[] = [
  // Loop: jagged tint and arrows behind, the cracked mark (frame, light band, crack arms) on top (order 1).
  em({
    // Jagged tint: a faint red-grey burst shape behind the body, a new random turn every few frames (flicker).
    id: 'tint', phase: 'loop', loop: true, lifetime: 0.22, size: [0.95, 1.1], rate: 6, maxParticles: 3, rotation: [0, 360],
    bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [{ t: 0, color: RED[0], a: 0 }, { t: 0.2, color: RED[0], a: 0.12 }, { t: 0.8, color: RED[0], a: 0.12 }, { t: 1, color: RED[0], a: 0 }],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({ id: 'mark_back', ...loopLayer, ...flatMesh, size: 1, rotation3d: down(TILT), colorOverLifetime: steady(P[1]), render: { ...tri(0.5, 1), order: 1 } }),
  em({ id: 'mark', ...loopLayer, ...flatMesh, size: 1, rotation3d: down(TILT), colorOverLifetime: steady(P[2]), render: { ...tri(0.62, 0.86), order: 1 } }),
  ...ARMS.map(([angle, length], i) => crack(`crack_${i}`, angle, length, { ...loopLayer, colorOverLifetime: steady(RED[1]) })),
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
  // Outro: the cracked mark drops and fades.
  em({
    id: 'drop_back', phase: 'outro', lifetime: 0.45, size: 1, rotation3d: down(TILT), ...flatMesh, velocity: [0, -0.3, 0], gravity: 3,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.5, P[1], 0.6], [0.8, P[1], 0.3]]), sizeOverLifetime: [[0, 1], [1, 0.8]],
    render: tri(0.5, 1),
  }),
  em({
    id: 'drop', phase: 'outro', lifetime: 0.45, size: 1, rotation3d: down(TILT), ...flatMesh, velocity: [0, -0.3, 0], gravity: 3,
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.5, P[2], 0.6], [0.8, P[2], 0.3]]), sizeOverLifetime: [[0, 1], [1, 0.8]],
    render: tri(0.62, 0.86),
  }),
  // The crack goes out first, before the frame falls.
  ...ARMS.map(([angle, length], i) => crack(`drop_crack_${i}`, angle, length, {
    phase: 'outro', lifetime: 0.16, colorOverLifetime: bandsAt([[0, RED[1], 1], [0.5, RED[1], 0.5]]),
  })),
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
