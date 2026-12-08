// aura/rage, realistic (fire, defensive; a seamless loop): a unit seething with heat. Flames of the generated fire clip
// (textures/flipbooks/k6lite/fire_torch_a_s702.png, its brightness mapped to a blackbody ramp: a white-yellow core,
// orange, deep red and a dark soot rim, softly warped) wrap the legs and hips: a translucent mantle and smaller
// tongues at random spots, sizes, turns and clip frames. Thin wisps of dark soot (the procedural plume clip
// textures/procedural/smoke_plume.png on the meteor's soot greys: lit tops, shaded undersides, warm at the base) rise off
// the fire and drift past the head; one heat-haze quad bends the air over the body. On a double heartbeat (lub-dub)
// twice per loop faint branching veins (textures/procedural/zone_surface_veins.png) flare on the torso, the flames flare
// up, a low warm glow swells and the light pulses; embers with a darker warm body drift up with the heat. Every layer is
// a looping emitter (bursts repeat each period), so the loop has no seam; one-shot prewarm copies (first period only,
// dead long before the seam frames) fill the first frame as if the aura had been burning already. Defensive tier: the
// fire hugs the lower body and the smoke stays thin. Numbers are art, tuned by eye on the renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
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

/** Flame brightness -> blackbody: soot rim, deep red, orange, yellow, a white-yellow core only in the brightest licks. */
const BLACKBODY: Gradient = g([
  [0, '#2e1a12', 1], [0.2, '#4a2012', 1], [0.35, '#7a2a12', 1], [0.5, '#b8481a', 1],
  [0.65, '#e07a2a', 1], [0.8, '#f8b050', 1], [0.92, '#ffe6a8', 1], [1, '#fff8e8', 1],
]);
/** Plume brightness -> warm soot greys (the meteor's SOOT): never pale. */
const SOOT: Gradient = g([[0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]]);
/** Vein sheet brightness -> dull red hairlines, orange in the wide cracks. */
const VEIN: Gradient = g([[0, '#3a0a06', 1], [0.35, '#7a1c0a', 1], [0.6, '#c2441a', 1], [0.85, '#e8823a', 1], [1, '#f4b070', 1]]);

/** Vein flare over its life: up on the lub, a dip, up again on the dub, then a slow fade. */
const VEIN_LIFE = 0.9;
const d = DUB / VEIN_LIFE;

const SEED_S = 0.06;
const hidden: Gradient = g([[0, '#000000', 0], [1, '#000000', 0]]);
/**
 * A layer born away from the anchor: hidden seeds (`rate` per s, `pre` at the start) fly from around the anchor
 * (spread `r`) to `at` and each drops one particle of the sub-emitter `id` there. `once`: the seeds fire in the first
 * period only (a prewarm).
 */
function seeded(id: string, at: Vec3, r: number, rate: number, pre: number, part: Partial<Emitter>, once = false): Emitter[] {
  const seed: Emitter = {
    id: `${id}_seed`, phase: 'loop', anchor: 'source', loop: !once, maxParticles: 16, lifetime: SEED_S, speed: 0, size: 0.01,
    rate, bursts: [{ time: 0, count: pre }], shape: { type: 'sphere', radius: r }, space: 'world', velocity: carry(at, SEED_S),
    colorOverLifetime: hidden, subEmitters: [{ trigger: 'death', emitter: id }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  };
  const sub = { id, sub: true, anchor: 'source', loop: false, maxParticles: Math.ceil(rate * 3.2) + pre, rate: 0, bursts: [{ time: 0, count: 1 }], space: 'world', ...part } as Emitter;
  return [seed, sub];
}

// --- Soot wisps: few, thin, long-lived and varied; the meteor plume recipe, kept translucent.
const sootBase: Partial<Emitter> = {
  speed: [0.03, 0.12], rotation: [-30, 30], shape: { type: 'sphere', radius: 0.15 },
  velocity: [0.14, 0.48, 0], noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.4, octaves: 2 },
  sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.4]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
};
/** Warm underlight at the base (fire below), plain soot higher up, thinning out. */
const SOOT_LOOK = g([[0, '#e0b8a0', 0], [0.25, '#d8b8a8', 0.32], [0.55, '#ffffff', 0.26], [0.8, '#ffffff', 0.12], [1, '#ffffff', 0]]);

// --- Flames: the fire clip on the blackbody ramp.
const flameRender = { mode: 'billboard' as const, texture: FLAME, blend: 'alpha' as const, intensity: 1.1, material: 'fire', order: 1 };
const MANTLE_LIFE = 2;
const mantleLook = w([[0, 0], [0.5, 0.62], [1, 0]]);
const tongueLook = w([[0, 0], [0.2, 0.85], [0.7, 0.7], [1, 0]]);
const tongueRender = { ...flameRender, order: 0 };
const tongueBase: Partial<Emitter> = {
  speed: 0, rotation: [-12, 12], shape: { type: 'point' }, velocity: [0, 0.3, 0], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.85]],
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] }, render: tongueRender,
};

const emitters: Emitter[] = [
  {
    // Warm glow low behind the body: soft overlapping blobs at random spots on it, drifting up (no round halo).
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: [1.4, 1.8], speed: 0, size: [0.9, 1.3],
    rate: 6, bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.45 }, space: 'local', velocity: [0, 0.2, 0],
    colorOverLifetime: g([[0, F[1], 0.03], [0.5, F[1], 0.05], [1, F[1], 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -2 },
  },
  {
    // Heartbeat swell of the glow on each lub.
    id: 'beat_glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: 0.7, speed: 0, size: [0.9, 1.2],
    rate: 0, bursts: LUBS.map((t) => ({ time: t, count: 3 })), shape: { type: 'sphere', radius: 0.4 }, space: 'local',
    sizeOverLifetime: [[0, 0.9], [0.2, 1.05], [1, 1.1]],
    colorOverLifetime: g([[0, F[2], 0], [0.08, F[2], 0.07], [0.25, F[1], 0.03], [0.33, F[2], 0.06], [1, F[1], 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -2 },
  },
  {
    // Heat haze: one large quad bending the air over the body (two copies half a life apart, triangle fades).
    id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 2, speed: 0, size: 2.3,
    rate: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([[0, '#ffe4dc', 0.35], [0.5, '#ffe4dc', 0.7], [1, '#ffe4dc', 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  // Soot wisps rising off the fire, and a prewarm set already spread up the column.
  ...seeded('soot', [0, -0.15, 0], 0.3, 2.6, 2, { ...sootBase, lifetime: [1.8, 2.6], size: [1.0, 1.4], colorOverLifetime: SOOT_LOOK }),
  {
    ...sootBase, id: 'soot_pre', phase: 'loop', anchor: 'source', loop: false, maxParticles: 8, rate: 0,
    bursts: [{ time: 0, count: 5 }], lifetime: [0.8, 1.7], size: [1.2, 1.7], shape: { type: 'sphere', radius: 0.55 }, space: 'world',
    sizeOverLifetime: [[0, 1], [1, 1.3]], colorOverLifetime: w([[0, 0.24], [0.5, 0.16], [1, 0]]),
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1, startFrame: [20, 34] },
  } as Emitter,
  // The flame mantle over the legs and hips: a copy every second living two (triangle fades, constant sum).
  ...seeded('mantle', [0, -0.5, 0], 0.06, 1 / (MANTLE_LIFE / 2), 1, {
    ...tongueBase, render: flameRender, lifetime: MANTLE_LIFE, size: [1.15, 1.35], rotation: 0, velocity: [0, 0, 0], sizeOverLifetime: undefined,
    colorOverLifetime: mantleLook,
  }),
  // Prewarm: the copy a second into its life (from its peak down), so frame 1 already holds the full mantle.
  ...seeded('mantle_pre', [0, -0.5, 0], 0.06, 0, 1, {
    ...tongueBase, render: flameRender, lifetime: MANTLE_LIFE / 2, size: [1.15, 1.35], rotation: 0, velocity: [0, 0, 0], sizeOverLifetime: undefined,
    colorOverLifetime: w([[0, 0.62], [1, 0]]),
  }, true),
  // Flame tongues: brighter licks at random spots on the legs, hips and belly, of very different sizes and turns;
  // a few extra flare up on each lub.
  ...seeded('tongues', [0, -0.22, 0], 0.2, 4, 4, { ...tongueBase, lifetime: [0.6, 1.1], size: [0.35, 0.75], colorOverLifetime: tongueLook }),
  ...seeded('flare', [0, -0.25, 0], 0.18, 0, 2, { ...tongueBase, lifetime: [0.5, 0.8], size: [0.5, 0.85], colorOverLifetime: tongueLook }),
  {
    // Veins: faint branching glow on the torso, flaring on each lub and again on its dub, then cooling away.
    id: 'veins', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: VEIN_LIFE, speed: 0,
    size: [0.7, 0.9], rate: 0, bursts: LUBS.map((t) => ({ time: t - 0.03, count: 2 })), rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'local',
    colorOverLifetime: w([[0, 0], [0.06, 0.8], [d - 0.04, 0.4], [d + 0.03, 0.75], [0.6, 0.25], [1, 0]]),
    render: { mode: 'billboard', texture: VEINS, blend: 'additive', intensity: 1.3, material: 'veins', order: 2 },
  },
  {
    // Embers riding the heat: short streaks with a darker warm body (reads on light too), a few bursting on each lub.
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30, lifetime: [0.9, 1.4], speed: [0.2, 0.5],
    size: [0.022, 0.036], rate: 7, bursts: LUBS.map((t) => ({ time: t, count: 5 })), shape: { type: 'sphere', radius: 0.5 },
    space: 'world', velocity: [0.1, 1.1, 0], gravity: -0.2, noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.8, octaves: 2 },
    colorOverLifetime: g([[0, F[4], 0], [0.1, F[3], 1], [0.5, F[2], 0.9], [1, F[1], 0]]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 3 },
  },
];
// The lub flare: its seeds burst on each heartbeat.
const flareSeed = emitters.find((e) => e.id === 'flare_seed')!;
flareSeed.bursts = LUBS.map((t) => ({ time: t, count: 2 }));

/** Light: low steady warmth, pulsing on each lub-dub; same value at both ends (no seam). */
const pulse: [number, number][] = [[0, 0.8]];
for (const l of LUBS) pulse.push([(l - 0.02) / P, 0.8], [(l + 0.04) / P, 1.3], [(l + DUB - 0.04) / P, 0.95], [(l + DUB + 0.03) / P, 1.2], [(l + 0.6) / P, 0.8]);
pulse.push([1, 0.8]);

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
    // The plume clip: its brightness picks the soot greys.
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    // The fire clip, its brightness on the blackbody ramp (white-yellow core, dark soot rim); no warp (it cut the cell edges).
    fire: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'ramp', input: 'luma', gradient: BLACKBODY },
      { node: 'soft', distance: 0.3 },
    ] },
    // Veins creep a little; their heat maps to dull red -> orange.
    veins: { nodes: [{ node: 'distortion', strength: 0.015, scale: 1.4, scroll: [0, 0.05] }, { node: 'ramp', input: 'luma', gradient: VEIN }, { node: 'soft', distance: 0.2 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'rage_light', anchor: 'source', phase: 'loop', color: 'element', range: 3, intensity: pulse }],
});
