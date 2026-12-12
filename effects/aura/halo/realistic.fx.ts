// aura/halo, realistic (defensive, a seamless loop): a crown of living energy floating above a unit's head. No clean
// ring: one dense hot arc front-right, a sparse cooler side and a gap back-left where it burns out (uneven radius,
// height and heat per spot). A soft warped additive glow follows the hot arc; small hot streaks (near-white where the
// energy is densest) crawl along the loop. Fire: tongues of the generated fire clip
// (textures/flipbooks/k6lite/fire_torch_a_s702.png on a blackbody ramp with dark red bases, so they hold on a light
// ground) of very different height, lean and clip speed, crowded on the hot arc and sparse elsewhere; ember streaks
// in a few jets; one subtle heat-haze quad. Lightning: forked arcs (procedural storm_bolt, alpha on a dark-rim to
// blue-white ramp, under an additive bloom of the same bolt) snap along the loop in flickering beats, crackle streaks
// flick off and fall. No smoke and no floor decal: a defensive buff, kept clean. A small light flickers.
// Loop: every layer is a steady looping emitter; one-shot prewarm copies fill frame 1. Numbers are art, tuned by eye
// on the renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const hidden: Gradient = g([0, '#000000', 0], [1, '#000000', 0]);

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
/** The fire atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

/** Loop period (s): the whole effect is one loop phase. */
const P = 4;

/** Halo centre above the source (the waist), its mean radius. */
const HEAD = 0.86;
const R = 0.61;
// Tilt the crown towards the viewer. Keep the flames and the bolt tangents on the same plane.
const slope = .13;

type El = 'fire' | 'lightning';
/** Which element shows each emitter (absent = both); the other element gets a hidden gradient. */
const ONLY: Record<string, El> = {};
/** Per-element gradients of the shared emitters. */
const LOOK: Record<string, Record<El, Gradient>> = {};
const only = (el: El, e: Emitter): Emitter => ((ONLY[e.id] = el), e);
const both = (e: Emitter, fire: Gradient, lightning: Gradient): Emitter => ((LOOK[e.id] = { fire, lightning }), { ...e, colorOverLifetime: fire });

// ---- The loop: uneven spots (angle jitter, radius 0.9..1.1 R, a little height wobble) and a heat weight per spot.
type Spot = { a: number; at: Vec3; tan: Vec3; heat: number };
const N = 14;
const JIT = [0.08, -0.12, 0.05, 0.14, -0.06, 0.1, -0.15, 0.02, 0.12, -0.08, 0.06, -0.03, 0.11, -0.1];
const RAD = [1.04, 0.93, 1.08, 0.97, 1.1, 0.95, 1.02, 0.9, 1.06, 0.99, 0.92, 1.07, 0.96, 1.03];
const DY = [0.01, -0.02, 0.03, 0, -0.03, 0.02, 0.04, -0.01, 0.02, -0.03, 0.01, 0.03, -0.02, 0];
/** Hot side front-right, a dimmer gap back-left: uneven intensity round the loop. */
/** One dense hot arc front-right, a sparse cooler side, a dead gap back-left (0 = no light there). */
const HEAT = [0.9, 1, 1, 1, 0.8, 0.5, 0.35, 0.46, 0.48, 0.37, 0, 0.36, 0.48, 0.6];
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const SPOTS: Spot[] = Array.from({ length: N }, (_, i) => {
  const a = ((i + JIT[i]!) / N) * 2 * Math.PI;
  const r = R * RAD[i]!;
  return {
    a,
    at: [r3(r * Math.cos(a)), r3(HEAD + DY[i]! - slope * r * Math.sin(a)), r3(r * Math.sin(a))],
    tan: [r3(-Math.sin(a)), r3(-slope * Math.cos(a)), r3(Math.cos(a))],
    heat: HEAT[i]!,
  };
});
const up = (v: Vec3, dy: number): Vec3 => [v[0], v[1] + dy, v[2]];
const scale = (v: Vec3, k: number): Vec3 => [r3(v[0] * k), r3(v[1] * k), r3(v[2] * k)];
const add = (a: Vec3, b: Vec3): Vec3 => [r3(a[0] + b[0]), r3(a[1] + b[1]), r3(a[2] + b[2])];

/** Hidden carrier life: it flies from the source to a spot and fires its sub emitters there on death. */
const SEED_S = 0.05;
const seedRender = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };
const seeds: Emitter[] = [];
/** A steady carrier (loop, rate per s) and its one-shot prewarm copy (`pre` at t = 0) to `at`, firing `subs`. */
function seed(id: string, at: Vec3, rate: number, pre: number, subs: string[]) {
  const base: Emitter = {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: Math.max(2, Math.ceil(rate * SEED_S * 4) + 2), rate,
    bursts: [], lifetime: SEED_S, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world',
    velocity: carry(at, SEED_S), colorOverLifetime: hidden,
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: seedRender,
  };
  if (rate > 0) seeds.push(base);
  if (pre > 0) seeds.push({ ...base, id: `${id}_pre`, loop: false, rate: 0, maxParticles: pre + 1, bursts: [{ time: 0, count: pre }] });
}
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'maxParticles'>): Emitter => ({
  sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0,
  shape: { type: 'point' }, space: 'world', colorOverLifetime: hidden, ...o,
} as Emitter);

// ---- Colours (element ramps, muted for the defensive tier).
/** Fire: blackbody on the clip's brightness, a warm red rim (no dark fringe), a white-yellow heart in the dense licks. */
const BLACKBODY: Gradient = g(
  [0, '#4a1408', 1], [0.22, '#7a2410', 1], [0.4, '#b84a1a', 1], [0.52, '#e8842e', 1],
  [0.64, '#f8b658', 1], [0.76, '#ffdc9a', 1], [0.88, '#fff2d6', 1], [1, '#fffaf0', 1],
);
/** Bolt alpha -> colour: the glow at the channel's edge goes dark indigo-grey (a thin rim), the channel blue-white. */
const BOLT_RAMP: Gradient = g([0, '#10141e', 1], [0.3, '#262e44', 1], [0.5, '#9cb0e0', 1], [0.72, '#e6eeff', 1], [1, '#ffffff', 1]);

// ---- Layers. Back to front within each draw order.
const subs: Emitter[] = [];

// Soft glow: wide, faint additive blobs along the loop that blur its silhouette (warped and noise-broken, no round halo).
subs.push(both(sub({
  id: 'glow', maxParticles: 48, lifetime: [1.3, 1.7], size: [0.4, 0.55], rotation: [0, 360],
  velocity: [0, 0.04, 0], sizeOverLifetime: [[0, 0.8], [0.5, 1], [1, 1.15]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -1 },
}), g([0, '#c4561e', 0], [0.4, '#b04a1a', 0.16], [1, '#8a2e10', 0]), g([0, '#9aaad6', 0], [0.4, '#7c8cc0', 0.065], [1, '#4a5488', 0])));

// Flame tongues (fire): licks of the fire clip rising off the loop at irregular spots (clusters and gaps), each spot its
// own size, life and turn; random clip frame. [loop fraction, radius factor, size factor, rate].
// A dense hot arc of tall overlapping flames front-right (0.03..0.3), a sparse side of small low licks, a gap
// (0.6..0.82) where the halo burns out, and a couple of medium flames closing back in.
const FLAME_AT: [f: number, r: number, m: number, rate: number][] = [
  [0.04, 1.0, 1.08, 1.4], [0.085, 1.04, 1.45, 2.0], [0.13, 0.95, 1.2, 1.7], [0.165, 1.02, 1.6, 2.2],
  [0.205, 0.97, 1.3, 1.8], [0.245, 1.05, 1.1, 1.5], [0.3, 0.96, 0.85, 1.1], [0.38, 1.02, 0.6, 0.7],
  [0.44, 1.0, 0.74, 1.2], [0.5, 0.97, 0.94, 1.45], [0.56, 1.04, 0.82, 1.2], [0.83, 0.98, 0.65, 1.1], [0.91, 1.0, 0.75, 0.9], [0.965, 0.95, 0.9, 1.1],
];
const flameSpots = FLAME_AT.map(([f, rf, m, rate], i) => {
  const a = f * 2 * Math.PI;
  const at: Vec3 = [r3(R * rf * Math.cos(a)), r3(HEAD + 0.085 + 0.04 * (m - 1) - slope * R * rf * Math.sin(a)), r3(R * rf * Math.sin(a))];
  subs.push(only('fire', sub({
    id: `flames${i}`, maxParticles: 8, lifetime: [0.6 + 0.15 * m, 0.83 + 0.3 * m], size: [r3(0.2 * m), r3(0.32 * m)],
    rotation: i % 2 ? [-16, 4] : [-4, 16], velocity: [0, r3(0.075 + 0.06 * m), 0], sizeOverLifetime: [[0, 0.55], [0.3, 1], [1, 0.75]],
    colorOverLifetime: white([0, 0], [0.2, 0.86], [0.65, 0.66], [1, 0]),
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS * (0.85 + 0.1 * (i % 3)), startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.05, material: 'fire', order: 0 },
  })));
  return { at, rate, i };
});

// Hot points: small bright motes crawling round the loop (each spot drifts along its tangent), near-white at birth.
const CORE_FIRE = g([0, '#fff2d0', 0], [0.12, '#ffb733', 1], [0.45, '#e95c0d', .88], [0.8, '#9d310c', .55], [1, '#8a2a10', 0]);
const CORE_LIGHTNING = g([0, '#ffffff', 0], [0.08, '#eef3ff', 0.38], [0.2, '#b4c4ea', 0.08], [0.32, '#e6eeff', 0.32], [0.5, '#a4b6e0', 0.08], [0.7, '#6a7cb0', 0.1], [1, '#3c4878', 0]);
const SWIRL = 0.54;
SPOTS.forEach((s, i) => {
  if (!s.heat) return;
  subs.push(both(sub({
    id: `core${i}`, maxParticles: 8, lifetime: [0.55, 0.8], size: [0.064, 0.093 + 0.034 * s.heat],
    shape: { type: 'sphere', radius: 0.025 }, velocity: add(scale(s.tan, SWIRL * (i % 3 ? 1 : 1.4)), [0, 0.09, 0]), noise: { strength: 0.055, frequency: 2.2, scrollSpeed: 0.8, octaves: 2 },
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.65, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
  }), CORE_FIRE, CORE_LIGHTNING));
});

// Arcs (lightning): forked channels snapping along the loop (stretched along the tangent), flickering: a dark-rimmed
// blue-white channel (alpha, reads on light) under a soft additive bloom of the same bolt (near-white heart on dark).
SPOTS.forEach((s, i) => {
  if (!s.heat) return;
  const arc = {
    maxParticles: 6, lifetime: [0.15, 0.24] as [number, number], speed: 0, velocity: scale(s.tan, i % 2 ? -1.3 : 1.3),
    textureSheet: { cols: 1, rows: 2, mode: 'fps' as const, fps: 0.001, startFrame: [0, 1.99] as [number, number] },
  };
  subs.push(only('lightning', sub({
    ...arc, id: `arc${i}`, size: [0.24, 0.34],
    colorOverLifetime: g([0, '#ffffff', 1], [0.2, '#ffffff', 0.6], [0.35, '#ffffff', 1], [0.55, '#ffffff', 0.55], [0.7, '#ffffff', 0.9], [1, '#ffffff', 0]),
    render: { mode: 'stretched', stretch: 0.3, texture: BOLT, blend: 'alpha', intensity: 1.8, material: 'bolt', order: 1 },
  })));
  subs.push(only('lightning', sub({
    ...arc, id: `arcglow${i}`, size: [0.27, 0.37],
    colorOverLifetime: g([0, '#dfe8ff', 0.3], [0.35, '#b8c8f0', 0.16], [0.55, '#dfe8ff', 0.26], [1, '#9aaad6', 0]),
    render: { mode: 'stretched', stretch: 0.3, texture: BOLT, blend: 'additive', intensity: 1.6, order: 2 },
  })));
  // Shade: a dark storm-grey copy of the fork under the channel (its scorched air), so the arcs hold on a light ground.
  subs.push(only('lightning', sub({
    ...arc, id: `arcshade${i}`, size: [0.27, 0.37],
    colorOverLifetime: g([0, '#2c3448', 0.7], [0.35, '#2c3448', 0.5], [0.55, '#2c3448', 0.65], [1, '#2c3448', 0]),
    render: { mode: 'stretched', stretch: 0.3, texture: BOLT, blend: 'alpha', intensity: 1, order: 0 },
  })));
});

// Embers (fire): small streaks with a darker warm body (reads on light), riding the heat up and winking out.
subs.push(only('fire', sub({
  id: 'embers', maxParticles: 30, lifetime: [0.7, 1.1], speed: [0.15, 0.4], size: [0.018, 0.026],
  shape: { type: 'sphere', radius: 0.03 }, velocity: [0.05, 0.75, 0], gravity: 0.25,
  noise: { strength: 0.3, frequency: 1.6, scrollSpeed: 0.7, octaves: 2 },
  colorOverLifetime: g([0, '#ffd890', 0], [0.08, '#ffd890', 1], [0.25, '#e07a30', 1], [0.6, '#a23c14', 0.9], [0.9, '#5a1e0c', 0.6], [1, '#3a140a', 0]),
  render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 2 },
})));
// Crackle (lightning): sparks flicking off the arcs, falling a little, cooling to a dark indigo body.
subs.push(only('lightning', sub({
  id: 'crackle', maxParticles: 24, lifetime: [0.18, 0.32], speed: [0.6, 1.3], size: [0.018, 0.028],
  shape: { type: 'sphere', radius: 0.03 }, velocity: [0, 0.25, 0], gravity: 3,
  colorOverLifetime: g([0, '#ffffff', 1], [0.3, '#c4d2f4', 1], [0.7, '#4a5684', 0.85], [1, '#1e2436', 0]),
  render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 2 },
})));

/** Spreads a rate per spot (0.8..1.2x), so the spots do not emit in step (no pulsing in unison). */
const vary = (rate: number, i: number) => r3(rate * (0.8 + 0.4 * ((i * 0.618034) % 1)));

// ---- Seeds: which spots feed which layer, at what rate (hot spots feed more).
SPOTS.forEach((s, i) => {
  if (!s.heat) return;
  seed(`glow_s${i}`, s.at, vary(0.4 + 0.8 * s.heat, i), 1, ['glow']);
  seed(`core_s${i}`, s.at, vary(2 + 2.5 * s.heat, i + 5), i % 2, [`core${i}`]);
  // Embers in a few jets off the hot spots.
  if (i % 4 === 1) seed(`ember_s${i}`, s.at, vary(2.2, i), 0, ['embers']);
  seed(`arc_s${i}`, s.at, vary(2.2 + 3 * s.heat, i), 0, i % 2 ? [`arc${i}`, `arcglow${i}`, `arcshade${i}`] : [`arc${i}`, `arcglow${i}`, `arcshade${i}`, 'crackle']);
});
// Flames lick up from just above the loop (the clip's flame body sits over its spot).
for (const f of flameSpots) seed(`flame_s${f.i}`, f.at, vary(1.65 * f.rate, f.i + 7), 2, [`flames${f.i}`]);

// Heat haze: one subtle refraction quad rising over the halo (its seeds carry it there).
const hazeSub = sub({
  id: 'haze_q', maxParticles: 4, lifetime: 1.6, size: 0.85, velocity: [0, 0.3, 0],
  colorOverLifetime: white([0, 0], [0.25, 0.7], [0.7, 0.7], [1, 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 3 },
});
seed('haze_s', [0, HEAD + 0.15, 0], 1.25, 2, ['haze_q']);

const emitters: Emitter[] = [...seeds, ...subs, hazeSub];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, ONLY[e.id] && ONLY[e.id] !== el ? hidden : LOOK[e.id]?.[el] ?? e.colorOverLifetime]));

/** Light: an uneven flicker over the loop, same value at both ends (no seam). */
const flicker: [number, number][] = [
  [0, 0.2], [0.07, 0.26], [0.13, 0.18], [0.22, 0.24], [0.3, 0.19], [0.41, 0.27], [0.5, 0.2], [0.58, 0.25],
  [0.67, 0.18], [0.75, 0.25], [0.84, 0.2], [0.92, 0.24], [1, 0.2],
];

export default defineEffect({
  id: 'aura/halo',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 3,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: gradientsFor('fire') }, lightning: { gradients: gradientsFor('lightning') } },
  materials: {
    // Glow: warped and noise-broken, depth-faded (no clean round blobs).
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.9, scroll: [0.05, 0.12], octaves: 3, seed: 5 },
      { node: 'soft', distance: 0.3 },
    ] },
    // The fire clip, its brightness on the blackbody ramp.
    fire: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    bolt: { nodes: [{ node: 'ramp', input: 'alpha', gradient: BOLT_RAMP }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.005, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradientsFor('fire')[e.id]! })),
  lights: [{ id: 'halo_light', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 0.9 }],
  rigView: 'elevated',
});
