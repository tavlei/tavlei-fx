// projectile/fuse_bomb, realistic (damage; fire): a round black-powder bomb lobbed from `from` on a high arc that
// bursts on `to`. Anticipation: the fuse is lit in the hand: a spit of sparks and a wisp of grey fuse smoke. The bomb is in the hand from the first frame. Travel: a
// dark cast-iron ball (a cool grey sheen and a small glint kept to the light on its upper front) tumbling end over end:
// its short cord fuse swings round it, about one and a half turns over the flight, its burning tip spitting short hot
// sparks out along the fuse that fall away under gravity (white-hot at birth, cooling to orange and dull red), and a
// thin thread of soot smoke (textures/procedural/smoke_plume.png on a soot ramp, small sprites, each its own frame
// clip, over a thin continuous soot ribbon) left hanging on the arc, swelling and drifting. A faint heat-haze quad rides it. Impact (a powder burst): a
// one-frame hot burst of uneven shards around a small core, a young fire core (procedural
// textures/procedural/fireball_burst.png, luma to a hot ramp) that is the brightest value for two or three frames, a
// sooty fireball behind it (same atlas, luma to a desaturated blackbody: white-yellow, orange, deep red, soot), hot
// sparks in three uneven jets, dark iron shell fragments (faceted meshes) that arc out under gravity, land and fade,
// embers riding the heat, and a soot column (smoke_plume on one dark soot ramp, each sprite playing the clip once) that
// climbs, shears and outlives the fire by seconds. It is an air burst: no ground decal. No rings, no discs as flashes. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Procedural volumetric 8x8 atlases (white, padded cells, one-shot). */
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Burst brightness -> a desaturated blackbody: soot shell, deep red-brown, dull orange, pale yellow, white-hot. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#221d1a', a: 1 },
  { t: 0.14, color: '#352a24', a: 1 },
  { t: 0.28, color: '#6a3220', a: 1 },
  { t: 0.42, color: '#b0582a', a: 1 },
  { t: 0.58, color: '#eca05a', a: 1 },
  { t: 0.75, color: '#fde2aa', a: 1 },
  { t: 0.9, color: '#fff7e8', a: 1 },
];
/** Core brightness -> a hot blackbody: even mid values burn yellow-orange (white-yellow heart, orange rim). */
const HOT: Gradient = [
  { t: 0, color: '#3a2418', a: 1 },
  { t: 0.03, color: '#8a3414', a: 1 },
  { t: 0.06, color: '#de6c24', a: 1 },
  { t: 0.1, color: '#ffae4c', a: 1 },
  { t: 0.16, color: '#ffe0a0', a: 1 },
  { t: 0.24, color: '#fff6e0', a: 1 },
  { t: 0.34, color: '#ffffff', a: 1 },
];
/** Plume brightness (its baked top light) -> warm soot greys, shaded undersides, lit tops. */
const SOOT: Gradient = [
  { t: 0, color: '#2a2522', a: 1 },
  { t: 0.45, color: '#4a423e', a: 1 },
  { t: 1, color: '#847a74', a: 1 },
];
/** Shell fragment mesh: a small faceted pyramid, so each chip turns a different face to the light. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.55, segments: 5 };

// Timeline (s). The flight is a whole number of fuse poses.
const ANTIC = 0.15;
const POSE_STEPS = 3;
const POSES = 14;
const TRAVEL = POSES * POSE_STEPS * STEP; // 0.7
const HIT = Math.round((ANTIC + TRAVEL) * 1e4) / 1e4;
const T_LINGER = HIT + 0.45;
const END = HIT + 2.6;
/** Bomb body diameter (m). */
const BODY = 0.28;

const look = (p: Palette): Record<string, Gradient> => {
  // Fuse sparks: white-hot at birth, cooling to orange and a dull red that still shows on a light ground.
  const spark = g([[0, '#ffffff', 1], [0.1, '#ffe8b0', 1], [0.3, '#e88a34', 1], [0.7, '#9a4014', 1], [1, '#5a220c', 0]]);
  return {
    lit_smoke: w([[0, 0], [0.15, 0.55], [0.55, 0.35], [1, 0]]),
    thread: w([[0, 0], [0.12, 0.5], [0.5, 0.38], [1, 0]]),
    ribbon: g([[0, '#4a423e', 0.6], [1, '#4a423e', 0.6]]),
    soot: w([[0, 0], [0.15, 0.75], [0.6, 0.65], [0.85, 0.3], [1, 0]]),
    haze: w([[0, 0], [0.3, 0.8], [0.7, 0.8], [1, 0]]),
    lit_sparks: spark,
    fspark: spark,
    cord: g([[0, '#5a4430', 1], [1, '#5a4430', 1]]),
    tip: g([[0, '#ffffff', 1], [0.5, p[4], 1], [1, p[3], 0.9]]),
    body: g([[0, '#252324', 1], [1, '#252324', 1]]),
    sheen: g([[0, '#7c7672', 0.6], [1, '#7c7672', 0.6]]),
    glint: g([[0, '#fff6e8', 1], [1, '#fff6e8', 1]]),
    // Impact.
    flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    flash_core: g([[0, '#ffffff', 1], [0.5, p[4], 0.8], [1, p[3], 0]]),
    core: w([[0, 1], [0.35, 1], [0.55, 0.5], [0.8, 0.1], [1, 0]]),
    fireball: w([[0, 0.9], [0.35, 0.9], [0.6, 0.4], [0.8, 0]]),
    sparks: g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
    shells: g([[0, '#e08a3a', 1], [0.1, '#6a3a22', 1], [0.3, '#34302e', 1], [0.85, '#2c2826', 1], [1, '#2c2826', 0]]),
    embers: g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
  };
};

const L = look(RAMPS.fire);
L.sparks_b = L.sparks!;
L.sparks_c = L.sparks!;
const ELEMENTS = { fire: L };
/** Emitters that share a look: `cord@3` takes `cord`. */
const key = (id: string) => id.split('@')[0]!.replace(/_hand$/, '');

/** Re-spawned every step on the projectile, so it rides the flight (screen plane, not aimed: the light stays put). */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** A burst time that fires on the simulation step at `t` (aim a hair before it: 1/60 is not exact). */
const at = (t: number) => Math.max(0, Math.round((t - 0.002) * 1e4) / 1e4);
/** Fuse geometry: the cord stands off the body's edge along the pose's axis. */
const CORD = { w: 0.035, l: BODY / 2 + 0.09 };
const DRIFT = 0.01;

/**
 * One held pose of the tumbling fuse: the cord along `angle` (degrees in the screen plane) for `POSE_STEPS` steps, a
 * hot burning point at its tip, and short sparks spat out along it (born under the body, so only the ones past its
 * edge show, as if off the tip).
 */
function pose(k: number, angle: number, phase: 'anticipation' | 'travel' = 'travel', anchor: 'source' | 'projectile' = 'projectile', steps = POSE_STEPS): Emitter[] {
  const a = (angle * Math.PI) / 180;
  const dir: Vec3 = [Math.cos(a), Math.sin(a), 0];
  const time = Math.max(0, k) * POSE_STEPS * STEP;
  const stepBursts = Array.from({ length: steps }, (_, j) => ({ time: at(time + j * STEP), count: 1 }));
  const tipAt = CORD.l - 0.01;
  return [
    {
      // A stretched band keeps its head at the particle and grows back against its drift: drift toward the centre.
      id: `cord@${k}`, phase, anchor, loop: false, rate: 0, bursts: stepBursts, maxParticles: 3,
      lifetime: 1.5 * STEP, speed: 0, size: CORD.w, shape: { type: 'point' }, space: 'local',
      velocity: [-dir[0] * DRIFT, -dir[1] * DRIFT, 0], colorOverLifetime: [],
      render: { mode: 'stretched', stretch: (CORD.l - CORD.w) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    },
    {
      // The burning tip: a small hot point re-spawned each step at the end of the cord.
      id: `tip@${k}`, phase, anchor, loop: false, rate: 0, bursts: stepBursts, maxParticles: 3,
      lifetime: 1.5 * STEP, speed: 0, size: [0.06, 0.085], rotation: [0, 360], shape: { type: 'point' }, space: 'local',
      velocity: [dir[0] * tipAt / (0.75 * STEP), dir[1] * tipAt / (0.75 * STEP), 0], sizeOverLifetime: [[0, 0], [0.5, 1], [1, 1]], colorOverLifetime: [],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8, material: 'flash', order: 3 },
    },
    {
      id: `fspark@${k}`, phase, anchor, loop: false, rate: 0, maxParticles: 16,
      bursts: stepBursts.map((b) => ({ ...b, count: 4 })),
      lifetime: [0.12, 0.3], speed: [0.4, 1.4], size: [0.018, 0.03], shape: { type: 'sphere', radius: 0.02 },
      space: 'world', velocity: [dir[0] * 2.6, dir[1] * 2.6 + 0.3, 0], gravity: 6, colorOverLifetime: [],
      sizeOverLifetime: [[0, 1], [1, 0.6]],
      render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
    },
  ];
}
// Tumble: forward (clockwise as it flies right), about one and a half turns over the flight.
const tumble = Array.from({ length: POSES }, (_, k) => pose(k, 120 - k * 38)).flat();

/** Hot streaks thrown off the burst in one jet, arcing down and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.25, order: 1 },
});

// Draw order: -1 the smoke (ribbon, thread, column) and the haze; 1 the fuse cord and every hot streak,
// the shell fragments, the fireball; 2 the bomb body and the young core; 3 sheen, glint, fuse tip and the flash.
const emitters: Emitter[] = [
  // ---- residue under everything ----
  {
    // A wisp of fuse smoke at the hand as the fuse catches.
    id: 'lit_smoke', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0.03, count: 2 }], maxParticles: 3,
    lifetime: [0.9, 1.1], speed: [0.05, 0.15], size: [0.22, 0.3], rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.6]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // The smoke thread left on the arc by the fuse: small soot sprites, each playing the plume clip once, swelling,
    // rising and drifting, so the thread thickens and breaks up behind the bomb instead of a row of round puffs.
    id: 'thread', phase: 'travel', anchor: 'projectile', loop: true, rate: 130, bursts: [], maxParticles: 240,
    lifetime: [1.4, 1.8], speed: [0.02, 0.06], size: [0.2, 0.28], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [0.1, 0.22, 0], noise: { strength: 0.06, frequency: 1, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.65], [0.3, 1], [1, 1.8]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // A thin continuous soot ribbon drawn by the fuse on the arc, under the plume sprites, so the thread never beads.
    id: 'ribbon', phase: 'travel', anchor: 'projectile', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', lifetime: TRAVEL + 0.5, size: 0.09, colorOverLifetime: [],
    trail: { lifetime: 0.6 / (TRAVEL + 0.5), width: [[0, 0.5], [0.15, 1], [0.6, 1.4], [1, 0.6]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 0 }, { t: 0.1, color: '#ffffff', a: 0.8 }, { t: 0.6, color: '#ffffff', a: 0.5 }, { t: 1, color: '#ffffff', a: 0 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // The soot column climbing out of the fireball, shearing with a light drift and outliving the fire by seconds.
    id: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.1, count: 3 }, { time: 0.3, count: 2 }, { time: 0.5, count: 2 }, { time: 0.75, count: 2 }],
    lifetime: [2.0, 2.4], speed: [0.08, 0.2], size: [1.1, 1.45], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0.15, 0.75, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 1.35]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // Faint heat haze riding the bomb (screen-space shimmer, subtle).
    id: 'haze', ...ride, size: 0.5, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  // ---- the fuse catching in the hand ----
  {
    id: 'lit_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0.02, count: 14 }, { time: 0.08, count: 8 }], maxParticles: 26,
    lifetime: [0.12, 0.3], speed: [0.5, 1.8], size: [0.018, 0.03], shape: { type: 'sphere', radius: 0.02 }, space: 'world',
    velocity: [-0.6, 1.5, 0], gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  // ---- the bomb in the hand, fuse up and back, from the first frame ----
  ...pose(-1, 110, 'anticipation', 'source', Math.round(ANTIC / STEP)),
  { id: 'body_hand', ...ride, phase: 'anticipation', anchor: 'source', colorOverLifetime: [], size: BODY,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 } },
  { id: 'sheen_hand', ...ride, phase: 'anticipation', anchor: 'source', size: BODY * 0.55, velocity: [1.5, 1.9, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 3 } },
  // ---- the tumbling fuse (under the body), its tip and its sparks ----
  ...tumble,
  // ---- the bomb: a dark iron ball, a cool sheen and a glint up front, kept to the light ----
  { id: 'body', ...ride, size: BODY, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 } },
  { id: 'sheen', ...ride, size: BODY * 0.55, velocity: [1.5, 1.9, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 3 } },
  { id: 'glint', ...ride, size: 0.045, velocity: [2.6, 3.2, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 3 } },
  // ---- impact ----
  {
    // The sooty fireball rolling up out of the burst: two lobes and a third boiling up a beat later (lumpy, not a ball).
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.01, count: 2 }, { time: 0.08, count: 1 }],
    lifetime: [0.85, 1.0], speed: [0.1, 0.3], size: [0.95, 1.2], rotation: [-18, 18], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', velocity: [0, 0.55, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1.1, material: 'burst', order: 1 },
  },
  jet('sparks', 26, [-1.4, 2.8, 0.3], [0.7, 1.8], [0.35, 0.6], [0.03, 0.045]),
  jet('sparks_b', 18, [1.6, 2.2, -0.4], [0.6, 1.6], [0.3, 0.55], [0.028, 0.042]),
  jet('sparks_c', 10, [0.3, 1.0, 1.0], [0.5, 1.2], [0.25, 0.45], [0.025, 0.036]),
  {
    // Iron shell fragments: dark faceted chips thrown out at about 45 degrees, hot for a beat, landing and fading.
    id: 'shells', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14, bursts: [{ time: 0.01, count: 11 }],
    lifetime: [1.0, 1.35], speed: [1.3, 2.2], size: [0.07, 0.12], rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [-0.2, 2.6, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.3]],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Embers riding the heat up out of the smoke.
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20, bursts: [{ time: 0.12, count: 10 }, { time: 0.4, count: 6 }],
    lifetime: [1.0, 1.5], speed: [0.3, 0.7], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    velocity: [0.1, 0.8, 0], noise: { strength: 0.25, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // The young fire core: several overlapping fireball sheets on the hot ramp, the brightest value of the burst for its
    // first frames, turned and sized unevenly, cooling as they roll up into the sooty fireball.
    id: 'core', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7, bursts: [{ time: 0, count: 4 }, { time: 0.03, count: 2 }],
    lifetime: [0.6, 0.75], speed: [0.4, 0.9], size: [0.34, 0.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [0, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'stretched', stretch: 0.3, texture: BURST, blend: 'alpha', intensity: 1.15, material: 'core', order: 2 },
  },
  {
    // Detonation flash: a few overlapping warped soft blobs around the core (irregular, never a star), a frame or two.
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    lifetime: [0.05, 0.09], speed: [0.3, 1], size: [0.2, 0.38], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [0, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'flash', order: 3 },
  },
  {
    id: 'flash_core', phase: 'impact', anchor: 'target', ...one(), lifetime: 0.06, size: 0.18, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'flash', order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/fuse_bomb',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: Math.round(END * 1e4) / 1e4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: HIT },
    { name: 'impact', start: HIT, end: Math.round(T_LINGER * 1e4) / 1e4 },
    { name: 'linger', start: Math.round(T_LINGER * 1e4) / 1e4, end: Math.round(END * 1e4) / 1e4 },
  ],
  motion: { kind: 'arc', height: 0.9 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, v[key(e.id)]!])) }])),
  materials: {
    // Ragged flash: a warped soft sprite, so it is never a clean disc.
    flash: { nodes: [{ node: 'distortion', strength: 0.18, scale: 1.1, scroll: [0, 0] }, { node: 'soft', distance: 0.2 }] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    core: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: HOT }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0.6, 0.3], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[key(e.id)]! })),
  lights: [
    { id: 'fuse', anchor: 'projectile', phase: 'travel', color: '#ffc890', intensity: [[0, 0.5], [0.25, 0.35], [0.5, 0.55], [0.75, 0.4], [1, 0.5]], range: 0.6 },
    { id: 'blast', anchor: 'target', phase: 'impact', color: '#ffd8a0', intensity: [[0, 1.6], [0.3, 0.6], [1, 0]], range: 0.7 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 24, seconds: 0.2 }] },
});
