// pickup/food, toon, neutral: a food pickup. Loop (idle): a cartoon drumstick floats above the ground and bobs twice a
// loop (a little squash on each landing beat): a round meat lobe (a dark outline, a mid band, a light band up-left and a
// white shine) over a bone with two knobs, every part outlined in a darker band. A faint glow sits behind it, two
// puffs of steam curl up off the meat, a flat ring breathes out on the ground below and a twinkle pops on the meat.
// Proc (collected): a lobed white pop over a dark backing puff, a flat ground ring snaps out, star sparks spray up and
// fall and crumbs scatter, bounce and shrink away last. Idle tier: small and low saturation. Numbers are art, tuned by
// eye on the factory renders; none is a target.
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

/** Part: centre (x, y from the drumstick centre), diameter, fill colour index, draw order, optional outline width. */
type Part = { id: string; x: number; y: number; d: number; c: number; order: number; o?: number; oc?: number; oOrder?: number; add?: number };
/** Bone axis runs down-right from the meat; knobs sit across its end. */
const AX = [0.707, -0.707];
const NX = [0.707, 0.707];
const E = [0.27, -0.24];
const knob = (s: number): [number, number] => [E[0]! + NX[0]! * 0.065 * s + AX[0]! * 0.02, E[1]! + NX[1]! * 0.065 * s + AX[1]! * 0.02];
const PARTS: Part[] = [
  // Glow: a faint additive disc behind the meat (the warm glow; it stays out of the way on light ground).
  { id: 'glow', x: -0.02, y: 0.02, d: 0.72, c: 3, order: -1, add: 0.008 },
  // Bone: three shaft discs and two knobs, light, outlined dark.
  ...[0.12, 0.17, 0.22].map((t, i): Part => ({ id: `bone${i}`, x: t, y: -t + 0.02, d: 0.12, c: 3, order: 1, o: 0.05, oc: 0, oOrder: 0 })),
  { id: 'knob0', x: knob(1)[0], y: knob(1)[1], d: 0.13, c: 3, order: 1, o: 0.05, oc: 0, oOrder: 0 },
  { id: 'knob1', x: knob(-1)[0], y: knob(-1)[1], d: 0.13, c: 3, order: 1, o: 0.05, oc: 0, oOrder: 0 },
  // Meat: a big round lobe tapering into a smaller one toward the bone (mid band), outlined dark over the bone.
  { id: 'meat0', x: -0.06, y: 0.06, d: 0.46, c: 2, order: 3, o: 0.06, oc: 0, oOrder: 2 },
  { id: 'meat1', x: 0.07, y: -0.05, d: 0.28, c: 2, order: 3, o: 0.06, oc: 0, oOrder: 2 },
  // Light band: offset up-left, so the mid band shows as a shadow crescent at the lower right.
  { id: 'lit0', x: -0.1, y: 0.1, d: 0.32, c: 3, order: 4 },
  { id: 'lit1', x: 0.04, y: -0.02, d: 0.14, c: 3, order: 4 },
  // Shine: a white highlight up-left on the meat (order 8 shares the crumbs' disc batch).
  { id: 'shine', x: -0.15, y: 0.16, d: 0.09, c: 4, order: 8 },
];

const disc = (order: number, blend: 'alpha' | 'additive' = 'alpha') =>
  ({ mode: 'billboard' as const, texture: 'disc' as const, blend, intensity: 1, order });

/** The bobbing sub emitters of one part (outline behind, fill in front). */
const partSubs = (q: Part, p: Palette): Emitter[] => {
  const base = { sub: true, space: 'world' as const, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: HOP_T,
    velocity: [0, HOP_V, 0] as [number, number, number], gravity: HOP_G, sizeOverLifetime: BOB_SIZE };
  const fill = em({ ...base, id: q.id, size: q.d * S, colorOverLifetime: bandsAt([[0, p[q.c]!, q.add ?? 1]]),
    render: disc(q.order, q.add ? 'additive' : 'alpha') });
  if (!q.o) return [fill];
  return [em({ ...base, id: `${q.id}_o`, size: (q.d + q.o) * S, colorOverLifetime: bandsAt([[0, p[q.oc ?? 0]!, 1]]), render: disc(q.oOrder ?? 0) }), fill];
};

/** An invisible loop carrier per part: it flies to the part's centre and fires the part's bands there, once a bob. */
const carrier = (q: Part): Emitter => em({
  id: `${q.id}_seed`, phase: 'loop', loop: true, space: 'world', lifetime: CARRIER_LIFE, size: 0.01,
  bursts: Array.from({ length: HOP_N }, (_, i) => ({ time: i * HOP_T, count: 1 })), velocity: carry([q.x * S, Y0 + q.y * S, 0], CARRIER_LIFE),
  subEmitters: (q.o ? [`${q.id}_o`, q.id] : [q.id]).map((emitter) => ({ trigger: 'death' as const, emitter })),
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
  // Idle ring: a flat ring breathes out round the spot under the drumstick on each landing: a dark edge band under a
  // light band, so it holds on light ground.
  ...([['ring_o', 0.8, 1, bandsAt([[0, p[1], 1]])], ['ring', 0.86, 0.95, bandsAt([[0, p[2], 1]])]] as const)
    .map(([id, inner, outer, c], i) => em({
      id, phase: 'loop', loop: true, maxParticles: 3, lifetime: 0.75, size: 0.9, rate: 0,
      bursts: [{ time: 0.02, count: 1 }, { time: HOP_T + 0.02, count: 1 }], colorOverLifetime: c,
      sizeOverLifetime: [[0, 0.4], [0.3, 0.85], [0.75, 1], [1, 0]], ...flatRing(14, inner, i - 3, outer),
    })),
  ...PARTS.map(carrier),
  ...PARTS.flatMap((q) => partSubs(q, p)),
  // Steam: two puffs curl up off the meat each loop, one to the right, one to the left later (a mid-grey puff over a
  // dark backing puff, a value band below the shine).
  seedAt('steam_r_seed', 'loop', 0.0, -0.02, 0.3, ['steam_r_o', 'steam_r']),
  seedAt('steam_l_seed', 'loop', 0.7, -0.12, 0.28, ['steam_l_o', 'steam_l']),
  steam('steam_r_o', 0.6, 0.36, p[1], 2), steam('steam_r', 0.6, 0.27, p[2], 3),
  steam('steam_l_o', -0.55, 0.36, p[1], 2), steam('steam_l', -0.55, 0.27, p[2], 3),
  // Twinkle: a small four-point star pops on the meat between bobs (a grey backing star under a white face).
  seedAt('glint_seed', 'loop', 0.5, -0.17, 0.18, ['glint_back', 'glint']),
  seedAt('glint2_seed', 'loop', 1.3, 0.13, 0.14, ['glint_back', 'glint']),
  ...([['glint_back', 0.46, p[1]], ['glint', 0.34, p[4]]] as const).map(([id, size, c]) => em({
    id, sub: true, space: 'world', maxParticles: 2, lifetime: 0.3, size, rotation: 45, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: [[0, 0], [0.25, 1.2], [0.45, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 8 },
  })),
  // Proc: one carrier at the drumstick fires the pop, the sparks and the crumbs there.
  seedAt('collect_seed', 'proc', 0, 0, 0, ['pop_back', 'pop', 'sparks', 'crumbs_dark', 'crumbs']),
  // Proc: a lobed white pop over a dark backing puff, gone in a few frames.
  ...([['pop_back', 1.0 * S, bandsAt([[0, p[1], 1], [0.55, p[0], 1]])], ['pop', 0.78 * S, bandsAt([[0, p[4], 1], [0.45, p[3], 1]])]] as const).map(
    ([id, size, colors], i) => em({
      id, sub: true, space: 'world', lifetime: 0.16, size, bursts: [{ time: 0, count: 1 }], colorOverLifetime: colors,
      rotation: 20, sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [0.6, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 9 + i },
    })),
  // Proc: a flat ground ring snaps out below and pops away (solid bands, dark edge, so it holds on light ground).
  ...([['snap_ring_o', 0.78, 1, bandsAt([[0, p[1], 1]])], ['snap_ring', 0.84, 0.95, bandsAt([[0, p[3], 1], [0.35, p[2], 1]])]] as const)
    .map(([id, inner, outer, c], i) => em({
      id, phase: 'proc', lifetime: 0.36, size: 1.3, bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: c,
      sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [0.8, 1.05], [1, 0]], ...flatRing(14, inner, i - 3, outer),
    })),
  // Proc: white star sparks spray up out of the pop and fall, stepping down in value.
  em({
    id: 'sparks', sub: true, space: 'world', maxParticles: 12, lifetime: [0.35, 0.5], size: [0.1, 0.14], speed: [2.0, 2.8],
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 1.6, 0], gravity: 5,
    rotation: [0, 360], colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 8 },
  }),
  // Proc: crumbs (dark and mid grey bits) scatter, fall, bounce on the ground and shrink away one by one, the last
  // layer to go.
  ...([['crumbs_dark', p[1], p[1], [0.07, 0.1]], ['crumbs', p[3], p[2], [0.06, 0.08]]] as const).map(([id, c0, c1, size]) => em({
    id, sub: true, space: 'world', maxParticles: 10, lifetime: [0.6, 0.95], size: [size[0], size[1]], speed: [0.8, 1.4],
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 1.4, 0], gravity: 7,
    rotation: [0, 360], collision: { plane: 'ground', bounce: 0.35, dampen: 0.3, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, c0, 1], [0.55, c1, 1]]),
    sizeOverLifetime: [[0, 0.6], [0.1, 1.15], [0.25, 1], [0.7, 0.85], [0.85, 0.5], [1, 0]],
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
