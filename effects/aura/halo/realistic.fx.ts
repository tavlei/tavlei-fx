// aura/halo, realistic (defensive, a seamless loop): a crown of living energy floating above a unit's head. No clean
// ring: the halo is built from light and matter laid along an uneven loop (radius and height jitter per spot, brighter
// hot spots and dimmer gaps). A soft, warped additive glow blurs the band; small hot points (near-white where the
// energy is densest, cooling to the element's deep mid) crawl round it, each spot drifting its own way; a faint dark
// body under them keeps the shape on a light ground. Fire: small tongues of the generated fire clip
// (textures/flipbooks/k6lite/fire_torch_a_s702.png on a blackbody ramp, varied size, turn and clip frame) lick up off
// the loop, embers with a darker warm body ride the heat, thin soot wisps (pre-lit smoke_column_a / _b on the meteor's
// soot greys) curl off the top for a few seconds, and one subtle heat-haze quad shimmers over it. Lightning: short
// forked arcs (procedural storm_bolt, its alpha on a dark-rim to blue-white ramp) snap along the loop in flickering
// beats, crackle sparks flick off and fall, and the wisps are a thin cold ozone haze. A light flickers unevenly.
// Defensive tier: medium size, muted ramps, low opacity. Loop: every layer is a steady looping emitter with no
// per-period burst; one-shot prewarm copies fill frame 1. Numbers are art, tuned by eye on the renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const hidden: Gradient = g([0, '#000000', 0], [1, '#000000', 0]);

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const COL_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COL_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
/** The fire atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

/** Loop period (s): the whole effect is one loop phase. */
const P = 4;

/** Halo centre above the source (the waist), its mean radius. */
const HEAD = 0.86;
const R = 0.46;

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
const HEAT = [1, 0.9, 0.55, 0.4, 0.7, 1, 0.8, 0.5, 0.35, 0.6, 0.85, 1, 0.75, 0.6];
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const SPOTS: Spot[] = Array.from({ length: N }, (_, i) => {
  const a = ((i + JIT[i]!) / N) * 2 * Math.PI;
  const r = R * RAD[i]!;
  return {
    a,
    at: [r3(r * Math.cos(a)), r3(HEAD + DY[i]!), r3(r * Math.sin(a))],
    tan: [r3(-Math.sin(a)), 0, r3(Math.cos(a))],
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
  [0, '#7a3016', 1], [0.25, '#9a3a16', 1], [0.4, '#c4541c', 1], [0.52, '#e8842e', 1],
  [0.64, '#f8b658', 1], [0.76, '#ffdc9a', 1], [0.88, '#fff2d6', 1], [1, '#fffaf0', 1],
);
/** Smoke clip brightness -> the meteor's soot greys (never pale). */
const SOOT: Gradient = g([0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]);
/** Bolt alpha -> colour: the glow at the channel's edge goes dark indigo-grey (a thin rim), the channel blue-white. */
const BOLT_RAMP: Gradient = g([0, '#1c1c34', 1], [0.3, '#30325c', 1], [0.55, '#7a88d8', 1], [0.8, '#d4e0ff', 1], [1, '#fbfcff', 1]);

// ---- Layers. Back to front within each draw order.
const subs: Emitter[] = [];

// Soft glow: wide, faint additive blobs along the loop that blur its silhouette (warped and noise-broken, no round halo).
subs.push(both(sub({
  id: 'glow', maxParticles: 48, lifetime: [1.3, 1.7], size: [0.32, 0.46], rotation: [0, 360],
  velocity: [0, 0.04, 0], sizeOverLifetime: [[0, 0.8], [0.5, 1], [1, 1.15]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -1 },
}), g([0, '#c4561e', 0], [0.4, '#b04a1a', 0.13], [1, '#8a2e10', 0]), g([0, '#6c70c4', 0], [0.4, '#5a5cae', 0.06], [1, '#3a3880', 0])));

// Dark body: a thin smoky-dark band under the light, so the halo holds its shape on a light ground (barely seen on dark).
subs.push(both(sub({
  id: 'body', maxParticles: 48, lifetime: [1.1, 1.4], size: [0.24, 0.32], rotation: [0, 360], velocity: [0, 0.03, 0],
  shape: { type: 'sphere', radius: 0.05 }, sizeOverLifetime: [[0, 0.8], [1, 1.15]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 0 },
}), g([0, '#4a1c0e', 0], [0.35, '#42180c', 0.5], [1, '#2a0e08', 0]), g([0, '#2a2858', 0], [0.35, '#262452', 0.5], [1, '#16123a', 0])));

// Flame tongues (fire): small licks of the fire clip rising off the loop; varied size, turn and frame.
subs.push(only('fire', sub({
  id: 'flames', maxParticles: 48, lifetime: [0.55, 0.95], size: [0.2, 0.38], rotation: [-14, 14],
  velocity: [0, 0.16, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
  colorOverLifetime: white([0, 0], [0.2, 0.78], [0.65, 0.6], [1, 0]),
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
  render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.05, material: 'fire', order: 0 },
})));

// Hot points: small bright motes crawling round the loop (each spot drifts along its tangent), near-white at birth.
const CORE_FIRE = g([0, '#fff2d0', 0], [0.12, '#ffe2a0', 0.8], [0.45, '#f39a3c', 0.5], [0.8, '#b8401a', 0.25], [1, '#8a2a10', 0]);
const CORE_LIGHTNING = g([0, '#fbfcff', 0], [0.08, '#e8eeff', 0.45], [0.2, '#9fb2f4', 0.1], [0.32, '#dfe6ff', 0.4], [0.5, '#8fa8ff', 0.12], [0.7, '#5a56c4', 0.2], [1, '#3a3490', 0]);
const SWIRL = 0.3;
SPOTS.forEach((s, i) => {
  subs.push(both(sub({
    id: `core${i}`, maxParticles: 8, lifetime: [0.35, 0.6], size: [0.03, 0.04 + 0.025 * s.heat],
    shape: { type: 'sphere', radius: 0.025 }, velocity: add(scale(s.tan, SWIRL * (i % 3 ? 1 : 1.4)), [0, 0.09, 0]), noise: { strength: 0.16, frequency: 2.2, scrollSpeed: 0.8, octaves: 2 },
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.35, texture: 'soft_circle', blend: 'additive', intensity: 1.15, order: 1 },
  }), CORE_FIRE, CORE_LIGHTNING));
});

// Arcs (lightning): short forked channels snapping along the loop (stretched along the tangent), flickering.
SPOTS.forEach((s, i) => {
  subs.push(only('lightning', sub({
    id: `arc${i}`, maxParticles: 4, lifetime: [0.08, 0.15], size: [0.2, 0.3], speed: 0,
    velocity: scale(s.tan, i % 2 ? -2.2 : 2.2),
    colorOverLifetime: g([0, '#ffffff', 0.95], [0.35, '#ffffff', 0.6], [0.55, '#ffffff', 0.9], [1, '#ffffff', 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
    render: { mode: 'stretched', stretch: 0.14, texture: BOLT, blend: 'alpha', intensity: 1.6, material: 'bolt', order: 1 },
  })));
});

// Embers (fire): small streaks with a darker warm body (reads on light), riding the heat up and winking out.
subs.push(only('fire', sub({
  id: 'embers', maxParticles: 24, lifetime: [0.9, 1.4], speed: [0.05, 0.15], size: [0.022, 0.034],
  shape: { type: 'sphere', radius: 0.03 }, velocity: [0, 0.45, 0], gravity: -0.15,
  noise: { strength: 0.45, frequency: 1.6, scrollSpeed: 0.7, octaves: 2 },
  colorOverLifetime: g([0, '#ffd890', 0], [0.08, '#ffd890', 1], [0.25, '#e07a30', 1], [0.6, '#a23c14', 0.9], [0.9, '#5a1e0c', 0.6], [1, '#3a140a', 0]),
  render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 2 },
})));
// Crackle (lightning): sparks flicking off the arcs, falling a little, cooling to a dark indigo body.
subs.push(only('lightning', sub({
  id: 'crackle', maxParticles: 24, lifetime: [0.18, 0.32], speed: [0.6, 1.3], size: [0.018, 0.028],
  shape: { type: 'sphere', radius: 0.03 }, velocity: [0, 0.25, 0], gravity: 3,
  colorOverLifetime: g([0, '#fbfcff', 1], [0.3, '#b4c4ff', 1], [0.7, '#4a44a0', 0.85], [1, '#1e1a44', 0]),
  render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 2 },
})));

// Wisps: few, thin, long-lived pre-lit smoke columns curling off the top of the halo (soot over fire, a faint cold
// ozone haze over lightning). Small: the halo is a defensive buff, not a fire.
const WISP_FIRE = white([0, 0], [0.15, 0.34], [0.6, 0.24], [1, 0]);
const WISP_LIGHTNING = g([0, '#9aa6c8', 0], [0.15, '#9aa6c8', 0.08], [0.6, '#a4aecc', 0.05], [1, '#a4aecc', 0]);
const wispBase = (id: string, tex: typeof COL_A): Emitter => sub({
  id, maxParticles: 8, lifetime: [2.6, 3.2], size: [0.42, 0.58], rotation: [-8, 8], speed: [0, 0.04],
  shape: { type: 'sphere', radius: 0.04 }, velocity: [0.07, 0.26, 0], noise: { strength: 0.08, frequency: 0.6, scrollSpeed: 0.3, octaves: 2 },
  sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 1.4]],
  textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material: 'soot', order: -2 },
});
const wisp = (id: string, tex: typeof COL_A): Emitter => both(wispBase(id, tex), WISP_FIRE, WISP_LIGHTNING);
/** Prewarm: wisps already half risen at the start (later clip frames, grown, fading), as a period earlier left them. */
const wispPre = (id: string, tex: typeof COL_A): Emitter => both({
  ...wispBase(id, tex), lifetime: [1.3, 1.7], size: [0.42, 0.52], velocity: [0.07, 0.3, 0],
  sizeOverLifetime: [[0, 1], [1, 1.35]], textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 0.5, startFrame: [24, 28] },
}, white([0, 0.26], [0.3, 0.24], [1, 0]), g([0, '#a4aecc', 0.06], [0.3, '#a4aecc', 0.05], [1, '#a4aecc', 0]));
subs.push(wisp('wisp_a', COL_A), wisp('wisp_b', COL_B), wispPre('wisp_pre_a', COL_A), wispPre('wisp_pre_b', COL_B));

/** Spreads a rate per spot (0.8..1.2x), so the spots do not emit in step (no pulsing in unison). */
const vary = (rate: number, i: number) => r3(rate * (0.8 + 0.4 * ((i * 0.618034) % 1)));

// ---- Seeds: which spots feed which layer, at what rate (hot spots feed more).
SPOTS.forEach((s, i) => {
  seed(`glow_s${i}`, s.at, vary(0.9, i), 1, ['glow']);
  seed(`body_s${i}`, s.at, vary(1.8, i + 3), 1, ['body']);
  seed(`core_s${i}`, s.at, vary(1.5 + 3 * s.heat, i + 5), i % 2, [`core${i}`]);
  // Flames lick up from just above the loop (the clip's flame body sits over its spot).
  seed(`flame_s${i}`, up(s.at, 0.08), vary(0.9 + 1.4 * s.heat, i + 7), 1, ['flames']);
  if (i % 3 === 0) seed(`ember_s${i}`, s.at, vary(1.1, i), 0, ['embers']);
  seed(`arc_s${i}`, s.at, vary(2 + 3 * s.heat, i), 1, i % 2 ? [`arc${i}`] : [`arc${i}`, 'crackle']);
});
// Wisps: six per period, each off its own spot at its own time (bursts repeat every period: no seam); two prewarmed.
const WISPS: [spot: number, t: number][] = [[0, 0.15], [5, 0.8], [9, 1.45], [2, 2.1], [11, 2.75], [7, 3.4]];
WISPS.forEach(([i, t], k) => {
  const at = up(SPOTS[i]!.at, 0.06);
  seeds.push({
    id: `wisp_s${k}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: t, count: 1 }],
    lifetime: SEED_S, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world', velocity: carry(at, SEED_S),
    colorOverLifetime: hidden, subEmitters: [{ trigger: 'death', emitter: k % 2 ? 'wisp_b' : 'wisp_a' }], render: seedRender,
  });
});
seed('wisp_pre_s0', [0.1, HEAD + 0.45, 0.05], 0, 1, ['wisp_pre_a']);
seed('wisp_pre_s1', [-0.16, HEAD + 0.25, -0.1], 0, 1, ['wisp_pre_b']);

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
  [0, 0.5], [0.07, 0.62], [0.13, 0.45], [0.22, 0.58], [0.3, 0.48], [0.41, 0.66], [0.5, 0.5], [0.58, 0.6],
  [0.67, 0.44], [0.75, 0.6], [0.84, 0.5], [0.92, 0.58], [1, 0.5],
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
    // Smoke columns: brightness picks the soot greys (colour tint from the gradient).
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    bolt: { nodes: [{ node: 'ramp', input: 'alpha', gradient: BOLT_RAMP }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.005, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradientsFor('fire')[e.id]! })),
  lights: [{ id: 'halo_light', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 2 }],
  rigView: 'elevated',
});
