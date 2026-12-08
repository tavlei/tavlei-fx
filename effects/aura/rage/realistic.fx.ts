// aura/rage, realistic (fire, defensive; a seamless loop): a unit seething with heat. Dull red heat haze boils up off
// the body (the procedural plume clip textures/procedural/smoke_plume.png, its brightness mapped to a dark heat-red
// ramp: lit tops, shaded undersides) and cools to brown soot as it climbs above the head; one large heat-haze quad
// bends the air over the body. Low, translucent flame tongues of the generated fire clip
// (textures/flipbooks/k6lite/fire_torch_a_s702.png) lick up the body at random spots, sizes and clip frames. On a
// double heartbeat (lub-dub) twice per loop faint branching veins (textures/procedural/zone_surface_veins.png) flare on
// the torso, a low warm glow swells and the light pulses; embers with a darker warm body drift up with the heat.
// Defensive tier: low opacity and muted colour, so the body stays visible. Every layer is a looping emitter (bursts
// repeat each period), so the loop has no seam. Numbers are art, tuned by eye on the renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const VEINS = { file: 'textures/procedural/zone_surface_veins.png' } as const;
/** The fire atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

/** Loop period (s): the whole effect is one loop phase. */
const P = 4;
/** Heartbeats (s into the period): a lub and a dub, twice per period. */
const LUBS = [0.1, 2.1];
const DUB = 0.22;

/** Plume brightness -> heated air: dark maroon shade, muted brick red body, a dull warm top; never pale. */
const HEAT: Gradient = g([[0, '#2a0a06', 1], [0.4, '#5c140c', 1], [0.75, '#902a16', 1], [1, '#b0462a', 1]]);
/** Vein sheet brightness -> dull red hairlines, orange in the wide cracks. */
const VEIN: Gradient = g([[0, '#3a0a06', 1], [0.35, '#7a1c0a', 1], [0.6, '#c2441a', 1], [0.85, '#e8823a', 1], [1, '#f4b070', 1]]);

/** Vein flare over its life: up on the lub, a dip, up again on the dub, then a slow fade. */
const VEIN_LIFE = 0.9;
const d = DUB / VEIN_LIFE;

const SEED_S = 0.06;
const hidden: Gradient = g([[0, '#000000', 0], [1, '#000000', 0]]);
/**
 * A looping layer born away from the anchor: hidden seeds (`rate` per s, `pre` at the start) fly from around the anchor
 * (spread `r`) to `at` and each drops one particle of the sub-emitter `id` there.
 */
function seeded(id: string, at: Vec3, r: number, rate: number, pre: number, part: Partial<Emitter>): Emitter[] {
  const seed: Emitter = {
    id: `${id}_seed`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: SEED_S, speed: 0, size: 0.01,
    rate, bursts: [{ time: 0, count: pre }], shape: { type: 'sphere', radius: r }, space: 'world', velocity: carry(at, SEED_S),
    colorOverLifetime: hidden, subEmitters: [{ trigger: 'death', emitter: id }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  };
  const sub = { id, sub: true, anchor: 'source', loop: false, maxParticles: Math.ceil(rate * 3.2) + pre, rate: 0, bursts: [{ time: 0, count: 1 }], space: 'world', ...part } as Emitter;
  return [seed, sub];
}

const emitters: Emitter[] = [
  {
    // Warm glow low behind the body: soft overlapping blobs at random spots on it, drifting up (no round halo).
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: [1.4, 1.8], speed: 0, size: [0.9, 1.3],
    rate: 6, bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.45 }, space: 'local', velocity: [0, 0.2, 0],
    colorOverLifetime: g([[0, F[1], 0], [0.5, F[1], 0.1], [1, F[1], 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -2 },
  },
  {
    // Heartbeat swell of the glow on each lub.
    id: 'beat_glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: 0.7, speed: 0, size: [0.9, 1.2],
    rate: 0, bursts: LUBS.map((t) => ({ time: t, count: 3 })), shape: { type: 'sphere', radius: 0.4 }, space: 'local',
    sizeOverLifetime: [[0, 0.9], [0.2, 1.05], [1, 1.1]],
    colorOverLifetime: g([[0, F[2], 0], [0.08, F[2], 0.1], [0.25, F[1], 0.04], [0.33, F[2], 0.09], [1, F[1], 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -2 },
  },
  {
    // Heat haze: one large quad bending the air over the body (triangle-faded copies, slightly reddened).
    id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 2, speed: 0, size: 2.3,
    rate: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([[0, '#ffe4dc', 0], [0.5, '#ffe4dc', 0.7], [1, '#ffe4dc', 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  // Red heat boiling up off the body from the feet: few large plume sprites, each playing the clip once, growing,
  // shearing a little sideways and cooling from heat-red to brown soot as they climb past the head.
  ...seeded('heat', [0, -0.5, 0], 0.25, 6, 5, {
    lifetime: [2.0, 2.5], speed: [0.03, 0.12], size: [1.5, 1.95], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.12 },
    velocity: [0.1, 0.58, 0], noise: { strength: 0.2, frequency: 0.8, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 1.3]],
    colorOverLifetime: g([[0, '#ffffff', 0], [0.3, '#ffffff', 0.15], [0.55, '#e8d4cc', 0.12], [0.8, '#b0a49c', 0.06], [1, '#b0a49c', 0]]),
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'heat', order: -1 },
  }),
  {
    // Heat surge: on each lub a wave of heat boils off the whole body at once and climbs (the rage pulse).
    id: 'surge', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, lifetime: [1.5, 1.8], speed: [0.05, 0.2],
    size: [1.35, 1.7], rate: 0, bursts: LUBS.map((t) => ({ time: t, count: 3 })), rotation: [-25, 25],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0.1, 0.65, 0],
    noise: { strength: 0.2, frequency: 0.8, scrollSpeed: 0.4, octaves: 2 }, sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 1.35]],
    colorOverLifetime: g([[0, '#ffffff', 0], [0.12, '#ffffff', 0.2], [0.45, '#e8d4cc', 0.15], [0.8, '#b0a49c', 0.06], [1, '#b0a49c', 0]]),
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1, startFrame: [10, 18] },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'heat', order: -1 },
  },
  // Flame tongues: low, translucent licks of the fire clip that rise and die at random spots on the legs and hips,
  // of very different sizes, turns and clip frames.
  ...seeded('tongues', [0, -0.3, 0], 0.32, 3, 2, {
    lifetime: [0.7, 1.2], speed: 0, size: [0.28, 0.6], rotation: [-24, 24], shape: { type: 'point' }, velocity: [0, 0.25, 0],
    colorOverLifetime: g([[0, '#f0dcd0', 0], [0.3, '#f0dcd0', 0.26], [0.7, '#e8d0c4', 0.2], [1, '#e8d0c4', 0]]),
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  }),
  {
    // Veins: faint branching glow on the torso, flaring on each lub and again on its dub, then cooling away.
    id: 'veins', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: VEIN_LIFE, speed: 0,
    size: [0.7, 0.9], rate: 0, bursts: LUBS.map((t) => ({ time: t - 0.03, count: 2 })), rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'local',
    colorOverLifetime: g([[0, '#ffffff', 0], [0.06, '#ffffff', 0.9], [d - 0.04, '#ffffff', 0.45], [d + 0.03, '#ffffff', 0.85], [0.6, '#ffffff', 0.3], [1, '#ffffff', 0]]),
    render: { mode: 'billboard', texture: VEINS, blend: 'additive', intensity: 1.4, material: 'veins', order: 1 },
  },
  {
    // Embers riding the heat: short streaks with a darker warm body (reads on light too), a few bursting on each lub.
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30, lifetime: [0.9, 1.4], speed: [0.2, 0.5],
    size: [0.022, 0.036], rate: 7, bursts: LUBS.map((t) => ({ time: t, count: 5 })), shape: { type: 'sphere', radius: 0.5 },
    space: 'world', velocity: [0.1, 1.1, 0], gravity: -0.2, noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.8, octaves: 2 },
    colorOverLifetime: g([[0, F[4], 0], [0.1, F[3], 1], [0.5, F[2], 0.9], [1, F[1], 0]]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 2 },
  },
];

/** Light: low steady warmth, pulsing on each lub-dub; same value at both ends (no seam). */
const pulse: [number, number][] = [[0, 0.7]];
for (const l of LUBS) pulse.push([(l - 0.02) / P, 0.7], [(l + 0.04) / P, 1.2], [(l + DUB - 0.04) / P, 0.85], [(l + DUB + 0.03) / P, 1.1], [(l + 0.6) / P, 0.7]);
pulse.push([1, 0.7]);

export default defineEffect({
  id: 'aura/rage',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // Hot glow: plain and soft (a warped glow showed a vertical seam on the body axis).
    glow: { nodes: [{ node: 'soft', distance: 0.3 }] },
    // The plume clip: its brightness picks the heat-red ramp.
    heat: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: HEAT }, { node: 'soft', distance: 0.3 }] },
    // The fire clip keeps its own colour (tinted down by the emitter).
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    // Veins creep a little; their heat maps to dull red -> orange.
    veins: { nodes: [{ node: 'distortion', strength: 0.015, scale: 1.4, scroll: [0, 0.05] }, { node: 'ramp', input: 'luma', gradient: VEIN }, { node: 'soft', distance: 0.2 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'rage_light', anchor: 'source', phase: 'loop', color: 'element', range: 3, intensity: pulse }],
});
