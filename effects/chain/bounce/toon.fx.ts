// chain/bounce, toon: one link of a chain bolt, played once per hop (from = the last target, to = the next one).
// Anticipation: a small banded spark ball charges on the last target. Travel: a jagged bolt in two flat bands (a
// saturated sleeve that darkens, a near-white core) snaps across in 0.2 s, stroke by stroke from the source: it kinks
// to both sides of the from-to line at uneven heights and leans (three tooth shapes in an irregular order), a hard
// star pops at each kink vertex as the head passes and thin forks split off there. Impact: a star flash on a dark
// backing star and short sparks on the target, and a bolt stub that kicks up toward the next target (the bounce).
// Dissipation: the bolt drains into the target (pieces die from the source end, sleeve and core together, so the core
// keeps its outline on a light background) and a few sparks crackle on. Numbers are art, tuned by eye; none is a target.
//
// Draw calls: the bolt is flat-shaded tapered blade meshes (cones to a point), and each mesh emitter is one draw call. Every stroke
// of one emitter has one angle and length: a band is one rise and one fall emitter per tooth shape (2 x 3 x 2 = 12),
// dropped on the from-to line by the projectile. Everything else is billboards and stretched sprites in two batches.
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

/** The bolt: a jagged polyline that touches the from-to line at irregular vertices (render steps of travel) and kinks
 * out to one apex per tooth, alternating sides with uneven heights and leans. Three tooth shapes in an irregular
 * order (A B C A B), so the bolt has no repeating rhythm. Each tooth: a rise (from its first vertex to the apex) and a
 * fall (from its second vertex back to the apex). Gaps are in render steps (12 steps = SPAN). */
type Tooth = { gap: number; h: number; apex: number };
const SHAPES: Record<'A' | 'B' | 'C', Tooth> = {
  A: { gap: 3, h: 0.34, apex: 0.22 }, // tall, leaning back: a steep stroke up, a long one down
  B: { gap: 2, h: -0.2, apex: 0.72 }, // below, leaning forward: a long shallow stroke down, a steep one back
  C: { gap: 2, h: 0.13, apex: 0.45 }, // a short kink
};
const ORDER: (keyof typeof SHAPES)[] = ['A', 'B', 'C', 'A', 'B'];
const STEP_M = SPAN / 12;
/** Line vertices in render steps of travel: 0, 3, 5, 7, 10, 12. */
const VERTS = ORDER.reduce<number[]>((v, k) => [...v, v[v.length - 1]! + SHAPES[k].gap], [0]);
const deg = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const piece = (dx: number, dy: number) => ({ deg: deg(dy, dx), len: Math.hypot(dx, dy) });
const rise = (t: Tooth) => piece(t.gap * STEP_M * t.apex, t.h);
const fall = (t: Tooth) => piece(-t.gap * STEP_M * (1 - t.apex), t.h);

/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc: a tube draws one flat colour with square ends. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A blade mesh `len` long along its +Y from its pivot (the line vertex). Every stroke is a wedge, full width where
 * the bolt enters it and a sharp point where it leaves (the next stroke's wide end swallows the point): a rise is
 * wide at its pivot, a fall (laid from its later vertex back to the apex) is wide at the apex end. */
const blade = (kind: 'rise' | 'fall', radius: number, tip: number, len: number) => ({
  procedural: 'cone' as const, radiusBottom: kind === 'rise' ? radius : tip, radiusTop: kind === 'rise' ? tip : radius, height: len, segments: 12,
});
/** Width per tooth shape and stroke, so the strokes of the bolt are not one gauge. */
const WIDTH: Record<'A' | 'B' | 'C', { rise: number; fall: number }> = {
  A: { rise: 1.15, fall: 0.95 },
  B: { rise: 0.85, fall: 1.1 },
  C: { rise: 0.75, fall: 0.85 },
};
/** rotation3d that lays the tube's +Y at `deg` in the XY plane (from +X, counter-clockwise) and turns the middle of the
 * disc mask's u range towards the camera (rounded ends, straight sides). Euler XYZ of Rz(deg - 90) * Ry(90). */
function lay(deg: number): [number, number, number] {
  const d = ((deg % 360) + 360) % 360;
  if (d < 90 || d > 270) return [90, d > 270 ? d - 360 : d, -90];
  return [-90, 180 - d, 90];
}

/** Bursts on the projectile at line vertices (spawned half a step early, so the particle takes the projectile position
 * at the vertex). */
const at = (steps: number[]) => steps.map((k) => ({ time: Math.max(0, (k - 0.5) * STEP), count: 1 }));

type Band = { id: string; r: number; tip: number; reach: number; order: number; life: number; color: (p: Palette) => Gradient };
const BANDS: Band[] = [
  // Sleeve: a saturated stroke that darkens (the outline band, so the bolt and its white core read on a light
  // background); it dies with the core, piece by piece from the source end.
  { id: 'sleeve', r: 0.08, tip: 0.012, reach: 0.03, order: 0, life: 0.44, color: (p) => bandsAt([[0, p[1], 1]]) },
  // Core: near white with an on-twos flicker; drains to a thread from the source end.
  { id: 'core', r: 0.042, tip: 0, reach: 0.0, order: 1, life: 0.44, color: (p) => bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.45, p[3], 1], [0.58, p[4], 1]]) },
];

/** Per band and tooth shape: one emitter of rises and one of falls, spawned on the line by the projectile. Every piece
 * of one emitter has the same angle and length, so a band costs one draw call per shape and stroke, not per piece.
 * Pieces are overlong by most of a radius, so the rounded ends close the corners. The A rise fires once more at the
 * target: the bounce stub, the first stroke of the next hop. */
const bolt = (p: Palette): Emitter[] =>
  BANDS.flatMap((b) =>
    (Object.keys(SHAPES) as (keyof typeof SHAPES)[]).flatMap((k) => {
      const t = SHAPES[k];
      const idx = ORDER.flatMap((o, i) => (o === k ? [i] : []));
      const strokes = [
        ['rise', rise(t), [...idx.map((i) => VERTS[i]!), ...(k === 'A' ? [VERTS[VERTS.length - 1]!] : [])]],
        ['fall', fall(t), idx.map((i) => VERTS[i + 1]!)],
      ] as const;
      return strokes.map(([kind, pc, steps]): Emitter => ({
        id: `${b.id}_${k.toLowerCase()}_${kind}`, phase: 'travel', anchor: 'projectile', aim: true, loop: false,
        maxParticles: steps.length, lifetime: b.life, speed: 0, size: 1, rate: 0, bursts: at(steps), rotation3d: lay(pc.deg),
        shape: { type: 'point' }, space: 'world',
        colorOverLifetime: b.color(p),
        // Pop in, hold, then the blade retracts into its line vertex with an on-twos flicker (no square stubs).
        sizeOverLifetime: [[0, 1.2], [0.08, 1], [0.56, 1], [0.6, 0.6], [0.66, 0.85], [0.72, 0.45], [0.8, 0.55], [0.88, 0.2], [1, 0]],
        textureSheet: FLAT,
        render: { mode: 'mesh', mesh: blade(kind, b.r * WIDTH[k][kind], b.tip, pc.len + b.reach), texture: 'disc', blend: 'alpha', intensity: 1, order: b.order },
      }));
    }),
  );

/** Forks: short thin slivers off the inner vertices in random directions. Stretched sprites at a crawl (the length
 * is `size + speed * stretch`, the drift over a life is under 2 cm), so they batch with the sparks: no draw call of
 * their own (a mesh emitter's random rotation3d is one draw per emitter, not per particle). */
const forks = (p: Palette): Emitter => ({
  id: 'forks', phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 12,
  lifetime: [0.2, 0.3], speed: [0.05, 0.09], size: [0.026, 0.036], rate: 0,
  bursts: VERTS.slice(1, -1).map((k) => ({ time: (k - 0.5) * STEP, count: 3 })),
  shape: { type: 'sphere', radius: 0.01 }, space: 'world',
  colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[2], 1], [0.5, p[1], 1]]),
  sizeOverLifetime: [[0, 0.6], [0.1, 1.15], [0.3, 1], [1, 0.7]],
  render: { mode: 'stretched', stretch: 5, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
});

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
  forks(p),
  // Node stars: a small hard star pops at each kink vertex as the head passes (the bolt hitting its way across).
  flare({
    id: 'nodes', phase: 'travel', anchor: 'projectile', lifetime: 0.12, size: [0.3, 0.42], rotation: [-20, 20], maxParticles: 6,
    bursts: VERTS.slice(1, -1).map((k) => ({ time: (k - 0.5) * STEP, count: 1 })),
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.3, p[2], 1], [0.65, p[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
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
    id: 'sparks', phase: 'impact', anchor: 'target', lifetime: [0.16, 0.26], size: [0.05, 0.07], speed: [2.5, 4.2], maxParticles: 8,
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
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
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
});
