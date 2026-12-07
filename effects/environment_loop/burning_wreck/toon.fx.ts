// environment_loop/burning_wreck, toon (fire; idle): a charred wreck on scorched ground, still burning low. The wreck
// is a squat slate hull lump with three broken ribs sticking up at odd angles; a wide, low carpet of flame licks over it
// in three flat bands (orange with red tips, yellow, a small cream heart) with one taller tongue in the middle; a heavy
// column of lobed slate smoke (darker at the base, lighter and thinner as it climbs, leaning a little downwind) rolls up
// out of the flames; a few star embers pop up and a warm light flickers. Under it all a scorch patch and a dull red
// heat glow. Seamless loop: the whole effect is one loop phase; steady layers emit by rate, the wreck pieces live
// exactly one period and are reborn identical, and frame 1 already shows the standing column (prewarm: hidden carriers
// fly to the height a particle of each age would have reached and spawn it there with the tail of its colour and size).
// Numbers are art, tuned by eye on the factory renders; none is a target.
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
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.2));
/** Smoke: a cool slate-plum ramp, far less saturated than the fire, mid values so it reads on both backgrounds. */
const SMOKE = ['#4e4756', '#5f5967', '#78727f'] as const;
/** Wreck: charred slate, dark but well above the background black. */
const HULL = '#4a3f47';
const HULL_TOP = '#5d4f55';
const RIB = '#3e343c';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s). Every steady layer lives at most P / 2, so the prewarm is gone before the seam check. */
const P = 4;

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

// ---- the wreck: persistent flat-coloured meshes, one per period, reborn identical ----
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const piece = (id: string, color: string, mesh: NonNullable<Emitter['render']['mesh']>, rot: [number, number, number], order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: P, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation3d: rot, textureSheet: FLAT,
  colorOverLifetime: bandsAt([[0, color, 1]]),
  render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
});
/** A flat lobed patch on the ground (persistent). */
const patch = (id: string, size: number, color: string, a: number, rot: number, order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: P, speed: 0, size, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation: rot,
  colorOverLifetime: bandsAt([[0, color, a]]),
  render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const ground: Emitter[] = [
  // Scorch: a wide lobed patch of burnt ground, warm and see-through (not a black stain).
  patch('scorch', 2.0, '#5a3a32', 0.42, 20, -4),
  // Heat glow: a dull red lobed patch under the hull, where the fire has the ground glowing.
  patch('heat', 1.25, F[1]!, 0.75, 75, -3),
];
const wreck: Emitter[] = [
  // Hull: a squat, tilted five-sided lump, its top a step lighter (a second, smaller lump inside it).
  piece('hull', HULL, { procedural: 'cone', radiusBottom: 0.62, radiusTop: 0.42, height: 0.22, segments: 5 }, [6, 20, -8], -2),
  piece('hull_top', HULL_TOP, { procedural: 'cone', radiusBottom: 0.42, radiusTop: 0.24, height: 0.27, segments: 5 }, [6, 20, -8], -2),
  // Ribs: three broken spars poking up out of the fire at odd angles.
  piece('rib_a', RIB, { procedural: 'cone', radiusBottom: 0.075, radiusTop: 0.025, height: 0.95, segments: 5 }, [10, 0, 32], -2),
  piece('rib_b', RIB, { procedural: 'cone', radiusBottom: 0.07, radiusTop: 0.022, height: 0.8, segments: 5 }, [-12, 0, -38], -2),
  piece('rib_c', RIB, { procedural: 'cone', radiusBottom: 0.065, radiusTop: 0.02, height: 0.62, segments: 5 }, [28, 0, 12], -2),
];

// ---- steady layers ----
const smoke: Emitter = {
  // Heavy column: lobed puffs hidden in the flames for their first fifth, then rolling up, swelling, leaning downwind;
  // darker at the base, a step lighter and thinner up high.
  id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
  lifetime: [1.75, 1.9], speed: 0, size: [0.34, 0.4], rate: 11, bursts: [],
  shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0.14, 0.86, 0], rotation: [0, 360],
  noise: { strength: 0.18, frequency: 0.7, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: bandsAt([[0, SMOKE[0], 0.92], [0.42, SMOKE[1], 0.86], [0.74, SMOKE[2], 0.6]]),
  sizeOverLifetime: [[0, 0], [0.16, 0], [0.24, 0.85], [1, 1.6]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
};
const flame: Emitter = {
  // Outer band: a wide, low carpet of short tongues over the hull; orange, red tips.
  id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 80,
  lifetime: [0.38, 0.46], speed: 0, size: [0.22, 0.27], rate: 120, bursts: [],
  shape: { type: 'circle', radius: 0.42 }, space: 'world', velocity: [0, 0.62, 0], gravity: -2,
  noise: { strength: 0.12, frequency: 1.1, scrollSpeed: 0.9, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[2]!, 1], [0.7, F[1]!, 1]]),
  sizeOverLifetime: [[0, 0.75], [0.1, 1], [1, 0.2]],
  render: { mode: 'stretched', stretch: 0.28, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const tongue: Emitter = {
  // One taller tongue in the middle, so the fire has a peak over the hull.
  id: 'tongue', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
  lifetime: [0.5, 0.58], speed: 0, size: [0.28, 0.32], rate: 45, bursts: [],
  shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 1.0, 0], gravity: -2.5,
  noise: { strength: 0.12, frequency: 1.1, scrollSpeed: 0.9, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[2]!, 1], [0.72, F[1]!, 1]]),
  sizeOverLifetime: [[0, 0.75], [0.1, 1], [1, 0.18]],
  render: { mode: 'stretched', stretch: 0.24, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const inner: Emitter = {
  // Middle band: yellow tongues inside.
  id: 'inner', phase: 'loop', anchor: 'source', loop: true, maxParticles: 50,
  lifetime: [0.3, 0.36], speed: 0, size: [0.16, 0.19], rate: 80, bursts: [],
  shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.6, 0], gravity: -2,
  noise: { strength: 0.12, frequency: 1.1, scrollSpeed: 0.9, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[3]!, 1]]),
  sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.1]],
  render: { mode: 'stretched', stretch: 0.18, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const core: Emitter = {
  // Hot core: a small, low cream heart, the brightest value of the effect.
  id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20,
  lifetime: [0.18, 0.22], speed: 0, size: [0.13, 0.15], rate: 40, bursts: [],
  shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.45, 0], gravity: -2,
  colorOverLifetime: bandsAt([[0, F[4]!, 1]]),
  sizeOverLifetime: [[0, 0.85], [0.1, 1], [1, 0.15]],
  render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const embers: Emitter = {
  // Embers: small hard stars popping up out of the fire and drifting with the smoke.
  id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
  lifetime: [0.8, 1.1], speed: [0.1, 0.4], size: [0.06, 0.08], rate: 7, bursts: [],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.12, 1.3, 0],
  noise: { strength: 0.8, frequency: 2, scrollSpeed: 1, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[3]!, 1], [0.4, F[2]!, 1], [0.8, F[1]!, 1]]),
  sizeOverLifetime: [[0, 1], [0.85, 0.8], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
};

/** Light flicker over one period: uneven beats, same value at both ends. */
const flicker: [number, number][] = [
  [0, 1.2], [0.06, 1.0], [0.13, 1.3], [0.21, 1.05], [0.3, 1.25], [0.38, 0.95], [0.47, 1.2], [0.55, 1.05],
  [0.63, 1.35], [0.72, 1.0], [0.8, 1.2], [0.9, 1.0], [1, 1.2],
];

// Back to front: ground, smoke (behind the fire), wreck, flame bands outer to inner, embers.
const emitters: Emitter[] = [
  ...ground,
  ...prewarm(smoke, 8), smoke,
  ...wreck,
  ...prewarm(flame, 4), flame,
  ...prewarm(tongue, 4), tongue,
  ...prewarm(inner, 3), inner,
  core,
  ...prewarm(embers, 4), embers,
];

export default defineEffect({
  id: 'environment_loop/burning_wreck',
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
    flame: { nodes: [{ node: 'soft', distance: 0.15 }] },
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters,
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 1.1 }],
});
