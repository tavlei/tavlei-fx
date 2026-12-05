// screen/frost_edge, toon (ice; basic): frost creeps in from the edge of the view and holds there as a cue for a
// chilled state. A round frost frame of three nested flat bands (pale frost at the screen edge, a saturated ice band,
// a dark-blue band facing the playfield as its outline); each band has its own jagged edge of crystal teeth (tapered
// crescent meshes that hug the rim, each tooth inside the band behind it, so every band keeps its darker edge). In the
// intro the bands step in one after another, the teeth pop in past full size, and a white frost snap with a burst of
// crystal facets marks the freeze (the brightest frame). While it holds, teeth slowly grow and fall away, white facets
// glint on the frost and a few snowflakes drift through the view. Outro: the frost thaws band by band from the edge
// in (each band steps to the next lighter colour, then goes), and crystal teeth break off and fall. In the preview rig the "screen" is a round frame in the effect plane, inside the rig frame;
// in a game it is the same layers on a camera-facing plane. Basic tier: a thin frame, the centre of the view is free.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const INTRO = 0.6;
const LOOP_END = 2.6;
const END = 3.0;
/** Loop period (s); rates x period are whole numbers. */
const P = LOOP_END - INTRO;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc, so a mesh draws one flat
 * colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Meshes lie in XZ: spin round their own normal (y), then stand up to face the camera (x 90). */
const FACE: [number, number, number] = [90, 0, 0];
const SPIN: [[number, number], [number, number], [number, number]] = [[90, 90], [0, 360], [0, 0]];

/** Outer radius of the frame: about 8 px inside the 512 px rig frame at the effect plane. */
const R = 2.06;

const ring = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** A crystal tooth: a crescent on the rim whose inner edge bulges `width` in toward the centre, tapering to its tips. */
const tooth = (radius: number, width: number, arc: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 24 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});

const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, speed: 0, textureSheet: FLAT };

/** A band ring: steps in during the intro at `t`, holds through the loop (one ring per period, a hair longer, alpha 1,
 * so the hand-over is invisible), thaws in the outro at `thaw` (fraction of the outro). */
const band = (id: string, inner: number, outer: number, color: string, t: number, thaw: number, thawTo = color): Emitter[] => [
  {
    id: `${id}_in`, phase: 'intro', ...at, loop: false, rate: 0, bursts: [{ time: t, count: 1 }], maxParticles: 1,
    lifetime: INTRO - t + 0.02, size: 1, rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: flat(color), render: ring(inner, outer),
  },
  {
    id, phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    lifetime: P + 0.02, size: 1, rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: flat(color), render: ring(inner, outer),
  },
  {
    id: `${id}_out`, phase: 'outro', ...at, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: (END - LOOP_END) * thaw, size: 1, rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: bandsAt([[0, color, 1], [0.6, thawTo, 1]]), render: ring(inner, outer),
  },
];

/** Teeth: pop in past full size (a small scale change only: a crescent scales round the centre of the view), hold,
 * and go (other teeth overlap it, so the edge never opens). The intro copy bursts in and bridges into the loop; the
 * loop copy keeps a steady churn (rate only). */
const POP: Curve = [[0, 0.97], [0.06, 1.025], [0.14, 1], [1, 1]];
const teeth = (id: string, o: { radius: number; width: number; arc: number; color: string; rate: number; inT: number; inCount: number; max: number }): Emitter[] => {
  const base = {
    ...at, rotation3d: SPIN, size: [0.985, 1.0] as [number, number], sizeOverLifetime: POP,
    colorOverLifetime: flat(o.color), render: tooth(o.radius, o.width, o.arc),
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, rate: 0, bursts: [{ time: o.inT, count: o.inCount }], maxParticles: o.inCount, lifetime: [1.0, 1.7] },
    { ...base, id, phase: 'loop', loop: true, rate: o.rate, bursts: [], maxParticles: o.max, lifetime: [1.1, 1.5] },
  ];
};

// Draw order (one order, emitter order, back to front): the dark band and its teeth, the ice band and its teeth, the
// pale frost band and its teeth, the frost snap, facets, falling shards, snowflakes.
const emitters: Emitter[] = [
  ...band('band_dark', 1.7, R, I[1], 0.1, 1, I[2]),
  ...teeth('teeth_dark', { radius: 1.72, width: 0.32, arc: 13, color: I[1], rate: 15, inT: 0.12, inCount: 22, max: 30 }),
  ...band('band_ice', 1.8, R - 0.05, I[2], 0.05, 0.7, I[3]),
  ...teeth('teeth_ice', { radius: 1.82, width: 0.22, arc: 10, color: I[2], rate: 15, inT: 0.08, inCount: 22, max: 30 }),
  ...band('band_frost', 1.92, R - 0.05, I[3], 0, 0.4),
  ...teeth('teeth_frost', { radius: 1.93, width: 0.12, arc: 8, color: I[3], rate: 15, inT: 0.04, inCount: 22, max: 30 }),
  {
    // The frost snap: the pale bands flash white once the frame is in, then step back to frost. Brightest frame.
    id: 'snap', phase: 'intro', ...at, loop: false, rate: 0, bursts: [{ time: 0.24, count: 1 }], maxParticles: 1,
    lifetime: 0.3, size: 1, rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: bandsAt([[0, I[4], 1], [0.6, I[3], 1]]), render: ring(1.8, R - 0.05),
  },
  {
    // Crystal facets bursting on the frame with the snap: small white lenses that pop and go.
    id: 'facets_in', phase: 'intro', ...at, loop: false, rate: 0, bursts: [{ time: 0.24, count: 16 }], maxParticles: 16,
    lifetime: [0.3, 0.45], rotation3d: SPIN, size: [0.97, 1.0],
    sizeOverLifetime: [[0, 0.98], [0.15, 1.02], [1, 1]],
    colorOverLifetime: bandsAt([[0, I[4], 1], [0.6, I[3], 1]]), render: tooth(1.86, 0.07, 7),
  },
  {
    // Glints while it holds: a few white facets on the frost wink on and off.
    id: 'facets', phase: 'loop', ...at, loop: true, rate: 6, bursts: [], maxParticles: 6,
    lifetime: [0.25, 0.35], rotation3d: SPIN, size: [0.98, 1.0],
    colorOverLifetime: bandsAt([[0, I[4], 1], [0.5, I[3], 1]]), render: tooth(1.95, 0.06, 6),
  },
  {
    // Thaw: shards break off the inner edge and fall out of the frame, ice blue with a dark edge colour later.
    id: 'shards', phase: 'outro', ...at, loop: false, rate: 0,
    bursts: [{ time: 0, count: 6 }, { time: 0.1, count: 5 }], maxParticles: 11,
    lifetime: [0.26, 0.3], rotation3d: SPIN, size: [0.985, 1.0], velocity: [0, -0.9, 0], gravity: 5,
    colorOverLifetime: bandsAt([[0, I[3], 1], [0.4, I[2], 1], [0.75, I[1], 1]]), render: tooth(1.74, 0.16, 12),
  },
  {
    // Snowflakes drifting down through the view: few and small, so the playfield stays clear.
    id: 'snow', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 4, bursts: [], maxParticles: 8,
    lifetime: [1.4, 1.8], speed: 0, size: [0.1, 0.13], shape: { type: 'circle', radius: 1.5 },
    velocity: [0, -0.3, 0], rotation: [0, 360], noise: { strength: 0.12, frequency: 0.7, scrollSpeed: 0.3, octaves: 1 },
    sizeOverLifetime: [[0, 0], [0.1, 1.15], [0.2, 1], [0.85, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, I[3], 1], [0.3, I[2], 1], [0.7, I[1], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'screen/frost_edge',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  emitters,
});
