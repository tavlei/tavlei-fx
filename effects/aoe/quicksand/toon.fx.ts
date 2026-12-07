// aoe/quicksand, toon (earth, damage): the ground churns into a sinking spiral of sand, seen from above (rigView
// elevated). Anticipation: the edge ring snaps in at the true radius (dark outline under a sand band) and a few cracks
// of light pop at the centre. Impact: the centre caves in: a dark backing star under a light flash star (the brightest
// value), the sand bowl sinks open past full size, rock chunks jump off the rim and dust puffs burst all round it.
// Hold: the bowl turns (two sand bands striped in a spiral, a dark deep band under the mid band), a light sand lip rings
// the mouth, dust keeps puffing off the rim on a beat and grit hops in. Dissipation: the bowl fills back in, a last
// ring of dust runs out and the edge ring thins away in steps.
// Alpha-blended flat bands with dark outer bands, so it reads on a light background; no additive layers.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml earth ramp, dark to light. */
const p: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const R = 1.4; // area radius (m)
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.35 },
  { name: 'impact', start: 0.35, end: 0.65 },
  { name: 'hold', start: 0.65, end: 1.75 },
  { name: 'dissipation', start: 1.75, end: 2.3 },
];
const T_IMPACT = 0.35;
const T_END = 2.3;
const BOWL_LIFE = T_END - 0.03 - T_IMPACT; // the bowl lives from the cave-in to the end

const once = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const } as const;
const sub = (o: Omit<Emitter, 'sub' | 'anchor' | 'loop' | 'rate' | 'colorOverLifetime' | 'bursts' | 'shape' | 'space' | 'speed'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'target', ...once, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], ...o,
});
const bb = (texture: 'disc' | 'puff' | 'flash' | 'star', order = 0): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });
const hz = (texture: 'ring_hard' | 'puff' | 'star' | 'disc', order = -1): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order });

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number, order = -1) => ({
  size: 1, textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 72 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order },
});
/** The edge ring snaps in past its radius, settles, and kicks when the centre caves in. */
const POP_IN: [number, number][] = [[0, 0.6], [0.05, 1.06], [0.09, 1], [0.15, 1], [0.17, 1.05], [0.21, 1], [1, 1]];

/** Swirl stripes: the whirlwind's code-drawn 8 x 8 flipbooks (tools/textures/procedural/whirl_stripes.py). A cell wraps
 * the whole cone (u around), so each stripe is a spiral; stepping the frames turns it. */
const STRIPES = (w: 'wide' | 'thin') => ({ file: `textures/procedural/whirl_${w}_up.png` });
const turning = (startFrame = 0) => ({ cols: 8, rows: 8, mode: 'fps' as const, fps: 40, startFrame });
/** The bowl: a shallow cone, flipped so it sinks from the mouth (at the anchor) down to a point. */
const BOWL_R = R * 0.86;
const bowl = { procedural: 'cone' as const, radiusBottom: BOWL_R, radiusTop: 0.03, height: 0.5, segments: 64 };
/** Sinks open past full size, holds, fills back in over the last 0.32 s. */
/** Opens from the centre with a scale pop over ~0.3 s, holds, kicks once and fills back in over the dissipation. */
const atAbs = (pts: [number, number][]): [number, number][] => pts.map(([t, v]) => [(t - T_IMPACT) / BOWL_LIFE, v]);
const BOWL_SIZE: [number, number][] = atAbs([
  [T_IMPACT, 0.05], [0.5, 0.45], [0.65, 1.1], [0.75, 0.96], [0.82, 1], [1.75, 1], [1.85, 1.05], [2.0, 0.7], [2.12, 0.4], [T_END - 0.03, 0],
]);
const bowlLayer = (id: string, kind: 'wide' | 'thin', startFrame: number, scale: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: BOWL_LIFE, size: scale,
  bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], textureSheet: turning(startFrame), rotation3d: [180, 0, 0],
  sizeOverLifetime: BOWL_SIZE,
  render: { mode: 'mesh', mesh: bowl, texture: STRIPES(kind), blend: 'alpha', intensity: 1, cull: 'none', order: -1 },
});

/** Unseen carriers that leave the centre at impact, reach a rim point and fire `subs` there. */
const CL = 0.06;
const RIM_N = 12;
const carrier = (id: string, to: Vec3, subs: string[]): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: CL, size: 0.01,
  bursts: [{ time: 0, count: 1 }], velocity: carry(to, CL), colorOverLifetime: [],
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: bb('disc'),
});
const RIM_A = ['rim_dust_back', 'rim_dust', 'chunk_back', 'chunk', 'grit'];
const RIM_B = ['rim_dust_back_b', 'rim_dust_b', 'chunk_back', 'chunk', 'grit'];

/** Dust puffs off the rim on a beat through the hold (sub burst times count from the carrier's death). */
const BEATS = [0, 0.34, 0.68, 1.02];
const BEATS_B = [0.17, 0.51, 0.85];

const G: Record<string, Gradient> = {
  carrier: hidden,
  edge_back: bandsAt([[0, p[0], 1], [0.78, p[1], 0.8], [0.88, p[2], 0.45]]),
  edge: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.78, p[2], 0.7], [0.88, p[3], 0.4]]),
  spark_back: bandsAt([[0, p[0], 1]]),
  spark: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  deep: bandsAt([[0, p[0], 1]]),
  mid: bandsAt([[0, p[1], 1]]),
  lip_back: bandsAt([[0, p[1], 1]]),
  lip: bandsAt([[0, p[3], 1], [0.86, p[2], 1]]),
  flash_back: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]),
  flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  rim_dust_back: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
  rim_dust: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.9]]),
  chunk_back: bandsAt([[0, p[0], 1]]),
  chunk: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
  grit: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  last_dust_back: bandsAt([[0, p[1], 1], [0.55, p[0], 1]]),
  last_dust: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
};

const emitters: Emitter[] = [
  // Ground (order -1): the edge ring at the true radius, dark outline under a sand band.
  {
    id: 'edge_back', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, ...flatRing(R - 0.13, R + 0.05),
    lifetime: T_END - 0.02, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POP_IN,
  },
  {
    id: 'edge', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, ...flatRing(R - 0.09, R),
    lifetime: T_END - 0.04, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POP_IN,
  },
  // The sand bowl: dark deep band under the mid band and a sand band, striped in a spiral and turning.
  // The deep band is one flat colour (no texture grain); the striped mid band turns over it.
  { ...bowlLayer('deep', 'wide', 0, 1), textureSheet: FLAT, render: { mode: 'mesh', mesh: bowl, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: -1 } },
  bowlLayer('mid', 'wide', 32, 0.97),
  // The light lip round the mouth.
  {
    id: 'lip_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, ...flatRing(BOWL_R - 0.02, BOWL_R + 0.13),
    lifetime: BOWL_LIFE, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: BOWL_SIZE,
  },
  {
    id: 'lip', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, ...flatRing(BOWL_R + 0.01, BOWL_R + 0.09),
    lifetime: BOWL_LIFE, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: BOWL_SIZE,
  },
  // Anticipation: little stars of light pop over the centre as the sand starts to stir.
  {
    id: 'spark_back', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 4, lifetime: 0.2, size: 0.42,
    bursts: [{ time: 0.08, count: 1 }, { time: 0.16, count: 1 }, { time: 0.24, count: 1 }], shape: { type: 'sphere', radius: 0.45 },
    rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [1, 0]], render: hz('star', 0),
  },
  {
    id: 'spark', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 4, lifetime: 0.2, size: 0.3,
    bursts: [{ time: 0.08, count: 1 }, { time: 0.16, count: 1 }, { time: 0.24, count: 1 }], shape: { type: 'sphere', radius: 0.45 },
    rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [1, 0]], render: hz('star', 0),
  },
  // Rim (subs fired by the carriers): dust puffs on a beat, chunks jumping off at the cave-in, grit hopping in.
  sub({
    id: 'rim_dust_back', maxParticles: RIM_N * 2, lifetime: [0.4, 0.46], size: [0.46, 0.54], bursts: BEATS.map((time) => ({ time, count: 1 })),
    velocity: [0, 0.9, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 1], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'rim_dust_back_b', maxParticles: RIM_N * 2, lifetime: [0.4, 0.46], size: [0.46, 0.54], bursts: BEATS_B.map((time) => ({ time, count: 1 })),
    velocity: [0, 0.9, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 1], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'rim_dust', maxParticles: RIM_N * 2, lifetime: [0.3, 0.35], size: [0.32, 0.38], bursts: BEATS.map((time) => ({ time, count: 1 })),
    velocity: [0, 0.9, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 0.95], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'rim_dust_b', maxParticles: RIM_N * 2, lifetime: [0.3, 0.35], size: [0.32, 0.38], bursts: BEATS_B.map((time) => ({ time, count: 1 })),
    velocity: [0, 0.9, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 0.95], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'chunk_back', maxParticles: RIM_N * 2, lifetime: [0.5, 0.6], speed: [0.6, 1.1], size: [0.2, 0.26], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3, 0], gravity: 11, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.8, 1], [1, 0]], render: bb('star', 1),
  }),
  sub({
    id: 'chunk', maxParticles: RIM_N * 2, lifetime: [0.5, 0.6], speed: [0.6, 1.1], size: [0.13, 0.17], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3, 0], gravity: 11, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.8, 1], [1, 0]], render: bb('star', 1),
  }),
  sub({
    id: 'grit', maxParticles: RIM_N * 6, lifetime: [0.35, 0.45], speed: [0.3, 0.6], size: [0.06, 0.08],
    bursts: BEATS.map((time) => ({ time: time + 0.1, count: 1 })), shape: { type: 'sphere', radius: 0.08 },
    velocity: [0, 1.8, 0], gravity: 9, sizeOverLifetime: [[0, 1], [1, 0.4]], render: bb('disc', 1),
  }),
  // Impact flash: dark backing star under the light star, flat on the ground over the bowl.
  {
    id: 'flash_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.2, size: 2.1, rotation: 12,
    bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.5]], render: hz('star', 1),
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.17, size: 1.6, rotation: 12,
    bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.5]], render: hz('star', 1),
  },
  ...Array.from({ length: RIM_N }, (_, i) => {
    const a = (i / RIM_N) * Math.PI * 2 + 0.2;
    return carrier(`rim_carrier_${i}`, [Math.cos(a) * R * 0.92, 0.05, Math.sin(a) * R * 0.92], i % 2 ? RIM_B : RIM_A);
  }),
  // Dissipation: the bowl fills in and a last ring of dust runs out round the rim.
  {
    id: 'last_dust_back', phase: 'dissipation', anchor: 'target', ...once, maxParticles: 16, lifetime: [0.4, 0.48], speed: 0,
    size: [0.44, 0.52], bursts: [{ time: 0.04, count: 12 }], shape: { type: 'sphere', radius: R * 0.7 },
    velocity: [0, 0.6, 0], rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.6, 1], [1, 0]], render: bb('puff'),
  },
  {
    id: 'last_dust', phase: 'dissipation', anchor: 'target', ...once, maxParticles: 16, lifetime: [0.3, 0.36], speed: 0,
    size: [0.32, 0.38], bursts: [{ time: 0.04, count: 12 }], shape: { type: 'sphere', radius: R * 0.7 },
    velocity: [0, 0.6, 0], rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.6, 0.95], [1, 0]], render: bb('puff'),
  },
];

const baseId = (id: string) => (/_carrier_\d+$/.test(id) ? 'carrier' : id.replace(/_b$/, ''));

export default defineEffect({
  id: 'aoe/quicksand',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_END,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'earth',
  elements: { earth: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G[baseId(e.id)]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 16, seconds: 0.25 }] },
});
