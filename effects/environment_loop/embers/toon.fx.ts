// environment_loop/embers, toon (fire; idle): a patch of smouldering ground breathing out embers. On the ground a
// bed of dark charcoal coals cut by cracks, under which molten seams glow orange to yellow and creep slowly (a noise
// scrolling one whole tile per period); between the coals hot spots slowly breathe up from orange to near-white.
// Out of it rise embers at three depths and speeds: small bright stars darting up close, mid sparks wobbling higher,
// and bigger coals floating slowly; each one swells a touch and winks out. Tiny tongues of flame lick up now and then,
// thin slate wisps of smoke drift off, and a warm light flickers. Seamless loop: one loop phase of P s; steady layers
// emit by rate, the ground layers live one period and are reborn identical, and frame 1 already shows embers of all
// ages (prewarm: hidden carriers fly to the height a particle of each age would have reached and spawn it there with
// the tail of its colour and size). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Fire ramp of taxonomy/element.yaml, dark to light, muted a little for the idle tier. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.25));

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

// ---- prewarm: the steady state at frame 1 ----
const curveAt = (c: Curve, f: number): number => {
  if (f <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
/** The part of a curve after `f`, remapped to 0..1 and divided by its value at `f`. */
const curveTail = (c: Curve, f: number): Curve => {
  const v0 = curveAt(c, f) || 1;
  return [[0, curveAt(c, f) / v0], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v / v0])];
};
/** The part of a hard-stop gradient after `f`, remapped to 0..1 (the band at `f` holds from 0). */
const gradTail = (g: Gradient, f: number): Gradient => {
  let at = g[0]!;
  for (const k of g) if (k.t <= f) at = k;
  return [{ t: 0, color: at.color, a: at.a }, ...g.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
};
const CARRY_LIFE = 0.05;
const lo = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[0]);
const hi = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[1]);
/**
 * Prewarm a steady stream `base` (rate, constant velocity, gravity, sphere shape): `groups` hidden carriers fire once at
 * time 0 and fly to the place a particle of age a would be; each spawns `rate * da` particles there, with the rest of
 * a steady particle's life, colour and size.
 */
function prewarm(base: Emitter, groups: number): Emitter[] {
  const life = (lo(base.lifetime) + hi(base.lifetime)) / 2;
  const da = life / groups;
  const v = base.velocity ?? [0, 0, 0];
  const g = base.gravity ?? 0;
  const r = base.shape.type === 'sphere' || base.shape.type === 'circle' ? base.shape.radius : 0;
  const out: Emitter[] = [];
  for (let k = 0; k < groups; k++) {
    const a = (k + 0.5) * da;
    const f = a / life;
    const id = `${base.id}_pre${k}`;
    const count = Math.max(1, Math.round(base.rate * da));
    const c = base.sizeOverLifetime ? curveAt(base.sizeOverLifetime, f) : 1;
    const s0 = typeof base.size === 'number' ? base.size : base.size[0];
    const s1 = typeof base.size === 'number' ? base.size : base.size[1];
    out.push({
      id, phase: 'loop', anchor: 'source', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
      lifetime: CARRY_LIFE, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world',
      velocity: carry([v[0] * a, v[1] * a - 0.5 * g * a * a, v[2] * a], CARRY_LIFE),
      colorOverLifetime: bandsAt([[0, '#000000', 0]]), subEmitters: [{ trigger: 'death', emitter: `${id}_p` }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    });
    out.push({
      ...base, id: `${id}_p`, sub: true, phase: undefined, loop: false, maxParticles: count + 2, rate: 0,
      bursts: [{ time: 0, count }],
      lifetime: [Math.max(0.05, lo(base.lifetime) - a), Math.max(0.06, hi(base.lifetime) - a)],
      size: [s0 * c, s1 * c],
      shape: { type: 'sphere', radius: Math.max(r, (Math.abs(v[1] - g * a) * da) / 2) },
      velocity: [v[0], v[1] - g * a, v[2]],
      colorOverLifetime: gradTail(base.colorOverLifetime, f),
      ...(base.sizeOverLifetime ? { sizeOverLifetime: curveTail(base.sizeOverLifetime, f) } : {}),
    });
  }
  return out;
}



/** Loop period (s). */
const P = 8;
const WISP = ['#857e8b', '#958f9b'] as const;
const ASH = ['#2a2224', '#3d3334', '#5a4a48'] as const;

const glow: Emitter = {
  // Molten seams under the coals: a slightly smaller lobed patch whose hot noise creeps slowly (one whole tile per
  // period), so the cracks between the coals glow orange to yellow and swell and ebb with no per-frame jumps.
  id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: P, speed: 0, size: 1.22, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation: 15,
  colorOverLifetime: bandsAt([[0, '#ffffff', 1]]),
  render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, material: 'seams', order: -3 },
};
const chunks: Emitter = {
  // Charcoal coals: a static noise cut leaves separate coals with yellow-hot rims; through the cracks the seams
  // glow through. The pattern does not move, so nothing reshuffles from frame to frame.
  id: 'chunks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: P, speed: 0, size: 1.4, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation: 15,
  colorOverLifetime: bandsAt([[0, '#ffffff', 1]]),
  render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, material: 'coals', order: -2 },
};
const hot: Emitter = {
  // Hot spots: glowing coals on the bed that slowly breathe up from orange to near-white and back down.
  id: 'hot', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [2.6, 3.4], speed: 0,
  size: [0.1, 0.15], rate: 1.4, bursts: [], shape: { type: 'circle', radius: 0.42 }, space: 'world', rotation: [0, 360],
  colorOverLifetime: bandsAt([[0, F[2]!, 1], [0.22, F[3]!, 1], [0.42, F[4]!, 1], [0.7, F[3]!, 1]]),
  sizeOverLifetime: [[0, 0], [0.12, 0.7], [0.42, 1.15], [0.5, 1], [0.85, 0.75], [1, 0]],
  render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
};
const wisps: Emitter = {
  // Thin slate wisps drifting off downwind, low and see-through.
  id: 'wisps', phase: 'loop', anchor: 'source', loop: true, maxParticles: 14, lifetime: [2.6, 3.2], speed: 0,
  size: [0.15, 0.2], rate: 1.5, bursts: [], shape: { type: 'circle', radius: 0.35 }, space: 'world',
  velocity: [0.18, 0.42, 0], rotation: [0, 360], noise: { strength: 0.15, frequency: 0.6, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: bandsAt([[0, WISP[0], 0.45], [0.5, WISP[1], 0.32], [0.8, WISP[1], 0.16]]),
  sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 2.4]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
};
const licks: Emitter = {
  // Tiny tongues of flame licking up off the bed: orange with a red tip, quick and snappy.
  id: 'licks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, lifetime: [0.26, 0.34], speed: 0,
  size: [0.06, 0.08], rate: 12, bursts: [], shape: { type: 'circle', radius: 0.32 }, space: 'world',
  velocity: [0, 0.55, 0], gravity: -2,
  colorOverLifetime: bandsAt([[0, F[3]!, 1], [0.5, F[2]!, 1]]),
  sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.4, 1], [1, 0.15]],
  render: { mode: 'stretched', stretch: 0.32, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
/** Wink-out size curve: holds, swells a touch, then is gone in a blink. */
const wink: Curve = [[0, 0.6], [0.08, 1], [0.8, 0.85], [0.88, 1.25], [0.94, 0.4], [1, 0]];
const deep: Emitter = {
  // Far, slow, bigger coals floating up with a short trail: cream going amber.
  id: 'deep', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, lifetime: [2.4, 3.0], speed: 0,
  size: [0.06, 0.075], rate: 3, bursts: [], shape: { type: 'circle', radius: 0.5 }, space: 'world',
  velocity: [0.08, 0.4, 0], noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.4, F[3]!, 1]]),
  sizeOverLifetime: wink,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
};
const mid: Emitter = {
  // Mid sparks wobbling higher with a short trail: near-white, then amber.
  id: 'mid', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, lifetime: [1.6, 2.1], speed: 0,
  size: [0.06, 0.075], rate: 5, bursts: [], shape: { type: 'circle', radius: 0.42 }, space: 'world',
  velocity: [0.05, 0.62, 0], noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.8, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.35, F[3]!, 1]]),
  sizeOverLifetime: wink,
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
};
const near: Emitter = {
  // Near, fast bright stars darting up: cream, then yellow; the brightest value of the effect.
  id: 'near', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: [0.85, 1.05], speed: 0,
  size: [0.08, 0.095], rate: 4, bursts: [], shape: { type: 'circle', radius: 0.3 }, space: 'world',
  velocity: [0, 1.1, 0], gravity: 0.4, noise: { strength: 0.35, frequency: 2, scrollSpeed: 1, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.5, F[3]!, 1]]),
  sizeOverLifetime: wink,
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
};

/** Light flicker over one period: slow, uneven breathing, same value at both ends. */
const flicker: [number, number][] = [
  [0, 0.9], [0.07, 0.75], [0.15, 1.0], [0.24, 0.8], [0.33, 0.95], [0.42, 0.7], [0.5, 0.9], [0.58, 0.8],
  [0.67, 1.05], [0.76, 0.78], [0.85, 0.95], [0.93, 0.8], [1, 0.9],
];

const emitters: Emitter[] = [
  glow, chunks,
  ...prewarm(hot, 4), hot,
  ...prewarm(wisps, 6), wisps,
  ...prewarm(deep, 6), deep,
  ...prewarm(licks, 2), licks,
  ...prewarm(mid, 5), mid,
  ...prewarm(near, 4), near,
];

export default defineEffect({
  id: 'environment_loop/embers',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // The coals: static coarse noise, cut away below 0.4 (the cracks), with a yellow-hot rim at the cut and two
    // charcoal bands with a lit top step above it.
    coals: {
      nodes: [
        { node: 'noise', scale: 0.9, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: bandsAt([[0, ASH[0], 1], [0.66, ASH[1], 1], [0.8, ASH[2], 1]]) },
        { node: 'dissolve', from: 0.4, to: 0.4, edge: 0.035, edgeColor: F[3]! },
      ],
    },
    // The seams: hot noise in three hard bands, creeping one whole tile per period.
    seams: {
      nodes: [
        { node: 'noise', scale: 1.4, scroll: [1 / P, 1 / P], octaves: 1, seed: 21 },
        { node: 'ramp', input: 'mask', gradient: bandsAt([[0, F[2]!, 1], [0.5, F[3]!, 1], [0.68, F[4]!, 1]]) },
      ],
    },
    flame: { nodes: [{ node: 'soft', distance: 0.1 }] },
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters,
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 1 }],
});
