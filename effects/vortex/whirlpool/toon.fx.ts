// vortex/whirlpool, toon (water): a flat swirl in the water that holds its place and drags things down. Intro: a
// ripple runs out and the funnel sinks open past full size, throwing a few drops; loop: a shallow bowl of two water
// bands (a dark see-through deep band and a mid band) spiralling down to a point, a closed white foam lip (the
// brightest value), a flat skirt of foam crescents spiralling in round it, ripples closing in on the lip and drops
// flicked up and falling back; everything turns once per loop cycle (no seam). Outro: the bowl fills back in, a splash
// jumps up from the centre and a closed last ring of foam runs out.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.4;
const PERIOD = 2;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 0.6;

const look = (p: Palette): Record<string, Gradient> => ({
  open_ripple: bandsAt([[0, p[4], 1], [0.35, p[3], 0.9], [0.7, p[2], 0.5]]),
  open_bowl: bandsAt([[0, p[2], 1]]),
  open_drops: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  deep: bandsAt([[0, p[1], 0.72]]),
  mid: bandsAt([[0, p[2], 0.9]]),
  lip_a: bandsAt([[0, p[4], 1]]),
  lip_b: bandsAt([[0, p[4], 1]]),
  skirt: bandsAt([[0, p[3], 1]]),
  ripples: bandsAt([[0, p[3], 0], [0.12, p[3], 0.9], [0.6, p[2], 0.8]]),
  drops: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  fill: bandsAt([[0, p[2], 0.9]]),
  splash: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.7]]),
  splash_ring_a: bandsAt([[0, p[3], 0.85], [0.35, p[2], 0.55], [0.7, p[2], 0.25]]),
  splash_ring_b: bandsAt([[0, p[3], 0.85], [0.35, p[2], 0.55], [0.7, p[2], 0.25]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.water!;

/** Swirl stripes: the whirlwind's code-drawn 8 x 8 flipbooks (tools/textures/procedural/whirl_stripes.py). A cell wraps
 * a whole mesh (u around), so each stripe is a spiral; 64 frames per loop cycle turn it once per cycle with no seam. */
const STRIPES = (w: 'wide' | 'thin') => ({ file: `textures/procedural/whirl_${w}_up.png` });
const turning = (startFrame = 0) => ({ cols: 8, rows: 8, mode: 'fps' as const, fps: 64 / PERIOD, startFrame });
/** The bowl: a shallow cone, flipped so it sinks from the lip (at the anchor) down to a point. */
const bowl = { procedural: 'cone' as const, radiusBottom: 1.2, radiusTop: 0.03, height: 0.55, segments: 64 };
const FLIP: [number, number, number] = [180, 0, 0];
/** The lip skirt: a flat annulus round the bowl, at the anchor height. */
const skirt = { procedural: 'ring' as const, inner: 1.12, outer: 1.85, segments: 64 };
/** One particle per loop cycle (plus a little overlap); size 1 keeps mesh metres. */
const cycle = {
  phase: 'loop' as const, anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, loop: true,
  rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05, size: 1,
  sizeOverLifetime: [[0, 1], [1, 1]] as [number, number][],
};
const meshLayer = (id: string, mesh: typeof bowl | typeof skirt, kind: 'wide' | 'thin', startFrame = 0, scale = 1):
  Omit<Emitter, 'colorOverLifetime'> => ({
  id, ...cycle, size: scale, textureSheet: turning(startFrame), ...(mesh === bowl ? { rotation3d: FLIP } : {}),
  render: { mode: 'mesh', mesh, texture: STRIPES(kind), blend: 'alpha', intensity: 1, cull: 'none' },
});
/** A thin water ring lying flat (r = `outer` m at size 1), cut open by the disc mask into a long foam arc with tapered
 * ends; a random yaw puts the gap anywhere. Two of them half a turn apart make a closed ring of even width. */
const ripple = (width: number, outer = 1) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: outer - width, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Intro: a ripple runs out, the bowl sinks open past full size, a few drops jump.
  {
    id: 'open_ripple', phase: 'intro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, lifetime: 0.36, speed: 0, size: 1.9, shape: { type: 'point' }, rotation3d: [0, [0, 360], 0],
    sizeOverLifetime: [[0, 0.1], [0.4, 0.75], [1, 1]], render: ripple(0.1),
  },
  {
    ...meshLayer('open_bowl', bowl, 'wide'), phase: 'intro', loop: false, maxParticles: 1, lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0], [0.25, 0.15], [0.75, 1.14], [0.9, 0.96], [1, 1]],
  },
  {
    id: 'open_drops', phase: 'intro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0.12, count: 8 }],
    maxParticles: 8, lifetime: [0.4, 0.5], speed: [1.4, 2], size: [0.1, 0.14], shape: { type: 'sphere', radius: 0.3 },
    velocity: [0, 2.6, 0], gravity: 9, sizeOverLifetime: [[0, 0.5], [0.2, 1.2], [0.5, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Loop: two water bands, a dark see-through deep band and the mid band half a turn on (so together they fill the
  // bowl). The mid copy is a little smaller, so it sits clear above the deep one (no depth fight on the shared edges).
  meshLayer('deep', bowl, 'wide'),
  meshLayer('mid', bowl, 'wide', 32, 0.96),
  meshLayer('skirt', skirt, 'thin'),
  // The foam lip: the brightest value, a closed white ring round the mouth (two arcs half a turn apart).
  ...(['lip_a', 'lip_b'] as const).map((id) => ({
    id, ...cycle, rotation3d: [0, id === 'lip_a' ? 0 : 180, 0] as [number, number, number],
    sizeOverLifetime: [[0, 1], [0.06, 1.05], [0.2, 1], [0.5, 1], [0.56, 1.05], [0.7, 1], [1, 1]] as [number, number][],
    render: ripple(0.1, 1.24),
  })),
  {
    // Ripples closing in on the lip: the pull.
    id: 'ripples', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 1.5, bursts: [{ time: 0, count: 1 }],
    maxParticles: 3, lifetime: 1, speed: 0, size: 2.1, shape: { type: 'point' }, rotation3d: [0, [0, 360], 0],
    sizeOverLifetime: [[0, 1], [1, 0.6]], render: ripple(0.05),
  },
  {
    // Drops flicked up off the lip, falling back.
    id: 'drops', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 10, bursts: [], maxParticles: 8,
    lifetime: [0.45, 0.55], speed: [0.3, 0.6], size: [0.08, 0.12], shape: { type: 'sphere', radius: 1.25 },
    velocity: [0, 2.2, 0], gravity: 9, sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.4, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Outro: the bowl fills back in, a splash jumps up, a last foam ring runs out.
  {
    ...meshLayer('fill', bowl, 'wide'), phase: 'outro', loop: false, maxParticles: 1, lifetime: 0.25,
    sizeOverLifetime: [[0, 1], [0.35, 1.06], [1, 0]],
  },
  {
    id: 'splash', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0.1, count: 12 }],
    maxParticles: 12, lifetime: [0.4, 0.48], speed: [1, 1.8], size: [0.14, 0.2], shape: { type: 'sphere', radius: 0.15 },
    velocity: [0, 3.4, 0], gravity: 10, sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.5, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // The last foam ring runs out closed (two arcs half a turn apart) and fades evenly.
  ...(['splash_ring_a', 'splash_ring_b'] as const).map((id) => ({
    id, phase: 'outro' as const, anchor: 'source' as const, space: 'local' as const, loop: false, rate: 0,
    bursts: [{ time: 0.1, count: 1 }], maxParticles: 1, lifetime: 0.4, speed: 0, size: 2.1, shape: { type: 'point' as const },
    rotation3d: [0, id === 'splash_ring_a' ? 30 : 210, 0] as [number, number, number],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.8], [1, 1]] as [number, number][], render: ripple(0.08),
  })),
];

export default defineEffect({
  id: 'vortex/whirlpool',
  style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point', 'area'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
});
