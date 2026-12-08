// environment_loop/embers, realistic (fire; idle): a patch of smouldering ground breathing out embers. On the ground a
// dark char patch with a noise-eroded outline (zone/surface's coat sheet, two copies at different turns) and glowing
// crack veins in it (zone/surface's vein sheet on a muted ember ramp, two copies breathing half a period apart); a few
// hot spots on the char breathe up toward pale yellow and back. Small
// low flames lick up now and then (the generated fire loop, textures/flipbooks/k6lite/fire_torch_a_s702.png, each on
// its own frame, mapped by brightness onto a desaturated blackbody ramp). Embers rise at two speeds, wander on the heat,
// flare once and wink out; they are alpha blended with a dark red-brown body so they also read on a light ground. Thin
// soot smoke (the pre-lit smoke_plume flipbook on a dark soot ramp, as in sky_strike/meteor) climbs, grows and shears
// downwind for a few seconds; a faint heat haze and a soft, desaturated flickering light. Seamless loop: one loop
// phase of P s; steady layers emit by rate, the ground layers live one period and are reborn identical, and frame 1
// already shows embers and smoke of all ages (prewarm: hidden carriers fly to where a particle of each age would be
// and spawn it there with the rest of its colour and size). Numbers are art, tuned by eye on the renders.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** Loop period (s). */
const P = 6;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** The flame atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

/** Clip brightness -> desaturated blackbody (as the campfire): soot-brown edges, red-brown, dull orange, pale yellow. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#2e221c', a: 1 },
  { t: 0.12, color: '#5a2814', a: 1 },
  { t: 0.28, color: '#a8582a', a: 1 },
  { t: 0.45, color: '#dc9a52', a: 1 },
  { t: 0.62, color: '#f4d08e', a: 1 },
  { t: 0.78, color: '#fff4dc', a: 1 },
];
/** Plume brightness -> warm soot greys (sky_strike/meteor SOOT): lit tops, shaded undersides, never pale. */
const SOOT: Gradient = [
  { t: 0, color: '#2a2522', a: 1 },
  { t: 0.45, color: '#4a423e', a: 1 },
  { t: 1, color: '#847a74', a: 1 },
];
/** Vein sheet heat -> glow (zone/surface realistic's ramp, muted for idle): dull red hairlines, orange cracks, a few
 * pale-yellow wide fissures. */
const VEIN_RAMP: Gradient = g(
  [0, '#3a0802', 1], [0.3, '#6a1a08', 1], [0.5, '#a8380e', 1], [0.7, '#d0702a', 1], [0.88, '#eaa452', 1], [1, '#f6d290', 1],
);
const COAT = { file: 'textures/procedural/zone_surface_coat.png' } as const;
const VEINS = { file: 'textures/procedural/zone_surface_veins.png' } as const;

// ---- prewarm: the steady state at frame 1 (as environment_loop/embers toon) ----
const curveAt = (c: Curve, f: number): number => {
  if (f <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
const curveTail = (c: Curve, f: number): Curve => {
  const v0 = curveAt(c, f) || 1;
  return [[0, curveAt(c, f) / v0], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v / v0])];
};
/** The part of a smooth gradient after `f`, remapped to 0..1 (colour and alpha interpolated at `f`). */
const gradTail = (gr: Gradient, f: number): Gradient => {
  let i = 0;
  while (i < gr.length - 1 && gr[i + 1]!.t <= f) i++;
  const a = gr[i]!, b = gr[Math.min(i + 1, gr.length - 1)]!;
  const u = b.t > a.t ? Math.min(1, Math.max(0, (f - a.t) / (b.t - a.t))) : 0;
  const mix = (x: string, y: string) =>
    '#' + [1, 3, 5].map((k) => Math.round(parseInt(x.slice(k, k + 2), 16) * (1 - u) + parseInt(y.slice(k, k + 2), 16) * u).toString(16).padStart(2, '0')).join('');
  return [{ t: 0, color: mix(a.color, b.color), a: a.a + (b.a - a.a) * u }, ...gr.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
};
const CARRY_LIFE = 0.05;
const lo = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[0]);
const hi = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[1]);
function prewarm(base: Emitter, groups: number): Emitter[] {
  const life = (lo(base.lifetime) + hi(base.lifetime)) / 2;
  const da = life / groups;
  const v = base.velocity ?? [0, 0, 0];
  const gr = base.gravity ?? 0;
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
      velocity: carry([v[0] * a, v[1] * a - 0.5 * gr * a * a, v[2] * a], CARRY_LIFE),
      colorOverLifetime: g([0, '#000000', 0], [1, '#000000', 0]), subEmitters: [{ trigger: 'death', emitter: `${id}_p` }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    });
    out.push({
      ...base, id: `${id}_p`, sub: true, phase: undefined, loop: false, maxParticles: count + 2, rate: 0,
      bursts: [{ time: 0, count }],
      lifetime: [Math.max(0.05, lo(base.lifetime) - a), Math.max(0.06, hi(base.lifetime) - a)],
      size: [s0 * c, s1 * c],
      shape: { type: 'sphere', radius: Math.max(r, (Math.abs(v[1] - gr * a) * da) / 2) },
      velocity: [v[0], v[1] - gr * a, v[2]],
      colorOverLifetime: gradTail(base.colorOverLifetime, f),
      ...(base.sizeOverLifetime ? { sizeOverLifetime: curveTail(base.sizeOverLifetime, f) } : {}),
    });
  }
  return out;
}

// ---- ground ----
const once = { speed: 0, rate: 0, shape: { type: 'point' }, space: 'local' } as const;
const coat: Emitter = {
  // Char: a dark burnt patch with a noise-eroded outline and soft holes (zone/surface's coat sheet), reborn identical
  // every period.
  id: 'coat', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, ...once, bursts: [{ time: 0, count: 1 }],
  lifetime: P, size: 1.5, rotation: 30, colorOverLifetime: g([0, '#1e1816', 0.95], [1, '#1e1816', 0.95]),
  render: { mode: 'horizontal', texture: COAT, blend: 'alpha', intensity: 1, order: -3 },
};
/** A second, smaller copy at another turn fills the first one's holes, so the char is solid round the fire. */
const coat2: Emitter = { ...coat, id: 'coat2', size: 1.1, rotation: 160 };
/** Vein breathing over a copy's life: swells, eases, swells again, fades. */
const VEIN_A: Gradient = white([[0, 0], [0.25, 0.85], [0.45, 0.45], [0.7, 0.75], [1, 0]]);
const veinRender = { mode: 'horizontal', texture: VEINS, blend: 'alpha', intensity: 1, material: 'veins', order: -2 } as const;
const veins: Emitter[] = [
  // Glowing cracks in the char: two copies at their own turns, half a period apart, so the glow wanders and breathes;
  // the first-period copy stands in for the second one until it starts.
  { id: 'veins_a', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, ...once, bursts: [{ time: 0, count: 1 }],
    lifetime: P, size: 1.35, rotation: 70, colorOverLifetime: VEIN_A, render: veinRender },
  { id: 'veins_b', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, ...once, bursts: [{ time: P / 2, count: 1 }],
    lifetime: P, size: 1.35, rotation: 200, colorOverLifetime: VEIN_A, render: veinRender },
  { id: 'veins_b0', phase: 'loop', anchor: 'source', loop: false, maxParticles: 1, ...once, bursts: [{ time: 0, count: 1 }],
    lifetime: P / 2, size: 1.35, rotation: 200, colorOverLifetime: white([[0, 0.51], [0.4, 0.75], [1, 0]]), render: veinRender },
];
const hot: Emitter = {
  // Hot spots on the coals: soft patches breathing from dull orange up to pale yellow and back down.
  id: 'hot', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [2.4, 3.2], speed: 0,
  size: [0.09, 0.15], rate: 1.6, bursts: [], shape: { type: 'circle', radius: 0.38 }, space: 'world', rotation: [0, 360],
  colorOverLifetime: g([0, '#8a2e10', 0], [0.25, '#c8622a', 0.7], [0.5, '#e8b068', 0.75], [0.75, '#c8622a', 0.6], [1, '#6a2410', 0]),
  sizeOverLifetime: [[0, 0.6], [0.5, 1.1], [1, 0.7]],
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
};

// ---- smoke ----
const smoke: Emitter = {
  // Thin soot: few pre-lit plume sprites that climb, grow and shear downwind for a few seconds, faint (idle).
  id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, lifetime: [3.5, 3.8],
  speed: [0, 0.02], size: [0.36, 0.48], rate: 4, bursts: [], rotation: [-25, 25],
  shape: { type: 'circle', radius: 0.18 }, space: 'world', velocity: [0.22, 0.32, 0],
  noise: { strength: 0.08, frequency: 0.5, scrollSpeed: 0.2, octaves: 1 },
  colorOverLifetime: white([[0, 0], [0.15, 0.34], [0.55, 0.26], [1, 0]]),
  sizeOverLifetime: [[0, 0.75], [0.4, 1.05], [1, 1.8]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume' },
};

// ---- flames ----
const licks: Emitter = {
  // Small low flames licking up off the bed: each on its own frame, size and lean, fading in and out.
  id: 'licks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, lifetime: [0.6, 1.0], speed: 0,
  size: [0.22, 0.34], rate: 3.2, bursts: [], rotation: [-10, 10], shape: { type: 'circle', radius: 0.2 },
  space: 'local', velocity: [0, 0.06, 0],
  colorOverLifetime: white([[0, 0], [0.2, 0.85], [0.6, 0.75], [1, 0]]),
  sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.75]],
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
  render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
};

// ---- embers ----
/** Ember colour: hot pale core, dull orange, deep red-brown body, one short flare, then out. */
const EMBER: Gradient = g(
  [0, '#ffe2a8', 0], [0.05, '#ffe2a8', 1], [0.2, '#f0a050', 1], [0.55, '#b44e1e', 1], [0.78, '#6a2410', 1],
  [0.84, '#f0a050', 1], [0.92, '#5a1e0c', 0.7], [1, '#3a140a', 0],
);
/** Wink-out size: holds, swells with the flare, then shrinks away. */
const WINK: Curve = [[0, 0.7], [0.1, 1], [0.78, 0.85], [0.85, 1.15], [1, 0.3]];
const embers: Emitter = {
  // Embers: a steady trickle rising off the bed on the heat, wandering, flaring once and winking out.
  id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 36, lifetime: [1.2, 1.9], speed: [0.05, 0.2],
  size: [0.05, 0.075], rate: 12, bursts: [], shape: { type: 'circle', radius: 0.35 }, space: 'world',
  velocity: [0.06, 0.45, 0], gravity: -0.04, noise: { strength: 0.6, frequency: 1.4, scrollSpeed: 0.6, octaves: 2 },
  colorOverLifetime: EMBER, sizeOverLifetime: WINK,
  render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.2 },
};
const drift: Emitter = {
  // Slow coals: a few bigger, dimmer flakes floating up and drifting downwind longer.
  id: 'drift', phase: 'loop', anchor: 'source', loop: true, maxParticles: 18, lifetime: [2.2, 2.7], speed: [0.03, 0.1],
  size: [0.06, 0.085], rate: 4, bursts: [], shape: { type: 'circle', radius: 0.4 }, space: 'world',
  velocity: [0.12, 0.26, 0], noise: { strength: 0.35, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: EMBER, sizeOverLifetime: WINK,
  render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.1 },
};

const haze: Emitter = {
  // Heat haze: one subtle shimmer rising over the flames (clear of the bed, which it would see through).
  id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 2, speed: 0, size: 0.6, rate: 1.5,
  bursts: [], shape: { type: 'point' }, space: 'local', velocity: [0, 0.4, 0],
  colorOverLifetime: white([[0, 0], [0.35, 0], [0.5, 0.7], [0.8, 0.6], [1, 0]]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
};

/** Light flicker over one period: slow, uneven breathing, same value at both ends. */
const flicker: [number, number][] = [
  [0, 0.6], [0.07, 0.5], [0.15, 0.68], [0.24, 0.54], [0.33, 0.64], [0.42, 0.46], [0.5, 0.6], [0.58, 0.52],
  [0.67, 0.7], [0.76, 0.52], [0.85, 0.64], [0.93, 0.54], [1, 0.6],
];

const emitters: Emitter[] = [
  coat, coat2, ...veins, hot,
  ...prewarm(smoke, 4), smoke,
  ...prewarm(licks, 1), licks,
  ...prewarm(drift, 5), drift,
  ...prewarm(embers, 5), embers,
  haze,
];

export default defineEffect({
  id: 'environment_loop/embers',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    veins: { nodes: [{ node: 'distortion', strength: 0.01, scale: 1.4, scroll: [0.01, 0.015] }, { node: 'ramp', input: 'luma', gradient: VEIN_RAMP }] },
    clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.2 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.01, scale: 4, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: '#d89868', intensity: flicker, range: 1.0 }],
});
