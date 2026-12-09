// environment_loop/burning_wreck, realistic (fire; idle): a charred wreck still burning low under a heavy black smoke
// column. The wreck is a squat, tilted hull lump with two broken spars sticking up, dark charred grey with a dull
// fire-lit rim (a fresnel shell a hair larger than each piece). Flames from a generated steady fire loop (Kandinsky
// 6 Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/fire_torch_a_s702.png) lick
// up from behind its broken top edge, the clip's brightness mapped to a desaturated blackbody ramp (idle: muted); copies differ in size, lean and
// frame. Out of them climbs a column of the pre-lit procedural plume (textures/procedural/smoke_column_b.png, each sprite
// plays the clip once over its life: lit tops, shaded undersides) mapped to dark soot, growing, leaning downwind and
// thinning out over seconds. Embers rise and wink out, a dull glow sits under the fire, a large heat haze quad shimmers
// over it, and the firelight flickers on the wreck's rim and in a soft desaturated light. Seamless loop: the whole effect is
// one loop phase; steady layers emit by rate, the wreck lives one period and is reborn identical, and frame 1 already
// shows the standing column (hidden carriers place prewarm puffs at the height, size, alpha and clip frame a puff of
// that age would have). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const flat = (color: string, a = 1): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_column_b.png' } as const;
/** The fire atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;
/** Clip brightness -> desaturated blackbody (idle: muted): soot edges, deep red-brown, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#2a201b', a: 1 },
  { t: 0.12, color: '#542614', a: 1 },
  { t: 0.28, color: '#a0562c', a: 1 },
  { t: 0.45, color: '#d69652', a: 1 },
  { t: 0.62, color: '#f0cc8e', a: 1 },
  { t: 0.8, color: '#fff2dc', a: 1 },
];
/** Plume brightness -> heavy black soot: darker than the meteor's soot, lit tops still a step lighter. */
const SOOT: Gradient = [
  { t: 0, color: '#181513', a: 1 },
  { t: 0.45, color: '#302a27', a: 1 },
  { t: 1, color: '#5e5550', a: 1 },
];

/** Loop period (s) = the whole effect. Prewarm smoke is gone by ~P/2, before the seam check. */
const P = 6;
const STEP = 1 / 60;

// ---- prewarm helpers ----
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
  return [[0, 1], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v / v0])];
};
const alphaAt = (g: Gradient, f: number): number => curveAt(g.map((k): [number, number] => [k.t, k.a]), f);
const gradTail = (g: Gradient, f: number): Gradient =>
  [{ t: 0, color: g[0]!.color, a: alphaAt(g, f) }, ...g.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
const lo = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[0]);
const hi = (r: Emitter['lifetime']) => (typeof r === 'number' ? r : r[1]);
const CARRY_LIFE = 0.05;
/** Prewarm a steady plume stream: carriers fly to where a puff of age a would be and spawn it there, mid-clip. */
function prewarm(base: Emitter, groups: number): Emitter[] {
  const life = (lo(base.lifetime) + hi(base.lifetime)) / 2;
  const da = life / groups;
  const v = base.velocity ?? [0, 0, 0];
  const frames = base.textureSheet?.frames ?? 64;
  const out: Emitter[] = [];
  for (let k = 0; k < groups; k++) {
    const a = (k + 0.5) * da;
    const f = a / life;
    const id = `${base.id}_pre${k}`;
    const count = Math.max(1, Math.round(base.rate * da));
    const c = base.sizeOverLifetime ? curveAt(base.sizeOverLifetime, f) : 1;
    const s = (x: number) => x * c;
    out.push({
      id, phase: 'loop', anchor: 'source', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
      lifetime: CARRY_LIFE, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world',
      velocity: carry([v[0] * a, v[1] * a, v[2] * a], CARRY_LIFE),
      colorOverLifetime: flat('#000000', 0), subEmitters: [{ trigger: 'death', emitter: `${id}_p` }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    });
    out.push({
      ...base, id: `${id}_p`, sub: true, phase: undefined, loop: false, maxParticles: count + 2, rate: 0,
      bursts: [{ time: 0, count }],
      lifetime: [Math.max(0.1, lo(base.lifetime) - a), Math.max(0.12, hi(base.lifetime) - a)],
      size: typeof base.size === 'number' ? s(base.size) : [s(base.size[0]), s(base.size[1])],
      shape: { type: 'sphere', radius: 0.25 + 0.5 * v[1] * da },
      colorOverLifetime: gradTail(base.colorOverLifetime, f),
      ...(base.sizeOverLifetime ? { sizeOverLifetime: curveTail(base.sizeOverLifetime, f) } : {}),
      ...(base.textureSheet ? { textureSheet: { ...base.textureSheet, startFrame: Math.floor(frames * f), cycles: 1 - f } } : {}),
    });
  }
  return out;
}

// ---- the wreck: persistent meshes, one per period, reborn identical; a fire-lit fresnel rim shell over each ----
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type Mesh = { procedural: 'cone'; radiusBottom: number; radiusTop: number; height: number; segments: number };
const persist = { phase: 'loop' as const, anchor: 'source' as const, loop: true, maxParticles: 2, lifetime: P + STEP, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const }, space: 'local' as const };
const grow = (m: Mesh, k: number): Mesh => ({ ...m, radiusBottom: m.radiusBottom * k, radiusTop: m.radiusTop * k, height: m.height * k });
/** `rim` scales the firelight on the piece's silhouette (the hull's broad faces catch less of it than the thin spars). */
const piece = (id: string, color: string, mesh: Mesh, rot: [number, number, number], rim = 1): Emitter[] => [
  {
    ...persist, id, size: 1, rotation3d: rot, textureSheet: FLAT, colorOverLifetime: flat(color),
    render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    ...persist, id: `${id}_rim`, maxParticles: 3, lifetime: RIM, bursts: [0, 1, 2, 3].map((i) => ({ time: i * RIM, count: 1 })), size: 1, rotation3d: rot, textureSheet: FLAT, colorOverLifetime: RIM_FLICKER.map((k) => ({ ...k, a: k.a * rim })),
    render: { mode: 'mesh', mesh: grow(mesh, 1.02), texture: 'disc', blend: 'additive', intensity: 1, cull: 'back', material: 'rim' },
  },
];
/** Flipped upside down (x ~180): radiusBottom is its top at the source, radiusTop its foot below, so it sits under the flames. */
/** Fire-lit rim over a quarter period (a rim shell is reborn every RIM s): uneven beats, same value at both ends. */
const RIM = P / 4;
const RIM_FLICKER: Gradient = [[0, 0.42], [0.12, 0.2], [0.27, 0.56], [0.4, 0.26], [0.56, 0.6], [0.7, 0.22], [0.85, 0.5], [1, 0.42]]
  .map(([t, a]) => ({ t: t!, color: '#b05424', a: a! }));
const HULL: Mesh = { procedural: 'cone', radiusBottom: 0.36, radiusTop: 0.62, height: 0.32, segments: 6 };
const HULL_B: Mesh = { procedural: 'cone', radiusBottom: 0.2, radiusTop: 0.42, height: 0.24, segments: 5 };
const SPAR_A: Mesh = { procedural: 'cone', radiusBottom: 0.07, radiusTop: 0.025, height: 0.9, segments: 5 };
const SPAR_B: Mesh = { procedural: 'cone', radiusBottom: 0.06, radiusTop: 0.02, height: 0.7, segments: 5 };

// ---- steady layers ----
const smoke: Emitter = {
  // Heavy column: large pre-lit plume sprites rising out of the flames, swelling, leaning downwind and thinning out.
  id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 22,
  lifetime: [2.5, 2.9], speed: [0.03, 0.1], size: [1.4, 1.75], rate: 4.2, bursts: [], rotation: [-25, 25],
  shape: { type: 'sphere', radius: 0.22 }, space: 'world', velocity: [0.16, 0.4, 0],
  noise: { strength: 0.05, frequency: 0.5, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: white([[0, 0], [0.12, 0.9], [0.6, 0.85], [0.88, 0.45], [1, 0]]),
  sizeOverLifetime: [[0, 0.45], [0.4, 1], [1, 1.45]],
  // 52 of the 64 frames: the clip's last frames break into scraps, which read as puffs detached from the column.
  textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
};
const SHEET = { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] } as const;
const flames: Emitter = {
  // Low flames along the hull: copies of different size, lean and frame, fading in and out at different times.
  // Each starts small and hidden behind the hull, grows as it rises out of the broken top, and shrinks as it licks up.
  id: 'flames', phase: 'loop', anchor: 'source', loop: true, maxParticles: 26,
  lifetime: [1.0, 1.5], speed: 0, size: [0.6, 0.9], rate: 9, bursts: [], rotation: [-10, 10],
  shape: { type: 'sphere', radius: 0.34 }, space: 'local', velocity: [0, 0.55, 0],
  colorOverLifetime: white([[0, 0], [0.18, 0], [0.32, 0.92], [0.7, 0.85], [1, 0]]),
  sizeOverLifetime: [[0, 0.35], [0.35, 1], [1, 0.75]],
  textureSheet: SHEET,
  render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
};
const EMBER: Gradient = [{ t: 0, color: '#ffe2a8', a: 0 }, { t: 0.06, color: '#ffe2a8', a: 1 }, { t: 0.2, color: '#f0a050', a: 1 }, { t: 0.6, color: '#b44e1e', a: 1 }, { t: 1, color: '#4a1a0c', a: 0 }];
const embers: Emitter = {
  // Embers: sparks that rise off the fire with the smoke, wander and wink out.
  id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
  lifetime: [1.1, 1.8], speed: [0.1, 0.3], size: [0.03, 0.045], rate: 10, bursts: [],
  shape: { type: 'circle', radius: 0.35 }, space: 'world', velocity: [0.1, 0.8, 0], gravity: -0.1,
  noise: { strength: 0.8, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
  colorOverLifetime: EMBER,
  render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.2 },
};

/** Light flicker over one period: uneven beats, same value at both ends. */
const flicker: [number, number][] = [
  [0, 1.2], [0.05, 0.7], [0.11, 1.45], [0.17, 0.8], [0.24, 1.3], [0.31, 0.62], [0.38, 1.4], [0.45, 0.85],
  [0.52, 1.5], [0.6, 0.75], [0.67, 1.3], [0.74, 0.65], [0.82, 1.42], [0.9, 0.8], [0.95, 1.1], [1, 1.2],
];

// Back to front: smoke (behind the fire), glow, spars, flames, hull, haze, embers.
const emitters: Emitter[] = [
  ...prewarm(smoke, 7), smoke,
  {
    // Underlight: the foot of the column lit from below by the fire, warm plume shapes added over the soot that rise
    // with it and cool to nothing within about a metre (the lit tops stay the plume's own).
    ...smoke, id: 'underlight', maxParticles: 8, lifetime: [1.1, 1.4], size: [1.1, 1.35], rate: 4.5, noise: undefined,
    colorOverLifetime: white([[0, 0], [0.2, 0.55], [0.55, 0.3], [1, 0]]), sizeOverLifetime: [[0, 0.5], [1, 0.9]],
    render: { mode: 'billboard', texture: PLUME, blend: 'additive', intensity: 1, material: 'underlit', order: 0 },
  },
  {
    // Glow: a dull warm glow behind and under the fire, breathing as overlapping patches come and go.
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, lifetime: [1.2, 1.6], speed: 0,
    size: [0.9, 1.1], rate: 4.5, bursts: [{ time: 0, count: 4 }], rotation: [0, 360], shape: { type: 'circle', radius: 0.15 }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#8a4020', a: 0 }, { t: 0.35, color: '#8a4020', a: 0.16 }, { t: 0.7, color: '#6a3018', a: 0.12 }, { t: 1, color: '#6a3018', a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  ...piece('spar_a', '#302824', SPAR_A, [10, 0, -28]),
  ...piece('spar_b', '#2a2320', SPAR_B, [-18, 40, -52]),
  {
    // Flames (prewarm): full copies on the first frame, fading out at staggered times as the loop copies take over.
    ...flames, id: 'flames_pre', loop: false, shape: { type: 'sphere', radius: 0.2 }, // tighter: visible from birth, so none start under the hull
    maxParticles: 14, rate: 0, bursts: [{ time: 0, count: 8 }],
    lifetime: [0.2, 1.2], colorOverLifetime: white([[0, 0.85], [0.6, 0.85], [1, 0]]), sizeOverLifetime: [[0, 1], [1, 0.7]],
  },
  flames,
  // The hull draws over the flames' feet, so they lick up from behind its broken top edge.
  ...piece('hull', '#1a1513', HULL, [186, 25, -8], 0.5),
  ...piece('hull_b', '#161210', HULL_B, [172, -30, 16], 0.5),
  {
    // Char: a see-through noise shell a hair over the main hull, so its faces carry darker burnt patches.
    ...persist, id: 'hull_char', size: 1, rotation3d: [186, 25, -8], colorOverLifetime: flat('#050404', 0.85),
    render: { mode: 'mesh', mesh: grow(HULL, 1.01), texture: 'noise', blend: 'alpha', intensity: 1, cull: 'back' },
  },
  {
    // Heat haze: a subtle shimmer over the flame tips and the foot of the column.
    id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: 1.6, speed: 0, size: 1.7,
    rate: 2.5, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local', velocity: [0, 0.55, 0],
    colorOverLifetime: white([[0, 0], [0.35, 1], [0.8, 1], [1, 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Embers (prewarm): already rising on the first frame.
    ...embers, id: 'embers_pre', loop: false, rate: 0, maxParticles: 14, bursts: [{ time: 0, count: 8 }], lifetime: [0.3, 1.6],
    colorOverLifetime: EMBER.slice(1).map((k, i) => ({ ...k, t: i === 0 ? 0 : k.t })),
  },
  embers,
];

export default defineEffect({
  id: 'environment_loop/burning_wreck',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    // Underlight: plume brightness -> warm firelight (black adds nothing).
    underlit: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: [{ t: 0, color: '#000000', a: 1 }, { t: 0.4, color: '#3a1608', a: 1 }, { t: 1, color: '#9a4a1e', a: 1 }] }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    // Fire-lit rim: only the silhouette edges catch the glow.
    rim: { nodes: [{ node: 'fresnel', power: 3, bias: 0 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.02, scale: 3, scroll: [0, 0.8], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: '#d8a070', intensity: flicker, range: 0.85 }],
});
