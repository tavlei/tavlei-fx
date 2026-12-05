// screen/flash, toon (neutral; basic): a hit flash that fills the whole view for an instant and breaks up in hard bands.
// Anticipation: a small near-white glint pops at the source. Impact: the whole view pops to a banded flash (a near-white
// core, a twelve-ray light burst with a slate outline band reaching past every edge, over a cool grey field), with a
// small scale overshoot; it is the brightest frame. Dissipation: the flash opens from the middle: a light ring with a slate outline
// races out, stepping down to grey, and pushes the grey field out past the edges (a clean reveal, no muddy fade); a
// few clean star sparks twinkle and go last. In a game the same layers sit on a camera-facing plane at the source.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light (cool slate). */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const T_IMPACT = 0.06;
const T_DISS = 0.22;
const END = 0.66;
/** Life of the full-view pop: one frame of the 12-frame preview. */
const POP_LIFE = 0.075;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc`, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A ring standing up to face the camera (procedural rings lie in XZ). */
const ring = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 128 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
const STAND: [[number, number], [number, number], [number, number]] = [[90, 90], [0, 0], [0, 0]];
/** `disc` is a hard disc of radius 0.9 of the quad's half side: the billboard size for a disc of radius `r`. */
const discSize = (r: number) => (2 * r) / 0.9;

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', space: 'local', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, ...o,
});

/** The pop overshoots a little and settles. */
const POP: Curve = [[0, 0.8], [0.35, 1.06], [1, 1]];
/** The opening: fast out, then slow (the hole reaches past the edges at the end). */
const OPEN: Curve = [[0, 1], [0.2, 2.0], [0.6, 3.7], [1, 5.2]];

const emitters: Emitter[] = [
  // ---- Impact: the banded full-view pop, back to front.
  em({
    // Cool grey field out past every edge (the source sits low in the view: the far corners are ~3.9 m away).
    id: 'pop_field', phase: 'impact', lifetime: POP_LIFE, size: discSize(5),
    colorOverLifetime: bandsAt([[0, N[2], 1]]), sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // A twelve-ray burst across the whole view (two six-ray `flash` masks, 30 degrees apart): slate outline under light.
  ...[0, 30].flatMap((rot, i): Emitter[] => [
    em({
      id: `pop_rays_ol${i}`, phase: 'impact', lifetime: POP_LIFE, size: 8.1, rotation: rot,
      colorOverLifetime: bandsAt([[0, N[1], 1]]), sizeOverLifetime: POP,
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: `pop_rays${i}`, phase: 'impact', lifetime: POP_LIFE, size: 7.2, rotation: rot,
      colorOverLifetime: bandsAt([[0, N[3], 1]]), sizeOverLifetime: POP,
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
    }),
  ]),
  em({
    id: 'pop_core_ol', phase: 'impact', lifetime: POP_LIFE, size: discSize(1.02),
    colorOverLifetime: bandsAt([[0, N[1], 1]]), sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  em({
    id: 'pop_core', phase: 'impact', lifetime: POP_LIFE, size: discSize(0.9),
    colorOverLifetime: bandsAt([[0, N[4], 1]]), sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // ---- Dissipation: the flash opens from the middle (all three share one opening curve, so the bands stay nested).
  em({
    // The field behind the ring: its hole is pushed out past the edges (a clean reveal), a little lighter at the end.
    id: 'veil', phase: 'impact', lifetime: 0.32, size: 1, rotation3d: STAND, textureSheet: FLAT,
    bursts: [{ time: POP_LIFE - 0.01, count: 1 }],
    colorOverLifetime: bandsAt([[0, N[2], 1], [0.45, N[2], 0.75], [0.7, N[2], 0.45], [0.85, N[2], 0.2]]),
    sizeOverLifetime: OPEN, render: ring(1.05, 14),
  }),
  em({
    id: 'wave_outline', phase: 'impact', lifetime: 0.32, size: 1, rotation3d: STAND, textureSheet: FLAT,
    bursts: [{ time: POP_LIFE - 0.01, count: 1 }],
    colorOverLifetime: bandsAt([[0, N[1], 1], [0.65, N[1], 0.6], [0.85, N[1], 0.3]]),
    sizeOverLifetime: OPEN, render: ring(0.62, 0.74),
  }),
  em({
    // The light wavefront: light, then grey, carried out past the edges with the field.
    id: 'wave', phase: 'impact', lifetime: 0.32, size: 1, rotation3d: STAND, textureSheet: FLAT,
    bursts: [{ time: POP_LIFE - 0.01, count: 1 }],
    colorOverLifetime: bandsAt([[0, N[3], 1], [0.3, N[2], 1], [0.8, N[2], 0.6]]),
    sizeOverLifetime: OPEN, render: ring(0.74, 1.05),
  }),
  // ---- Anticipation: a small glint at the source, gone as the pop lands.
  em({
    id: 'glint', phase: 'anticipation', lifetime: 0.07, size: 0.9, rotation: 0,
    colorOverLifetime: bandsAt([[0, N[4], 1]]), sizeOverLifetime: [[0, 0.3], [0.6, 1.1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }),
  em({
    id: 'glint_back', phase: 'anticipation', lifetime: 0.07, size: 1.15, rotation: 0,
    colorOverLifetime: bandsAt([[0, N[1], 1]]), sizeOverLifetime: [[0, 0.3], [0.6, 1.1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // ---- Sparks: clean four-point stars scattered over the view; they twinkle out last.
  em({
    id: 'sparks', phase: 'dissipation', maxParticles: 16, lifetime: [0.26, 0.42], size: [0.16, 0.26], rotation: [-20, 20],
    bursts: [{ time: 0, count: 9 }, { time: 0.08, count: 6 }], shape: { type: 'sphere', radius: 3.2 }, speed: [0.2, 0.5],
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.3, N[3], 1], [0.65, N[2], 1], [0.85, N[2], 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.3, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
];

export default defineEffect({
  id: 'screen/flash',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
