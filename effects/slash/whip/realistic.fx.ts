// slash/whip, realistic (physical, fire): one long thin lash. The lash unfurls from the handle in one S: over the top
// around the attacker, down through the middle and under the target, out to a tip low past it. It is one continuous
// stroke, thick at the handle and thinning toward the tip: segments laid along two tangent circles (one round the
// source, one round the target), one mesh per circle drawing a band of constant thickness (procedural whip_* textures),
// so the stroke is never cut into segments and has no beads or alpha lumps; it thins toward the tip and ends in a point.
// The lash grows out from the handle (each step's mesh covers the whole stretch grown so far and replaces the previous
// one, the front always a tapered tip), heats white as it cracks and cools as one, and a darker body under it keeps it
// readable on a light background. At the tip the whip cracks: a small radial snap (a
// tiny hot core inside an irregular burst, short streaks fanning out, mostly forward) and a dense directional spray of
// sparks flung forward that fall under gravity. Fire: the lash core is blackbody (white-yellow cooling to dull red), the
// crack throws a small blackbody burst and embers shed back along the lash. A layer that
// belongs to the other element is fully transparent. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'fire';
const ELS: El[] = ['physical', 'fire'];
type V3 = [number, number, number];

/** Per element: lash (hot, light, mid, low), body (element dark), sparks, smoke. Ramps: taxonomy/element.yaml. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; spark: [string, string, string, string]; smoke: [string, string] }
const PAL: Record<El, Pal> = {
  physical: { hot: '#fff6e4', light: '#f2c98a', mid: '#c88a4a', low: '#6e5a4a', dark: ['#2a2420', '#3e3630'], spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#7a6c5e', '#4e443a'] },
  fire: { hot: '#fff2c8', light: '#ffc86a', mid: '#e8742a', low: '#8a2a10', dark: ['#3a0a08', '#4a1a10'], spark: ['#fff2c8', '#ffb23a', '#ee5a14', '#7a1e08'], smoke: ['#5e524c', '#403834'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  // alpha only: the lash material's ramp gives the colour
  core: () => white([0, 1], [0.5, 1], [0.75, 0.75], [1, 0]),
  wave: (p) => g([0, '#ffffff', 1], [0.4, p.hot, 0.8], [1, p.light, 0]),
  body: (p) => g([0, p.dark[0], 0.9], [0.5, p.dark[1], 0.85], [1, p.dark[1], 0]),
  carrier: () => white([0, 0], [1, 0]),
  crack: (p) => g([0, '#ffffff', 1], [0.5, p.hot, 0.85], [1, p.light, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.2, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
    lick: () => g([0, '#fff6e0', 1], [0.2, '#ffd27a', 0.9], [0.5, '#e8742a', 0.6], [1, '#7a2a14', 0]),
  embers: () => g([0, '#fff6e0', 1], [0.2, '#ffd27a', 1], [0.5, '#e8742a', 1], [0.8, '#8a3014', 0.9], [1, '#4a1a0c', 0]),
};

type Layer = Emitter & { look: string; only?: El };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const DEG = 180 / Math.PI;
const r3 = (x: number) => Math.round(x * 1000) / 1000;

// ---- the S path: circle A round the source, then circle B round the target, tangent where they meet ----
/** Rig from/to are 2 apart along +x, so rA + rB = 2 puts the join on the line between them. */
const RA = 1.25;
const RB = 0.75;
/** Circle A from the handle (angle A0, behind and above the attacker) clockwise over the top to 0 deg (the join). */
const A0 = 115;
/** Circle B from 180 deg (the join) counter-clockwise under the target to B1 (the tip, low past the target). */
const B1 = 300;
const LA = (A0 / DEG) * RA;
const L = LA + ((B1 - 180) / DEG) * RB;
/** The drawn part of a lash piece's mesh (u in [0.12, 0.88]; tools/textures/procedural/slash_taper.py). */
const SPAN = 0.76;
/** The lash grows out in five steps (STEP s apart). Each piece is one mesh covering a whole stretch of the path, never
 * cut into segments: while the front is on circle A a piece runs from the handle to the front and the next step's piece
 * replaces it; then A stays whole (hard end at the join) and pieces on circle B run from the join to the front. The
 * front is always a tapered tip. [step, start, end (path length), width, texture, stays to the end]. */
type Piece = [step: number, s0: number, s1: number, w: number, tex: 'both' | 'handle' | 'tip', stays: boolean];
const STEPS = 5;
/** Where path point s sits: which anchor's circle, its radius and its angle (deg) there. */
const at = (s: number): { anchor: 'source' | 'target'; r: number; deg: number } =>
  s <= LA ? { anchor: 'source', r: RA, deg: A0 - (s / RA) * DEG } : { anchor: 'target', r: RB, deg: 180 + ((s - LA) / RB) * DEG };

/** Unfurl (effect seconds): the lash grows out over ~3 frames, one step every STEP s; the crack at the tip is the hit,
 * so the impact phase starts there (IMPACT). */
const STEP = 0.063;
const KNOT_T = (i: number) => r3(0.04 + i * STEP);
const IMPACT = r3(KNOT_T(STEPS - 1) + 0.02);
const TIP_T = 0.004;
/** Lash width on circle A and on circle B: B starts as thick as A ends (the textures taper 1 -> 0.92 over a piece). */
const WA = 0.7;
const WB = r3(WA * 0.92);
/** B starts this far before the join, under nothing but a sliver of A, so no gap shows there. */
const LAP = 0.03;
const PIECES: Piece[] = [
  [0, 0, LA / 3, WA, 'both', false],
  [1, 0, (2 * LA) / 3, WA, 'both', false],
  [2, 0, LA, WA, 'both', false],
  [3, 0, LA, WA, 'handle', true],
  [3, LA - LAP, LA + (L - LA) / 2, WB, 'tip', false],
  [4, LA - LAP, L, WB, 'tip', true],
];

/** The lash cools and fades as one: every segment's colour and alpha follow one schedule in effect time (not in its own
 * age), so neighbours always match where they overlap and no seams or lumps show. */
const LASH_END = r3(IMPACT + 0.13);
const BODY_END = r3(IMPACT + 0.24);
type Key = [t: number, color: string, a: number];
const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const mixHex = (a: string, b: string, f: number) =>
  '#' + hex(a).map((x, k) => Math.round(x + (hex(b)[k]! - x) * f).toString(16).padStart(2, '0')).join('');
/** The schedule's colour and alpha at effect time T. */
const sample = (keys: Key[], T: number): Key => {
  if (T <= keys[0]![0]) return [T, keys[0]![1], keys[0]![2]];
  for (let k = 1; k < keys.length; k++) {
    const [t1, c1, a1] = keys[k]!;
    const [t0, c0, a0] = keys[k - 1]!;
    if (T <= t1) { const f = (T - t0) / (t1 - t0); return [T, mixHex(c0, c1, f), a0 + (a1 - a0) * f]; }
  }
  const last = keys[keys.length - 1]!;
  return [T, last[1], last[2]];
};
/** A gradient over a particle born at `born` living `life` s that follows the effect-time schedule `keys`. */
const onClock = (keys: Key[], born: number, life: number): Gradient => {
  const ts = [born, ...keys.map((k) => k[0]).filter((x) => x > born && x < born + life), born + life];
  return ts.map((T) => { const [, color, a] = sample(keys, T); return { t: r3((T - born) / life), color, a: r3(a) }; });
};
const CORE_KEYS = (p: Pal): Key[] => [[0, p.light, 1], [IMPACT, p.hot, 1], [IMPACT + 0.05, p.light, 1], [LASH_END - 0.06, p.mid, 0.95], [LASH_END, p.low, 0]];
const BODY_KEYS = (p: Pal): Key[] => [[0, p.dark[0], 0.9], [LASH_END, p.dark[1], 0.85], [BODY_END, p.dark[1], 0]];
/** Piece life: a growing piece lives one STEP (the next step replaces it); the last step's pieces live to the end. */
const pieceLooks = (id: string, t: number, last: boolean) => {
  LOOKS[`core_${id}`] = (p) => onClock(CORE_KEYS(p), t, last ? LASH_END - t : STEP);
  LOOKS[`body_${id}`] = (p) => onClock(BODY_KEYS(p), t, last ? BODY_END - t : STEP);
};

/** One piece of the lash on its circle: a crescent mesh whose texture (whip_*) draws a band of constant absolute
 * thickness along its outer edge (a true circle) over the middle 76 % of its length. u runs along the path: clockwise on
 * circle A ([90, a, 0]), counter-clockwise on circle B ([270, -a, 0]). */
const spindle = (id: string, look: string, s: number, half: number, t: number, life: number, w: number, blend: 'additive' | 'alpha', intensity: number, material?: string, phase: 'anticipation' | 'impact' = 'impact', tex: Tex): Layer => {
  const c = at(s);
  return {
    id, look, phase, anchor: c.anchor, ...once(t), lifetime: life, size: 1,
    rotation3d: c.anchor === 'source' ? [90, r3(c.deg), 0] : [270, r3(-c.deg), 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r3(c.r + w * 0.17), width: r3(w), arc: r3(((2 * half) / c.r) * DEG), segments: 48 }, texture: tex, blend, intensity, cull: 'none', ...(material ? { material } : {}) },
  };
};


/** Tip of the lash and its direction of travel there (counter-clockwise tangent on circle B). */
const TIP: V3 = [r3(RB * Math.cos(B1 / DEG)), r3(RB * Math.sin(B1 / DEG)), 0];
const TAN: V3 = [r3(-Math.sin(B1 / DEG)), r3(Math.cos(B1 / DEG)), 0];
/** The crack carrier flies from the target to the tip in CARRY s and dies there at TIP_T, releasing the crack. */
const CARRY = 0.03;

/** Lash segments (tools/textures/procedural/slash_taper.py): constant thickness, hard ends; the tip variant tapers to a
 * point, the handle variant starts soft. */
type Tex = { readonly file: string };
const WHIP: Record<Piece[4], Tex> = {
  handle: { file: 'textures/procedural/whip_handle.png' },
  tip: { file: 'textures/procedural/whip_tip.png' },
  both: { file: 'textures/procedural/whip_both.png' },
};
/** The snap's hot core: a small irregular burst (slash_taper.py). */
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
const sub = (id: string, look: string, rest: Omit<Layer, 'id' | 'look' | 'sub' | 'anchor' | 'loop' | 'rate' | 'colorOverLifetime' | 'space' | 'shape'> & { shape?: Layer['shape'] }, only?: El): Layer =>
  ({ sub: true, id, look, anchor: 'target', loop: false, rate: 0, space: 'world', colorOverLifetime: [], shape: { type: 'point' }, ...rest, ...(only ? { only } : {}) }) as Layer;

const layers: Layer[] = [
  // ---- the lash: one mesh per circle per step, growing out along the S; it heats white as it cracks, cools and fades
  // as one, over a darker body a little wider than the core, so it has body width and reads on a light background ----
  ...PIECES.flatMap(([step, s0, s1, w, tex, stays], i): Layer[] => {
    const t = KNOT_T(step);
    const id = String(i);
    pieceLooks(id, t, stays);
    const half = (s1 - s0) / SPAN / 2;
    return [
      spindle(`body_${id}`, `body_${id}`, (s0 + s1) / 2, half, t, stays ? r3(BODY_END - t) : STEP, r3(w * 1.19), 'alpha', 1, undefined, 'anticipation', WHIP[tex]),
      spindle(`lash_${id}`, `core_${id}`, (s0 + s1) / 2, half, t, stays ? r3(LASH_END - t) : STEP, r3(w * 0.625), 'alpha', 1.3, undefined, 'anticipation', WHIP[tex]),
    ];
  }),
  // ---- the crack at the tip ----
  {
    id: 'carrier', look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(IMPACT + TIP_T - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: TIP.map((v) => r3(v / CARRY)) as V3,
    subEmitters: ['snap_core', 'snap', 'sparks', 'burst', 'embers'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  // the snap: a tiny hot core (a small irregular burst) and short streaks fanning out round it, mostly forward
  sub('snap_core', 'crack', { maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.07, speed: 0, size: 0.4, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]], render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 2.8 } }),
  // sparks flung forward off the tip in a directional spray, falling under gravity
  sub('sparks', 'sparks', { maxParticles: 38, bursts: [{ time: 0, count: 34 }], lifetime: [0.2, 0.45], speed: [0.4, 1.3], size: [0.016, 0.03],
    shape: { type: 'sphere', radius: 0.03 }, velocity: TAN.map((v) => r3(v * 1.6)) as V3, gravity: 8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'alpha', intensity: 1.5, order: 1 } }),
  sub('snap', 'crack', { maxParticles: 16, bursts: [{ time: 0, count: 14 }], lifetime: [0.06, 0.11], speed: [1.8, 4], size: [0.022, 0.036],
    shape: { type: 'sphere', radius: 0.02 }, velocity: TAN.map((v) => r3(v * 1.2)) as V3,
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.6 } }),
  // fire: a small blackbody burst at the crack, embers shed back along the lash, soot lingering
  sub('burst', 'lick', { maxParticles: 6, bursts: [{ time: 0, count: 5 }], lifetime: [0.18, 0.3], speed: [0.4, 1.1], size: [0.16, 0.26], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, velocity: TAN.map((v) => r3(v * 0.8)) as V3, gravity: -1, sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'burst_breakup' } }, 'fire'),
  sub('embers', 'embers', { maxParticles: 30, bursts: [{ time: 0, count: 26 }], lifetime: [0.6, 1.0], speed: [0.3, 0.9], size: [0.014, 0.026],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [-0.6, 0.5, 0], gravity: 0.6, noise: { strength: 0.5, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 } }, 'fire'),
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/whip',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    burst_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.35, scale: 2, scroll: [0, 0.3] },
        { node: 'noise', scale: 2.5, scroll: [0, 0.2], octaves: 3, seed: 8 },
        { node: 'dissolve', from: 0, to: 0.75, edge: 0.08, edgeColor: '#ffb060' },
      ],
    },
  },
  lights: [{ id: 'crack', anchor: 'target', phase: 'impact', color: 'element', range: 0.9, intensity: [[0, 0.1], [0.12, 0.7], [0.3, 0.2], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.08 }], hitstop: { seconds: 0.03 } },
});
