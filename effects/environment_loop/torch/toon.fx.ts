// environment_loop/torch, toon: a placed torch flame, one seamless loop. A wide teardrop flame in three flat bands
// (dense streams of hard discs that shrink and stretch as they rise: orange with red tongues, yellow, a cream core)
// whose tips sway and flick (slow shared noise plus red tongues that lick past the tip), rare embers, a steady trail of
// small two-tone smoke puffs and a flickering light. Frame 1 already shows the steady state (prewarm: hidden carriers
// fly to where a particle of each age would be and spawn it there with the tail of its colour and size), so frame 1
// matches frame 12. Numbers are art, tuned by eye on the renders; none is a target.
// Ember flicker is the textureSheet + flipbook blend: an 8x8 sheet over the procedural `noise` texture, so each frame is
// one noise cell and the blend fades between neighbouring cells (no atlas art is approved yet).
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Smoke: a light plum lobe over a dark plum body (two flat bands). */
const SMOKE = ['#7c6874', '#4a3a45'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s). Every steady layer lives well under P / 2, so the prewarm is gone before the seam check. */
const P = 2;

// ---- prewarm: the steady state at frame 1 (as in environment_loop/burning_wreck) ----
const curveAt = (c: Curve, f: number): number => {
  if (f <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
/** The part of a curve after `f`, remapped to 0..1 and divided by its value at `f` (0 stays 0). */
const curveTail = (c: Curve, f: number): { scale: number; curve: Curve } => {
  const v = curveAt(c, f);
  const v0 = v || 1;
  return { scale: v || 1, curve: [[0, v / v0], ...c.filter(([t]) => t > f).map(([t, x]): [number, number] => [(t - f) / (1 - f), x / v0])] };
};
const gradTail = (g: Gradient, f: number): Gradient => {
  let at = g[0]!;
  for (const k of g) if (k.t <= f) at = k;
  return [{ t: 0, color: at.color, a: at.a }, ...g.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
};
const CARRY_LIFE = 0.05;
const lo = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[0]);
const hi = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[1]);
/** Prewarm a steady stream `base`: `groups` hidden carriers fly at t = 0 to where a particle of age a would be and
 * each spawns `rate * da` particles there with the rest of its life, colour and size. */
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
    const s0 = typeof base.size === 'number' ? base.size : base.size[0];
    const s1 = typeof base.size === 'number' ? base.size : base.size[1];
    const tailC = base.sizeOverLifetime ? curveTail(base.sizeOverLifetime, f) : { scale: 1, curve: undefined };
    // A point stream with one particle per group stays a point (so nested puff bands stay nested).
    const exact = base.shape.type === 'point' && count === 1;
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
      size: [Math.max(0.001, s0 * tailC.scale), Math.max(0.001, s1 * tailC.scale)],
      shape: exact ? { type: 'point' } : { type: 'sphere', radius: Math.max(r, (Math.abs(v[1] - g * a) * da) / 2) },
      velocity: [v[0], v[1] - g * a, v[2]],
      colorOverLifetime: gradTail(base.colorOverLifetime, f),
      ...(tailC.curve ? { sizeOverLifetime: tailC.curve } : {}),
    });
  }
  return out;
}

/** Light flicker over the loop (0..1): uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1.5], [0.07, 1.25], [0.13, 1.6], [0.21, 1.35], [0.3, 1.5], [0.36, 1.15], [0.44, 1.55], [0.52, 1.4],
  [0.6, 1.65], [0.67, 1.3], [0.75, 1.45], [0.83, 1.2], [0.91, 1.55], [1, 1.5],
];

/** Slow shared noise: neighbouring flame discs drift together, so the whole tip sways instead of fizzing. */
const SWAY = { strength: 0.22, frequency: 0.55, scrollSpeed: 1.6, octaves: 1 as const };

// Smoke: a steady trail of small lobed puffs, hidden inside the flame for their first third, then rising above the tip;
// each puff is two flat bands, a dark plum body and a lighter lobe riding its upper half (same spawn, no noise, so the
// two stay nested).
const SMOKE_SIZE: Curve = [[0, 0], [0.3, 0], [0.38, 0.85], [0.8, 1.4], [1, 0]];
const smokeBase = {
  phase: 'loop', anchor: 'source', loop: true, lifetime: 1.5, speed: 0, rate: 3, bursts: [],
  shape: { type: 'point' }, space: 'world', sizeOverLifetime: SMOKE_SIZE,
} as const;
const smoke: Emitter = {
  ...smokeBase, id: 'smoke', maxParticles: 8, size: 0.27, velocity: [0.07, 1.0, 0], rotation: 20,
  colorOverLifetime: bandsAt([[0, SMOKE[1], 0.85], [0.75, SMOKE[1], 0.7]]),
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
};
const smokeHi: Emitter = {
  ...smokeBase, id: 'smoke_hi', maxParticles: 8, size: 0.15, velocity: [0.07, 1.07, 0], rotation: 50,
  colorOverLifetime: bandsAt([[0, SMOKE[0], 0.9], [0.75, SMOKE[0], 0.75]]),
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
};

const glow: Emitter = {
  // Warm glow behind the flame: the only soft layer, low alpha, about the flame's size.
  id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
  lifetime: 0.5, speed: 0, size: [0.75, 0.8], rate: 7, bursts: [],
  shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [
    { t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.14 }, { t: 0.7, color: F[2], a: 0.14 }, { t: 1, color: F[2], a: 0 },
  ],
  sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
};
const tongue: Emitter = {
  // Red tongues: thin licks that rise faster than the body and flick out past the tip, then shrink away.
  id: 'tongue', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
  lifetime: [0.42, 0.5], speed: 0, size: [0.2, 0.24], rate: 16, bursts: [],
  shape: { type: 'sphere', radius: 0.07 }, space: 'world', velocity: [0, 1.45, 0], gravity: -4,
  noise: { strength: 0.26, frequency: 0.9, scrollSpeed: 2.2, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[2], 1], [0.5, F[1], 1]]),
  sizeOverLifetime: [[0, 0.8], [0.15, 1], [1, 0]],
  render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const flame: Emitter = {
  // Outer band: a dense stream of discs that shrink as they rise, so together they draw one teardrop that
  // tapers to a point; orange, the top third red.
  id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 56,
  lifetime: [0.46, 0.5], speed: 0, size: [0.5, 0.52], rate: 90, bursts: [],
  shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 1.1, 0], gravity: -4,
  noise: SWAY,
  colorOverLifetime: bandsAt([[0, F[2], 1], [0.72, F[1], 1]]),
  sizeOverLifetime: [[0, 0.75], [0.1, 1], [1, 0.08]],
  render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const inner: Emitter = {
  // Middle band: a shorter yellow stream inside the outer one, swaying with it.
  id: 'inner', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
  lifetime: [0.36, 0.4], speed: 0, size: [0.36, 0.37], rate: 80, bursts: [],
  shape: { type: 'point' }, space: 'world', velocity: [0, 0.95, 0], gravity: -3.4,
  noise: { ...SWAY, strength: 0.16 },
  colorOverLifetime: bandsAt([[0, F[3], 1]]),
  sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.08]],
  render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const core: Emitter = {
  // Hot core: a short cream stream at the base, the brightest value of the effect.
  id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20,
  lifetime: [0.2, 0.24], speed: 0, size: [0.21, 0.23], rate: 50, bursts: [],
  shape: { type: 'point' }, space: 'world', velocity: [0, 0.6, 0], gravity: -2.5,
  colorOverLifetime: bandsAt([[0, F[4], 1]]),
  sizeOverLifetime: [[0, 0.85], [0.1, 1], [1, 0.15]],
  render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
};
const embers: Emitter = {
  // Embers: rare, small, drifting up; they twinkle through the noise flipbook.
  id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
  lifetime: [0.9, 1.3], speed: [0.2, 0.4], size: [0.03, 0.045], rate: 3, bursts: [],
  shape: { type: 'cone', angle: 25, radius: 0.1 }, space: 'world', velocity: [0, 1.1, 0],
  noise: { strength: 0.8, frequency: 2.2, scrollSpeed: 1, octaves: 1 },
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 12, startFrame: [0, 63] },
  colorOverLifetime: bandsAt([[0, F[4], 1], [0.35, F[3], 1], [0.75, F[2], 0.8]]),
  sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
  render: { mode: 'billboard', texture: 'noise', blend: 'additive', intensity: 3, material: 'ember' },
};

// Draw order is emitter order: glow and smoke behind, then the flame from the outer band in.
const emitters: Emitter[] = [
  ...prewarm(glow, 3), glow,
  ...prewarm(smoke, 5), smoke,
  ...prewarm(smokeHi, 5), smokeHi,
  ...prewarm(tongue, 4), tongue,
  ...prewarm(flame, 5), flame,
  ...prewarm(inner, 4), inner,
  ...prewarm(core, 2), core,
  embers,
];

export default defineEffect({
  id: 'environment_loop/torch',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // Hard, unlit flame bands; `soft` fades them where they touch scene geometry (the torch head).
    flame: { nodes: [{ node: 'soft', distance: 0.15 }] },
    ember: { nodes: [{ node: 'flipbook', blend: true }] },
    // Flat lobed puffs, alpha blended.
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters,
  lights: [
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker.map(([t, v]) => [t, v * 1.2] as [number, number]), range: 1.8 },
  ],
});
