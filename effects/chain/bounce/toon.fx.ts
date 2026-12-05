// chain/bounce, toon: one link of a chain bolt, played once per hop (from = the last target, to = the next one).
// Anticipation: a small banded spark ball charges on the last target. Travel: a jagged sawtooth bolt in three flat
// bands (dark sleeve, saturated mid, near-white core) snaps across in 0.2 s, drawn tooth by tooth from the source to
// the target, so the hop reads as one jump; little star sparkles crackle off its head. Impact: a star flash on a dark
// backing star, a hard ring and short sparks on the target, and a bolt stub that kicks up and on toward the next
// target (the bounce). Dissipation: the bolt drains into the target (pieces die from the source end, the sleeve first,
// the core last) and a few sparks crackle on. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Draw calls: the bolt is flat-shaded tube meshes, and each mesh emitter is one draw call. So every tooth has the same
// shape (a steep rise from a line vertex, a long fall back from the next one) and a band is two emitters (all rises,
// all falls) that the projectile drops on the from-to line as it passes (the bounce stub is one more rise). Everything
// else is billboards and stretched sparks sharing a few batches (one order, one texture each).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const STEP = 1 / 60; // render step (spec/render-rig.json stepSeconds)
const SPAN = 2; // rig from/to distance (m); the zigzag is laid out for it and scales with the aim only in direction
const TRAVEL = 12 * STEP; // the bolt is drawn across in 0.2 s
const T0 = 7 * STEP - 0.001; // travel starts just before a step, so the projectile enters the phase at s ~ 0
const T1 = T0 + TRAVEL + 0.0025; // a hair past step 12, so the bursts at the target vertex (step 12) still fire in travel
const IMPACT_END = T1 + 0.14;
const DURATION = 0.78;

/** Teeth of the zigzag: vertices on the from-to line every GAP_STEPS render steps of travel (the source end, three inner
 * ones, the target end). */
const TEETH = 4;
const GAP_STEPS = 12 / TEETH;
const GAP = SPAN / TEETH;
/** Each tooth: a steep rise (forward from a line vertex) and a long shallow fall (back from the next vertex), meeting
 * at the apex H above the line, RISE_X along it: a slanted sawtooth, the hard N strokes of a drawn lightning bolt. */
const H = 0.28;
const RISE_X = 0.16;
const deg = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const RISE = { deg: deg(H, RISE_X), len: Math.hypot(H, RISE_X) };
const FALL = { deg: 180 - deg(H, GAP - RISE_X), len: Math.hypot(H, GAP - RISE_X) };

/** A tube mesh `len` long along its +Y from its pivot. */
const tube = (radius: number, len: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: len, segments: 12 });
/** rotation3d that lays the tube's +Y at `deg` in the XY plane (from +X, counter-clockwise) and turns the middle of the
 * disc mask's u range towards the camera (rounded ends, straight sides). Euler XYZ of Rz(deg - 90) * Ry(90). */
function lay(deg: number): [number, number, number] {
  const d = ((deg % 360) + 360) % 360;
  if (d < 90 || d > 270) return [90, d > 270 ? d - 360 : d, -90];
  return [-90, 180 - d, 90];
}

/** Bursts on the projectile as it passes line vertices `from..to` (vertex k at GAP_STEPS * k render steps of travel;
 * spawned half a step early, so the particle takes the projectile position at the vertex). */
const passes = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ time: Math.max(0, (GAP_STEPS * (from + i) - 0.5) * STEP), count: 1 }));

type Band = { id: string; r: number; order: number; life: number; color: (p: Palette) => Gradient };
const BANDS: Band[] = [
  // Sleeve: the dark outline band, so the bolt reads on a light background; dies first.
  { id: 'sleeve', r: 0.09, order: 0, life: 0.32, color: (p) => bandsAt([[0, p[2], 1], [0.12, p[1], 1]]) },
  // Mid: the saturated body.
  { id: 'mid', r: 0.054, order: 1, life: 0.38, color: (p) => bandsAt([[0, p[4], 1], [0.12, p[2], 1], [0.42, p[3], 1], [0.52, p[2], 1]]) },
  // Core: near white with an on-twos flicker; dies last, as a thread.
  { id: 'core', r: 0.024, order: 2, life: 0.44, color: (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.5, p[4], 1], [0.8, p[3], 1]]) },
];

/** The bolt: per band one emitter of rises (from vertices 0..TEETH) and one of falls (back from vertices 1..TEETH),
 * the last rise kicking up from the target: the bounce stub, the first stroke of the next hop,
 * all spawned on the line by the projectile. Every piece of one emitter has the same angle and length, so a band is
 * two draw calls, not one per piece. Pieces are overlong by most of a radius, so the rounded ends close the corners. */
const bolt = (p: Palette): Emitter[] =>
  BANDS.flatMap((b) =>
    ([['rise', RISE, 0, TEETH], ['fall', FALL, 1, TEETH]] as const).map(([kind, pc, from, to]): Emitter => ({
      id: `${b.id}_${kind}`, phase: 'travel', anchor: 'projectile', aim: true, loop: false, maxParticles: TEETH + 1,
      lifetime: b.life, speed: 0, size: 1, rate: 0, bursts: passes(from, to), rotation3d: lay(pc.deg),
      shape: { type: 'point' }, space: 'world',
      colorOverLifetime: b.color(p),
      sizeOverLifetime: [[0, 1.2], [0.08, 1], [1, 1]],
      render: { mode: 'mesh', mesh: tube(b.r, (pc.len + b.r * 0.9) / 0.9), texture: 'disc', blend: 'alpha', intensity: 1, order: b.order },
    })),
  );

const flare = (o: Pick<Emitter, 'id' | 'phase' | 'anchor' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});

const build = (p: Palette): Emitter[] => [
  // Anticipation: a small banded spark ball charges on the last target; motes rush in.
  flare({
    id: 'charge', phase: 'anticipation', anchor: 'source', lifetime: T0, size: 0.3,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.4, p[2], 1], [0.75, p[3], 1]]),
    sizeOverLifetime: [[0, 0.2], [0.7, 0.85], [0.85, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'motes', phase: 'anticipation', anchor: 'source', lifetime: 0.1, size: [0.04, 0.06], speed: -3, maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.4 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Launch: a hard star pops on the source as the bolt leaves.
  flare({
    id: 'launch', phase: 'travel', anchor: 'source', lifetime: 0.14, size: 0.6, rotation: [10, 10],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  ...bolt(p),
  // Crackle: tiny stars that pop off the bolt's head as it runs.
  flare({
    id: 'crackle', phase: 'travel', anchor: 'projectile', lifetime: [0.12, 0.2], size: [0.07, 0.11], speed: [0.6, 1.4], rate: 70,
    loop: true, maxParticles: 24, bursts: [], shape: { type: 'sphere', radius: 0.12 }, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Impact on the target: a dark backing star, a white star pop, a hard ring, short sparks.
  flare({
    id: 'hit_back', phase: 'impact', anchor: 'target', lifetime: 0.13, size: 1.05, rotation: [8, 8],
    colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'hit', phase: 'impact', anchor: 'target', lifetime: 0.14, size: 0.85, rotation: [8, 8],
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'hit_ring', phase: 'impact', anchor: 'target', lifetime: 0.12, size: 0.6, bursts: [{ time: 0.01, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.4, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  }),
  flare({
    id: 'sparks', phase: 'impact', anchor: 'target', lifetime: [0.16, 0.26], size: [0.05, 0.07], speed: [2.5, 4.2], maxParticles: 12,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.05 }, gravity: 5,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // The bounce: the bolt's rises go on with one more from the target (in bolt(), no draw calls of its own), the
  // first stroke toward the next target; a few sparks fly that way.
  flare({
    id: 'bounce_sparks', phase: 'impact', anchor: 'target', lifetime: [0.18, 0.26], size: [0.05, 0.07], speed: [0.3, 0.9], maxParticles: 6,
    bursts: [{ time: 0.04, count: 5 }], shape: { type: 'sphere', radius: 0.03 }, velocity: [2.4, 2.8, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Residue: a few sparks crackle on the target as the bolt drains into it.
  flare({
    id: 'residue', phase: 'dissipation', anchor: 'target', lifetime: [0.1, 0.16], size: [0.06, 0.1], speed: [0.3, 0.8], rate: 14,
    loop: true, maxParticles: 6, bursts: [], shape: { type: 'sphere', radius: 0.16 }, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'chain/bounce',
  style: 'toon',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T0 },
    { name: 'travel', start: T0, end: T1 },
    { name: 'impact', start: T1, end: IMPACT_END },
    { name: 'dissipation', start: IMPACT_END, end: DURATION },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: grads(LIGHTNING) }, arcane: { gradients: grads(ARCANE) } },
  emitters: build(LIGHTNING),
  lights: [
    { id: 'hit_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2], [0.5, 1.2], [1, 0.3]], range: 1.1 },
  ],
});
