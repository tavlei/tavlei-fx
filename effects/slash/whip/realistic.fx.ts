// slash/whip, realistic (physical, fire): one long thin lash. A faint dark lash hangs back behind the attacker, then the
// lash unfurls from the handle in one S: over the top around the attacker, down through the middle and under the target,
// out to a tip low past it. It is one continuous stroke, thick at the handle and thinning to a point at the tip: a chain
// of soft spindles laid along two tangent circles (one round the source, one round the target) with half-length overlap,
// so their soft tent profiles sum to an even line (no beads), each a little narrower than the one before. A white-hot
// band runs out along it to the tip (each spindle is born a beat after the previous one), the handle cools first, and a
// thin dark body under it keeps it readable on a light background. At the tip the whip cracks: a sharp flash stretched
// along the lash, 1-2 frames, a dense directional spray of sparks flung forward that fall under gravity, and a small
// ragged puff of shocked air/dust that drifts and fades. Fire: the lash core is blackbody (white-yellow cooling to dull
// red), the crack throws a small blackbody burst (generated fire-burst flipbook on a blackbody ramp), embers shed back
// along the lash and grey-brown soot lingers. A layer that belongs to the other element is fully transparent. Numbers are
// art, tuned by eye on the rig sheets; none is a target.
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
  core: () => white([0, 1], [0.3, 1], [0.6, 0.8], [1, 0]),
  wave: (p) => g([0, '#ffffff', 1], [0.4, p.hot, 0.8], [1, p.light, 0]),
  body: (p) => g([0, p.dark[0], 0.9], [0.45, p.dark[1], 0.7], [1, p.dark[1], 0]),
  carrier: () => white([0, 0], [1, 0]),
  crack: (p) => g([0, '#ffffff', 1], [0.5, p.hot, 0.85], [1, p.light, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.2, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
  puff: (p) => g([0, p.smoke[1], 0], [0.08, p.smoke[1], 0.7], [0.45, p.smoke[0], 0.4], [1, p.smoke[0], 0]),
  lick: () => g([0, '#fff6e0', 1], [0.2, '#ffd27a', 0.9], [0.5, '#e8742a', 0.6], [1, '#7a2a14', 0]),
  soot: () => g([0, '#4a403a', 0], [0.1, '#4a403a', 0.6], [0.5, '#5e524c', 0.35], [1, '#6a5e58', 0]),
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
/** Knots along the lash: three on circle A, two on circle B, the join midway between two knots (so no segment reaches
 * far past the join onto the other circle). Each segment spans one knot spacing either side: sin^2 at half overlap
 * sums to an even line (no beads); the last one ends exactly at the tip, so the lash thins to a point there. */
const DA = LA / 5;
const DB = (L - LA) / 3;
const KNOTS: [s: number, half: number][] = [
  ...[4.5, 3.5, 2.5, 1.5, 0.5].map((k): [number, number] => [LA - k * DA, DA]),
  ...[0.5, 1.5, 2.5].map((k): [number, number] => [LA + k * DB, DB]),
];
/** Where path point s sits: which anchor's circle, its radius and its angle (deg) there. */
const at = (s: number): { anchor: 'source' | 'target'; r: number; deg: number } =>
  s <= LA ? { anchor: 'source', r: RA, deg: A0 - (s / RA) * DEG } : { anchor: 'target', r: RB, deg: 180 + ((s - LA) / RB) * DEG };

/** Unfurl (effect seconds): the crack wave runs handle to tip over ~4 frames, each knot STEP s after the previous one;
 * the crack at the tip is the hit, so the impact phase starts there (IMPACT). */
const STEP = 0.034;
const KNOT_T = (i: number) => r3(0.03 + i * STEP);
const IMPACT = r3(KNOT_T(KNOTS.length - 1) + 0.02);
const TIP_T = 0.004;
/** Lash width per knot: thick at the handle, thin toward the tip (the band is ~1/5 of the mesh width). */
const WIDTH = [0.7, 0.64, 0.58, 0.52, 0.46, 0.4, 0.34, 0.28];

/** One segment of the lash on its circle: a crescent mesh whose texture draws a soft band along its outer edge (a
 * true circle) with sin^2 alpha along it, so segments at half overlap sum to one even line. */
const spindle = (id: string, look: string, s: number, half: number, t: number, life: number, w: number, blend: 'additive' | 'alpha', intensity: number, material?: string, phase: 'anticipation' | 'impact' = 'impact'): Layer => {
  const c = at(s);
  return {
    id, look, phase, anchor: c.anchor, ...once(t), lifetime: life, size: 1,
    rotation3d: [90, r3(c.deg), 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r3(c.r + w * 0.14), width: r3(w), arc: r3(((2 * half) / c.r) * DEG), segments: 24 }, texture: LASH, blend, intensity, cull: 'none', ...(material ? { material } : {}) },
  };
};


/** Tip of the lash and its direction of travel there (counter-clockwise tangent on circle B). */
const TIP: V3 = [r3(RB * Math.cos(B1 / DEG)), r3(RB * Math.sin(B1 / DEG)), 0];
const TAN: V3 = [r3(-Math.sin(B1 / DEG)), r3(Math.cos(B1 / DEG)), 0];
/** The crack carrier flies from the target to the tip in CARRY s and dies there at TIP_T, releasing the crack. */
const CARRY = 0.03;

/** Procedural lash band (tools/textures/procedural/lash_band.py): sin^2 along the arc, a soft band on the outer edge. */
const LASH = { file: 'textures/procedural/lash_band.png' } as const;
/** Slow drift for held streaks: FXIR length = size + speed x stretch. */
const CREEP = 0.06;
const sub = (id: string, look: string, rest: Omit<Layer, 'id' | 'look' | 'sub' | 'anchor' | 'loop' | 'rate' | 'colorOverLifetime' | 'space' | 'shape'> & { shape?: Layer['shape'] }, only?: El): Layer =>
  ({ sub: true, id, look, anchor: 'target', loop: false, rate: 0, space: 'world', colorOverLifetime: [], shape: { type: 'point' }, ...rest, ...(only ? { only } : {}) }) as Layer;

const layers: Layer[] = [
  // ---- the lash: soft segments laid along the S. A crack wave runs handle to tip: each segment is born white-hot as the
  // wave passes, cools through its element ramp behind it, and leaves a darker body a little
  // wider than the core that fades last, so the lash has body width and reads on a light background ----
  ...KNOTS.flatMap(([s0, half], i): Layer[] => {
    const t = KNOT_T(i);
    const w = WIDTH[i]!;
    return [
      spindle(`body_${i}`, 'body', s0, half, t, 0.3, w * 2, 'alpha', 1, undefined, 'anticipation'),
      spindle(`lash_${i}`, 'core', s0, half, t, 0.17, w, 'alpha', 1.2, 'lash', 'anticipation'),
    ];
  }),
  // ---- the crack at the tip ----
  {
    id: 'carrier', look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(IMPACT + TIP_T - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: TIP.map((v) => r3(v / CARRY)) as V3,
    subEmitters: ['crack_f', 'crack_b', 'snap', 'sparks', 'sparks_slow', 'puff', 'burst', 'embers', 'soot'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  // a sharp flash stretched along the lash at the tip: short ahead, long behind; 1-2 frames
  sub('crack_f', 'crack', { maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.15, speed: 0, size: 0.22,
    velocity: TAN.map((v) => r3(v * CREEP)) as V3, render: { mode: 'stretched', stretch: r3((0.42 - 0.22) / CREEP), texture: 'spark', blend: 'additive', intensity: 3 } }),
  sub('crack_b', 'crack', { maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.13, speed: 0, size: 0.18,
    velocity: TAN.map((v) => r3(-v * CREEP)) as V3, render: { mode: 'stretched', stretch: r3((0.3 - 0.18) / CREEP), texture: 'spark', blend: 'additive', intensity: 2.6 } }),
  // sparks flung forward off the tip in a directional spray, falling under gravity
  sub('sparks', 'sparks', { maxParticles: 34, bursts: [{ time: 0, count: 30 }], lifetime: [0.2, 0.5], speed: [0.5, 1.6], size: [0.016, 0.03],
    shape: { type: 'sphere', radius: 0.03 }, velocity: TAN.map((v) => r3(v * 1.6)) as V3, gravity: 8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'alpha', intensity: 1.5, order: 1 } }),
  sub('sparks_slow', 'sparks', { maxParticles: 14, bursts: [{ time: 0, count: 12 }], lifetime: [0.3, 0.6], speed: [0.3, 1.2], size: [0.014, 0.024],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [0.6, 0.4, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.2 } }),
  // the snap: short white streaks bursting out of the tip in every direction, one frame
  sub('snap', 'crack', { maxParticles: 9, bursts: [{ time: 0, count: 8 }], lifetime: [0.05, 0.08], speed: [4, 7], size: [0.03, 0.05],
    shape: { type: 'sphere', radius: 0.02 }, render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 2.6 } }),
  // a small eroded air-burst of shocked air and dust thrown out of the tip, stretched by its speed, slowing and fading
  sub('puff', 'puff', { maxParticles: 10, bursts: [{ time: 0, count: 8 }], lifetime: [0.5, 0.75], speed: [0.5, 1.2], size: [0.18, 0.3], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, velocity: TAN.map((v) => r3(v * 0.6)) as V3, gravity: -0.3, sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 1.8]],
    noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' } }),
  // fire: a small blackbody burst at the crack, embers shed back along the lash, soot lingering
  sub('burst', 'lick', { maxParticles: 6, bursts: [{ time: 0, count: 5 }], lifetime: [0.18, 0.3], speed: [0.4, 1.1], size: [0.16, 0.26], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, velocity: TAN.map((v) => r3(v * 0.8)) as V3, gravity: -1, sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'burst_breakup' } }, 'fire'),
  sub('embers', 'embers', { maxParticles: 30, bursts: [{ time: 0, count: 26 }], lifetime: [0.6, 1.0], speed: [0.3, 0.9], size: [0.014, 0.026],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [-0.6, 0.5, 0], gravity: 0.6, noise: { strength: 0.5, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 } }, 'fire'),
  sub('soot', 'soot', { maxParticles: 6, bursts: [{ time: 0.03, count: 5 }], lifetime: [0.8, 1.0], speed: [0.1, 0.3], size: [0.2, 0.34], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [0.1, 0.4, 0], noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.6]], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' } }, 'fire'),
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
    // the lash: texture alpha picks the element ramp, so each spindle has a dark rim and a hot centre (reads on both backgrounds)
    lash: { nodes: [{ node: 'ramp', input: 'alpha', gradient: 'element' }] },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.2, scale: 1.2, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.1, scroll: [0, 0.04], octaves: 2, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.4, edge: 0.01, edgeColor: '#5a4e42' },
        { node: 'soft', distance: 0.5 },
      ],
    },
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
