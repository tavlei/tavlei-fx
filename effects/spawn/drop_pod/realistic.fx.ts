// spawn/drop_pod, realistic (fire; basic): a thing arrives in a small drop pod. Anticipation: the landing spot starts to
// glow in the light of the incoming pod. Travel: the pod streaks down at a slight slant, a dark capsule with a lit rim
// and a white-hot heat-shield nose, a short tapered re-entry flame ribbon and a soot trail left hanging behind it,
// shedding hot flecks. Impact: a two-frame white contact flash, a small fire flare-up of the procedural fireball clip
// (textures/procedural/fireball_burst.png, brightness to a blackbody ramp) licking out behind the pod, a ground kick of
// the procedural debris burst (textures/procedural/debris_burst.png) with low dust rolling out, sparks in two uneven
// jets and embers riding the heat; the pod stands with its heat shield cooling from white to dull red under a heat
// haze. Open: the shell breaks into a few dark plates that are flung out, arc down under gravity, land and shrink away,
// while steam vents out of the seam sideways and up and rolls away. Dissipation: a soot and dust column (procedural
// textures/procedural/smoke_plume.png on dark ramps) climbs, shears and thins for seconds; a soft scorch stays last.
// Basic tier: small, low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, reachSteps, STEP } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const KICK = { file: 'textures/procedural/debris_burst.png' } as const;
/** Burst brightness -> a hot blackbody (the cannonball's: even mid values burn orange-yellow, the core white; the soot is
 * the smoke layer's job, so a small flare never reads as speckled brown cells). */
const BLACKBODY: Gradient = [
  { t: 0, color: '#3a2a20', a: 1 },
  { t: 0.03, color: '#7a3418', a: 1 },
  { t: 0.06, color: '#c85c1c', a: 1 },
  { t: 0.1, color: '#f6a044', a: 1 },
  { t: 0.16, color: '#ffd890', a: 1 },
  { t: 0.25, color: '#fff4dc', a: 1 },
  { t: 0.36, color: '#ffffff', a: 1 },
];
/** Plume brightness -> warm soot greys (the meteor's soot: lit tops, shaded undersides, never pale). */
const SOOT: Gradient = [
  { t: 0, color: '#2a2522', a: 1 },
  { t: 0.45, color: '#4a423e', a: 1 },
  { t: 1, color: '#847a74', a: 1 },
];
/** Plume brightness -> vented steam: a cooler, slightly lighter grey than the soot, still mid-dark (never white). */
const STEAM: Gradient = [
  { t: 0, color: '#2a2a2c', a: 1 },
  { t: 0.45, color: '#4e4e50', a: 1 },
  { t: 1, color: '#8a8682', a: 1 },
];
/** Debris-burst brightness -> brown earth dust. */
const DUST: Gradient = [
  { t: 0, color: '#16120f', a: 1 },
  { t: 0.45, color: '#2c261f', a: 1 },
  { t: 1, color: '#564a3e', a: 1 },
];
/** Shell plate mesh: a flat three-sided shard, so each plate turns a different face to the camera. */
const PLATE = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.3, segments: 3 };

// Timing (s). The carrier rises for LIFT, the pod falls for FALL and lands at LAND; it stands for HOLD, then opens.
const LIFT_AT = 0.22;
const LIFT = 0.1;
const FALL = 0.36;
const LAND = LIFT_AT + (reachSteps(LIFT) + 1) * STEP + FALL;
const HOLD = 0.42;
const POD_LIFE = HOLD + 0.16;
const T_LINGER = LAND + 0.6;
const T_DISS = 2.6;
const END = 3.3;
/** Start of the fall (m from the target): high and a little to the left, so it comes in at a slight slant. */
const START: Vec3 = [-0.4, 2.3, 0.15];
const FALL_V: Vec3 = [-START[0] / FALL, -START[1] / FALL, -START[2] / FALL];
const SPEED = Math.hypot(...FALL_V);
const SEAM_Y = 0.5;
/** Landed pod: an upright capsule standing on its heat shield (stretched discs, head on the ground, growing up). */
const POD_W = 0.34;
const POD_H = 0.92;
const RIM = 0.05;

const look = (p: Palette): Record<string, Gradient> => {
  const soot = '#5a524c';
  const podFade = HOLD / POD_LIFE;
  const pod = (c: string): Gradient => g([[0, c, 1], [podFade, c, 1], [Math.min(1, podFade + 0.12), c, 0.3], [1, c, 0]]);
  return {
    lift: g([[0, '#000000', 0], [1, '#000000', 0]]),
    seam: g([[0, '#000000', 0], [1, '#000000', 0]]),
    // Telegraph: the ground lit by the incoming pod.
    ground_glow: g([[0, '#ffb070', 0], [0.5, '#ffb070', 0.2], [0.9, '#ffd8a0', 0.6], [1, '#ffd8a0', 0]]),
    // The fall.
    f_smoke: g([[0, soot, 0], [0.1, soot, 0.7], [0.6, soot, 0.6], [0.85, soot, 0.3], [1, soot, 0]]),
    f_flame: g([[0, '#ff9a50', 0], [0.1, '#ff9a50', 0.95], [1, '#ff9a50', 0.95]]),
    f_rim: g([[0, '#a89888', 0], [0.12, '#a89888', 1], [1, '#a89888', 1]]),
    f_body: g([[0, '#4a4440', 0], [0.12, '#4a4440', 1], [1, '#4a4440', 1]]),
    f_shed: g([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8], [1, p[1], 0]]),
    f_nose: g([[0, '#ffffff', 0], [0.1, '#ffffff', 1], [1, p[4], 1]]),
    // Impact, under everything.
    scorch: g([[0, '#1c1412', 0], [0.03, '#1c1412', 0.8], [0.8, '#1c1412', 0.65], [1, '#1c1412', 0]]),
    crater: g([[0, p[4], 0.9], [0.12, p[3], 0.75], [0.4, p[2], 0.45], [0.75, p[1], 0.2], [1, p[0], 0]]),
    flash_ground: g([[0, '#ffffff', 1], [0.25, p[4], 0.75], [1, p[3], 0]]),
    haze: w([[0, 0], [0.15, 0.8], [0.6, 0.7], [1, 0]]),
    kick: w([[0, 0.9], [0.35, 0.7], [0.65, 0]]),
    skirt: w([[0, 0], [0.15, 0.5], [0.5, 0.35], [0.8, 0]]),
    soot: w([[0, 0], [0.12, 0.75], [0.55, 0.65], [0.8, 0.3], [0.92, 0]]),
    vent_l: w([[0, 0], [0.08, 0.6], [0.45, 0.45], [0.75, 0.15], [0.85, 0]]),
    vent_r: w([[0, 0], [0.08, 0.6], [0.45, 0.45], [0.75, 0.15], [0.85, 0]]),
    vent_up: w([[0, 0], [0.08, 0.55], [0.45, 0.4], [0.75, 0.15], [0.85, 0]]),
    fireball: w([[0, 1], [0.4, 0.9], [0.7, 0.3], [1, 0]]),
    // The landed pod: lit rim, dark body, a heat shield cooling from white-hot to dull red.
    pod_rim: pod('#a89888'),
    pod_body: pod('#4a4440'),
    pod_heat: g([[0, '#fff2c8', 1], [0.12, '#ffb23a', 1], [0.4, '#d0601c', 0.9], [podFade, '#8a2a10', 0.7], [Math.min(1, podFade + 0.12), '#5a1e10', 0.2], [1, '#3a0a08', 0]]),
    // Shell plates: lit metal at the break, darkening as they cool, fading only after they land.
    plates: g([[0, '#8a7c70', 1], [0.12, '#4a4440', 1], [0.8, '#3a3532', 1], [1, '#3a3532', 0]]),
    flash: g([[0, '#ffffff', 1], [0.35, p[4], 0.8], [1, p[3], 0]]),
    sparks: g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
    sparks_b: g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
    embers: g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
  };
};

const ELEMENTS = { fire: look(RAMPS.fire) };

const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
/** A pod part: released where the lift carrier dies, flying down onto the target and dying on the ground. */
const falling = { sub: true, anchor: 'target' as const, loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time: 0, count: 1 }], lifetime: FALL + 0.08,
  collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 }, shape: { type: 'point' as const }, space: 'world' as const, velocity: FALL_V };
/** A landed pod part: stretched up from the ground (velocity down sets the axis; the head sits on the ground). */
const standing = (id: string, width: number, height: number, order: number, texture: 'disc' | 'soft_circle' = 'disc'): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...one(0), lifetime: POD_LIFE, size: width, shape: { type: 'point' }, space: 'world',
  velocity: [0, -0.01, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1.18], [0.06, 0.94], [0.16, 1.02], [0.3, 1], [1, 0.96]],
  render: { mode: 'stretched', stretch: Math.max(0, height - width) / 0.01, texture, blend: 'alpha', intensity: 1, order },
});
/** Hot streaks thrown off the landing in one jet, arcing down and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
});
/** Vented steam: plume sprites jetting out of the seam, swelling, shearing and rolling away (fewer, larger, staggered). */
const vent = (id: string, v: Vec3, count: [number, number]): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6,
  bursts: [{ time: 0, count: count[0] }, { time: 0.12, count: count[1] }],
  lifetime: [1.3, 1.6], speed: [0.05, 0.15], size: [0.75, 0.95], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.06 },
  space: 'world', velocity: v, colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.35, 1], [1, 1.4]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'steam', order: -1 },
});

const emitters: Emitter[] = [
  // ---- residue under everything ----
  {
    // A soft scorch on the ground where the heat shield struck; it outlives everything.
    id: 'scorch', phase: 'impact', anchor: 'target', ...one(0.02), lifetime: END - LAND - 0.05, size: 1.5, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.05, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  {
    // Telegraph: the landing spot brightens in the light of the incoming pod (soft, uneven, no ring).
    id: 'ground_glow', phase: 'anticipation', anchor: 'target', ...one(0.05), lifetime: LAND - 0.05, size: 1.1, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1.5], [1, 0.8]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 0.7, material: 'glow', order: -1 },
  },
  {
    // The ground under the heat shield glows where it struck and cools.
    id: 'crater', phase: 'impact', anchor: 'target', ...one(0), lifetime: 1.4, size: 0.9, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 0.9, material: 'glow', order: -1 },
  },
  {
    // Contact light spread on the ground for two frames.
    id: 'flash_ground', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.16, size: 1.2, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.5, material: 'glow', order: -1 },
  },
  {
    // Heat haze over the hot pod (one large subtle quad).
    id: 'haze', phase: 'impact', anchor: 'target', ...one(0.05), lifetime: 1.5, size: 1.0, shape: { type: 'point' }, space: 'world',
    velocity: [0, 0.35, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Soot and dust climbing out of the landing, outliving the fire by seconds: few large plume sprites, staggered.
    id: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    bursts: [{ time: 0.08, count: 2 }, { time: 0.3, count: 1 }, { time: 0.55, count: 1 }, { time: 0.85, count: 1 }],
    lifetime: [2.4, 2.7], speed: [0.05, 0.15], size: [0.95, 1.15], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.22 },
    space: 'world', velocity: [0.16, 0.42, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // Low dust rolling out along the ground from the landing and thinning.
    id: 'skirt', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0.02, count: 4 }],
    lifetime: [1.2, 1.5], speed: [0.45, 0.7], size: [0.8, 1.0], rotation: [-30, 30], shape: { type: 'circle', radius: 0.22 },
    space: 'world', velocity: [0, 0.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // The dust blast: the procedural debris burst (ridged dust jets and grit thrown up, sagging into a settling haze).
    id: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.01, count: 2 }, { time: 0.07, count: 1 }],
    lifetime: [1.1, 1.4], speed: [0.15, 0.4], size: [1.3, 1.6], rotation: [-8, 8], shape: { type: 'sphere', radius: 0.25 },
    space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.85], [1, 1.1]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: KICK, blend: 'alpha', intensity: 1, material: 'dustburst', order: -1 },
  },
  vent('vent_l', [-0.65, 0.35, 0.1], [1, 1]),
  vent('vent_r', [0.6, 0.4, -0.1], [1, 1]),
  vent('vent_up', [0.08, 0.8, 0], [1, 1]),
  {
    // Fire: a small flare-up of the heat shield licking out behind the pod: overlapping lobes of the fireball clip.
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    bursts: [{ time: 0, count: 2 }, { time: 0.08, count: 1 }],
    lifetime: [0.5, 0.6], speed: [0.1, 0.3], size: [0.7, 0.85], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.22 },
    space: 'world', velocity: [0.05, 0.45, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 0 },
  },
  // ---- the fall ----
  {
    // Hidden carrier: lifted to the start point; on its death it releases the falling pod.
    id: 'lift', phase: 'anticipation', anchor: 'target', ...one(LIFT_AT), lifetime: LIFT, size: 0.01, shape: { type: 'point' },
    space: 'world', velocity: carry(START, LIFT), colorOverLifetime: [],
    subEmitters: ['f_smoke', 'f_shed', 'f_flame', 'f_rim', 'f_body', 'f_nose'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Soot trail: a grey ribbon behind the pod, left hanging and drawn in after it.
    id: 'f_smoke', ...falling, lifetime: FALL + 0.5, size: 0.4, colorOverLifetime: [],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    trail: { lifetime: 0.7, width: [[0, 1.1], [0.5, 0.8], [0.9, 0.35], [1, 0.15]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 0 }, { t: 0.4, color: '#ffffff', a: 0.5 }, { t: 0.85, color: '#ffffff', a: 0.75 }, { t: 1, color: '#ffffff', a: 0.2 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Re-entry flame streaming off the heat shield: a short tapered ribbon, dull orange to red.
    id: 'f_flame', ...falling, size: 0.4, colorOverLifetime: [],
    trail: { lifetime: 0.3, width: [[0, 0.2], [0.12, 0.8], [0.45, 0.5], [1, 0]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.25, color: '#d0d0d0', a: 0.85 }, { t: 0.6, color: '#7a7a7a', a: 0.45 }, { t: 1, color: '#404040', a: 0 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
  },
  {
    // Hot flecks peeling off the heat shield, falling behind the pod and scattering.
    id: 'f_shed', sub: true, anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 20 }], maxParticles: 24,
    lifetime: [0.2, 0.5], speed: [0.3, 1.2], size: [0.02, 0.035], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [FALL_V[0] * 0.8, FALL_V[1] * 0.8, FALL_V[2] * 0.8], gravity: 4, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  // The falling pod: a lit rim behind a dark body, both stretched back along the fall from the nose.
  { id: 'f_rim', ...falling, size: POD_W + RIM, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: (POD_H * 1.05 - POD_W) / SPEED, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'f_body', ...falling, size: POD_W, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: (POD_H - POD_W) / SPEED, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  {
    // The heat-shield nose: a white-hot glow at the head of the pod, the brightest point in flight.
    id: 'f_nose', ...falling, size: 0.3, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 3 },
  },
  // ---- the landed pod ----
  standing('pod_rim', POD_W + RIM, POD_H + RIM, 1),
  standing('pod_body', POD_W, POD_H, 1),
  standing('pod_heat', POD_W * 0.9, POD_H * 0.34, 1, 'soft_circle'),
  {
    // Open: a hidden carrier rises to the seam and fires the steam vents and the shell plates there.
    id: 'seam', phase: 'impact', anchor: 'target', ...one(0), lifetime: HOLD, size: 0.01, shape: { type: 'point' },
    space: 'world', velocity: carry([0, SEAM_Y, 0], HOLD), colorOverLifetime: [],
    subEmitters: ['vent_l', 'vent_r', 'vent_up', 'plates'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Shell plates flung off the pod, arcing down, landing, then shrinking away.
    id: 'plates', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 8, bursts: [{ time: 0, count: 6 }],
    lifetime: [1.1, 1.4], speed: [1.0, 1.8], size: [0.11, 0.17], rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.18 },
    space: 'world', velocity: [0, 1.6, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0.25]],
    render: { mode: 'mesh', mesh: PLATE, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- impact ----
  jet('sparks', 18, [1.2, 2.6, 0.3], [0.8, 1.6], [0.35, 0.6], [0.025, 0.04]),
  jet('sparks_b', 12, [-1.6, 2.0, -0.4], [0.7, 1.5], [0.3, 0.55], [0.022, 0.036]),
  {
    // Embers riding the heat up out of the fire and the smoke.
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18, bursts: [{ time: 0.12, count: 10 }, { time: 0.45, count: 6 }],
    lifetime: [1.0, 1.5], speed: [0.2, 0.5], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.35 }, space: 'world',
    velocity: [0.12, 0.8, 0], noise: { strength: 0.25, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // The contact flash: a small white-hot core at the heat shield, gone in two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.09, size: 0.7, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 3 },
  },
];

export default defineEffect({
  id: 'spawn/drop_pod',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LAND },
    { name: 'impact', start: LAND, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud (the scorch): a soft blob with warped, noise-eroded edges.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 11 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#3a3430' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Hot glows on the ground (approach light, crater, contact light): warped and ragged, no erosion.
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    steam: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: STEAM }, { node: 'soft', distance: 0.3 }] },
    dustburst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 0.9, scroll: [0, 0.08], octaves: 3, seed: 5 }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'dissolve', from: 0, to: 0.55, edge: 0.25, edgeColor: '#2c261f' }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'approach', anchor: 'target', phase: 'anticipation', color: 'element', intensity: [[0, 0], [0.5, 0.4], [1, 2]], range: 2.5 },
    { id: 'landing', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 4], [0.3, 1.8], [1, 0.4]], range: 3 },
  ],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 22, seconds: 0.2 }], hitstop: { seconds: 0.03 } },
});
