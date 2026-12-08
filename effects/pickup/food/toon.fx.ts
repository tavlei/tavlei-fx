// pickup/food, toon, neutral: a food pickup. Loop (idle): a cartoon drumstick floats above the ground and bobs twice a
// loop (a little squash on each landing beat): a golden-brown meat lobe in three bands (mid, a light band up-left, a
// near-white shine) over a cream bone with two knobs, every part outlined dark brown with a tan rim outside, so it reads
// on both dark and light ground. Two puffs of warm steam curl up off the meat, a gold ring under it kicks on each
// landing and a twinkle pops on the meat's edge. Proc (collected): a lobed cream pop over a dark backing puff, a gold
// ground ring snaps out, white star sparks spray up and fall (the neutral element: clean sparks and rings) and
// golden-brown crumbs scatter and shrink away last. The food colours are fixed accents; the element tints the sparks.
// Idle tier: small. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Each part is a pair of sub emitters (outline, fill) fired at an invisible carrier's death on the part's centre
// (`carry`); the fills bob with one velocity and gravity, so the drumstick moves as one piece.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of neutral, dark to light. */
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;
const PROC_END = 1.0;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const CARRIER_LIFE = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', ...o,
});

/** Height of the drumstick's centre above the ground (metres). */
const Y0 = 0.7;
/** Scale of the drumstick (metres per layout unit). */
const S = 1.45;
/** Bob: every part leaves together and lands one bob later (vy = g T / 2), so a part dies where the next is born. */
const HOP_N = 2;
const HOP_T = LOOP_END / HOP_N;
const HOP_H = 0.1;
const HOP_G = (8 * HOP_H) / (HOP_T * HOP_T);
const HOP_V = (HOP_G * HOP_T) / 2;
const hop = (t: number) => HOP_V * t - (HOP_G * t * t) / 2;
/** Landing beat: a quick squash pop at the bottom of each bob; the same value at both ends, so no seam. */
const BOB_SIZE: [number, number][] = [[0, 1.07], [0.08, 0.95], [0.18, 1.02], [0.3, 1], [0.88, 1], [1, 1.07]];

/** The food's own colours (fixed accents, not element hues): golden-brown meat in three bands, a cream bone, a dark
 * brown outline and a warm tan rim outside it so the outline still separates on a dark background. */
const FOOD = {
  line: '#3a2414', rim: '#a8743a', meat: '#b0602a', lit: '#e09a48', shine: '#fff6e4', bone: '#e8d4ac',
} as const;
/** Warm ground ring and steam, a value band below the meat. */
const RING = ['#4a3018', '#9a6c34', '#b8884a'] as const;
const STEAM = ['#4a3a2c', '#8c7a64'] as const;

/** Part: centre (x, y from the drumstick centre), diameter, fill colour, draw order, optional outline (width, order)
 * and rim width (a tan shell under the outline at order -1). */
type Part = { id: string; x: number; y: number; d: number; c: string; order: number; o?: number; oOrder?: number; rim?: number };
/** Bone axis runs down-right from the meat; knobs sit across its end. */
const AX = [0.707, -0.707];
const NX = [0.707, 0.707];
const E = [0.27, -0.24];
const knob = (s: number): [number, number] => [E[0]! + NX[0]! * 0.065 * s + AX[0]! * 0.02, E[1]! + NX[1]! * 0.065 * s + AX[1]! * 0.02];
const PARTS: Part[] = [
  // Bone: three shaft discs and two knobs, cream, outlined dark brown with a tan rim outside.
  ...[0.12, 0.17, 0.22].map((t, i): Part => ({ id: `bone${i}`, x: t, y: -t + 0.02, d: 0.12, c: FOOD.bone, order: 1, o: 0.05, oOrder: 0, rim: 0.035 })),
  { id: 'knob0', x: knob(1)[0], y: knob(1)[1], d: 0.13, c: FOOD.bone, order: 1, o: 0.05, oOrder: 0, rim: 0.035 },
  { id: 'knob1', x: knob(-1)[0], y: knob(-1)[1], d: 0.13, c: FOOD.bone, order: 1, o: 0.05, oOrder: 0, rim: 0.035 },
  // Meat: a big round golden-brown lobe tapering into a smaller one toward the bone, outlined over the bone.
  { id: 'meat0', x: -0.06, y: 0.06, d: 0.46, c: FOOD.meat, order: 3, o: 0.06, oOrder: 2, rim: 0.04 },
  { id: 'meat1', x: 0.07, y: -0.05, d: 0.28, c: FOOD.meat, order: 3, o: 0.06, oOrder: 2, rim: 0.04 },
  // Light band: offset up-left, so the mid band shows as a shadow crescent at the lower right.
  { id: 'lit0', x: -0.1, y: 0.1, d: 0.32, c: FOOD.lit, order: 4 },
  { id: 'lit1', x: 0.04, y: -0.02, d: 0.14, c: FOOD.lit, order: 4 },
  // Shine: the near-white highlight up-left, the brightest thing in the loop (order 8 shares the crumbs' disc batch).
  { id: 'shine', x: -0.15, y: 0.16, d: 0.1, c: FOOD.shine, order: 8 },
];

const disc = (order: number, blend: 'alpha' | 'additive' = 'alpha') =>
  ({ mode: 'billboard' as const, texture: 'disc' as const, blend, intensity: 1, order });

/** The bobbing sub emitters of one part (outline behind, fill in front). */
const partSubs = (q: Part): Emitter[] => {
  const base = { sub: true, space: 'world' as const, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: HOP_T,
    velocity: [0, HOP_V, 0] as [number, number, number], gravity: HOP_G, sizeOverLifetime: BOB_SIZE };
  const fill = em({ ...base, id: q.id, size: q.d * S, colorOverLifetime: bandsAt([[0, q.c, 1]]), render: disc(q.order) });
  if (!q.o) return [fill];
  const outline = em({ ...base, id: `${q.id}_o`, size: (q.d + q.o) * S, colorOverLifetime: bandsAt([[0, FOOD.line, 1]]), render: disc(q.oOrder ?? 0) });
  if (!q.rim) return [outline, fill];
  return [em({ ...base, id: `${q.id}_r`, size: (q.d + q.o + q.rim) * S, colorOverLifetime: bandsAt([[0, FOOD.rim, 1]]), render: disc(-1) }), outline, fill];
};

/** An invisible loop carrier per part: it flies to the part's centre and fires the part's bands there, once a bob. */
const carrier = (q: Part): Emitter => em({
  id: `${q.id}_seed`, phase: 'loop', loop: true, space: 'world', lifetime: CARRIER_LIFE, size: 0.01,
  bursts: Array.from({ length: HOP_N }, (_, i) => ({ time: i * HOP_T, count: 1 })), velocity: carry([q.x * S, Y0 + q.y * S, 0], CARRIER_LIFE),
  subEmitters: [...(q.rim ? [`${q.id}_r`] : []), ...(q.o ? [`${q.id}_o`] : []), q.id].map((emitter) => ({ trigger: 'death' as const, emitter })),
  colorOverLifetime: HIDDEN, render: disc(0),
});

/** A one-shot carrier at `time` that fires `subs` at (x, y) in the drumstick frame (on the bob at that moment). */
const seedAt = (id: string, phase: 'loop' | 'proc', time: number, x: number, y: number, subs: string[], loop = phase === 'loop'): Emitter => em({
  id, phase, loop, space: 'world', lifetime: CARRIER_LIFE, size: 0.01, bursts: [{ time, count: 1 }],
  velocity: carry([x * S, Y0 + y * S + (loop ? hop((time + CARRIER_LIFE) % HOP_T) : 0), 0], CARRIER_LIFE),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), colorOverLifetime: HIDDEN, render: disc(0),
});

/** A flat ring lying on the ground plane, tipped `tilt` degrees toward the camera: an ellipse. */
const flatRing = (tilt: number, inner: number, order: number, outer = 1) => ({
  textureSheet: FLAT,
  rotation3d: [tilt, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});

/** Steam: a chain of three puffs launched sideways from one point curls up (negative gravity) as one stroke, each puff
 * stepping down in size; an outline twin with the same path sits behind. */
const STEAM_SIZE: [number, number][] = [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.6, 0.8], [0.8, 0.55], [1, 0]];
const steam = (id: string, vx: number, size: number, c: string, order: number): Emitter => em({
  id, sub: true, space: 'world', maxParticles: 4, lifetime: 0.66, size, bursts: [0, 0.12, 0.24].map((time) => ({ time, count: 1 })),
  velocity: [vx, 0.1, 0], gravity: -2.2, rotation: vx > 0 ? 25 : -25, colorOverLifetime: bandsAt([[0, c, 1]]),
  sizeOverLifetime: STEAM_SIZE, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const build = (p: Palette): Emitter[] => [
  // Idle ring: a warm flat ring under the drumstick that never leaves; it kicks out on each landing and eases back to
  // the same size by the next one (one ring per bob, same size at hand-over, so no jump). A dark edge band under a
  // gold band, a value band below the meat, so it holds on light ground.
  ...([['ring_o', 0.8, 1, bandsAt([[0, RING[0], 1]])], ['ring', 0.86, 0.95, bandsAt([[0, RING[1], 1]])]] as const)
    .map(([id, inner, outer, c], i) => em({
      id, phase: 'loop', loop: true, maxParticles: 3, lifetime: HOP_T + 0.02, size: 0.95, rate: 0,
      bursts: [{ time: 0.03, count: 1 }, { time: HOP_T + 0.03, count: 1 }], colorOverLifetime: c,
      sizeOverLifetime: [[0, 0.88], [0.07, 1.08], [0.2, 0.96], [0.32, 1], [0.6, 0.94], [1, 0.88]], ...flatRing(14, inner, i - 3, outer),
    })),
  ...PARTS.map(carrier),
  ...PARTS.flatMap(partSubs),
  // Steam: two puffs curl up off the meat each loop, one to the right, one to the left later (a warm grey puff over a
  // dark backing puff, a value band below the meat).
  seedAt('steam_r_seed', 'loop', 0.0, -0.02, 0.3, ['steam_r_o', 'steam_r']),
  seedAt('steam_l_seed', 'loop', 0.7, -0.12, 0.28, ['steam_l_o', 'steam_l']),
  steam('steam_r_o', 0.6, 0.36, STEAM[0], 2), steam('steam_r', 0.6, 0.27, STEAM[1], 3),
  steam('steam_l_o', -0.55, 0.36, STEAM[0], 2), steam('steam_l', -0.55, 0.27, STEAM[1], 3),
  // Twinkle: a four-point star pops on the meat's edge between bobs (a dark backing star under a cream face).
  seedAt('glint_seed', 'loop', 0.5, -0.24, 0.24, ['glint_back', 'glint']),
  seedAt('glint2_seed', 'loop', 1.3, 0.13, 0.14, ['glint_back', 'glint']),
  ...([['glint_back', 0.46, FOOD.line], ['glint', 0.34, FOOD.shine]] as const).map(([id, size, c]) => em({
    id, sub: true, space: 'world', maxParticles: 2, lifetime: 0.3, size, rotation: 45, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: [[0, 0.7], [0.2, 1.2], [0.45, 0.8], [0.8, 0.5], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 8 },
  })),
  // Proc: one carrier at the drumstick fires the pop, the sparks and the crumbs there.
  seedAt('collect_seed', 'proc', 0, 0, 0, ['pop_back', 'pop', 'sparks', 'crumbs_dark', 'crumbs']),
  // Proc: a lobed white pop over a dark backing puff, gone in a few frames.
  ...([['pop_back', 1.0 * S, bandsAt([[0, FOOD.line, 1]])], ['pop', 0.78 * S, bandsAt([[0, FOOD.shine, 1], [0.45, FOOD.lit, 1]])]] as const).map(
    ([id, size, colors], i) => em({
      id, sub: true, space: 'world', lifetime: 0.16, size, bursts: [{ time: 0, count: 1 }], colorOverLifetime: colors,
      rotation: 20, sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [0.6, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 9 + i },
    })),
  // Proc: a flat ground ring snaps out below and pops away (solid bands, dark edge, so it holds on light ground).
  ...([['snap_ring_o', 0.78, 1, bandsAt([[0, RING[0], 1]])], ['snap_ring', 0.84, 0.95, bandsAt([[0, RING[2], 1], [0.35, RING[1], 1]])]] as const)
    .map(([id, inner, outer, c], i) => em({
      id, phase: 'proc', lifetime: 0.36, size: 1.3, bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: c,
      sizeOverLifetime: [[0, 0.3], [0.3, 0.95], [0.6, 1.05], [1, 0]], ...flatRing(14, inner, i - 3, outer),
    })),
  // Proc: white star sparks spray up out of the pop and fall, stepping down in value.
  em({
    id: 'sparks', sub: true, space: 'world', maxParticles: 12, lifetime: [0.35, 0.5], size: [0.1, 0.14], speed: [2.0, 2.8],
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 1.6, 0], gravity: 5,
    rotation: [0, 360], colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 8 },
  }),
  // Proc: crumbs (golden-brown bits) scatter, fall, bounce on the ground and shrink away one by one, the last
  // layer to go.
  ...([['crumbs_dark', FOOD.meat, FOOD.line, [0.11, 0.14]], ['crumbs', FOOD.bone, FOOD.lit, [0.09, 0.12]]] as const).map(([id, c0, c1, size]) => em({
    id, sub: true, space: 'world', maxParticles: 10, lifetime: [0.4, 0.6], size: [size[0], size[1]], speed: [0.9, 1.3],
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 1.4, 0], gravity: 7,
    rotation: [0, 360], collision: { plane: 'ground', bounce: 0.35, dampen: 0.3, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, c0, 1], [0.55, c1, 1]]),
    sizeOverLifetime: [[0, 0.6], [0.1, 1.15], [0.25, 1], [0.55, 0.8], [0.75, 0.45], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 8 },
  })),
];
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/food',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: PROC_END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(NEUTRAL),
});
