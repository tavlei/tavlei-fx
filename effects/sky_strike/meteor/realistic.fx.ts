// sky_strike/meteor, realistic (ultimate; fire and ice): one heavy body comes down at a slant onto the marked spot.
// Telegraph: the ground under it starts to glow in its light and a little dust lifts. Travel: a white-hot tracer head
// (brighter than anything behind it) with a short tapered flame ribbon and a long smoke trail left hanging in the sky,
// shedding hot flecks. Impact: a soft layered flash (a wide bloom on the ground, a halo, a two-frame white core), then a
// big turbulent fireball (overlapping lobes of the procedural volumetric clip textures/procedural/fireball_burst.png
// kept white, its brightness mapped to a blackbody ramp), a dense spray of sparks in three uneven jets, faceted chunks
// that arc out under gravity trailing smoke and bounce once, a sharp dust and debris kick off the ground
// (textures/procedural/debris_burst.png), a soot column that climbs and outlives the fire by seconds
// (textures/procedural/smoke_column_a.png: lobed, lit from the top), embers riding the heat, a glowing crater that cools and a scorch that stays.
// Ice: an ice comet: cold blue-white head and frost-vapour trail; the fireball clip mapped to a cold vapour ramp, ice
// shards and chunks flung out, a frost-dust kick and a cold vapour column, snow sifting down and a frost mark.
// The fall is a hidden carrier particle thrown up to the start point; on its death it releases the meteor
// parts, which fly back down onto the target and die there. Numbers are art, tuned by eye on the renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'ice', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const COLUMN = { file: 'textures/procedural/smoke_column_a.png' } as const;
const KICK = { file: 'textures/procedural/debris_burst.png' } as const;
/** Fireball brightness -> desaturated blackbody: soot shell, deep red-brown, dull orange, pale yellow, white-hot core. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#1c1816', a: 1 },
  { t: 0.12, color: '#2e2622', a: 1 },
  { t: 0.25, color: '#5a3220', a: 1 },
  { t: 0.4, color: '#a05a2a', a: 1 },
  { t: 0.58, color: '#e0a060', a: 1 },
  { t: 0.75, color: '#fbe0a8', a: 1 },
  { t: 0.9, color: '#fff6e4', a: 1 },
];
/** Fireball brightness -> cold vapour: dark slate shell, steel blue body, pale ice and white at the dense core. */
const FROST: Gradient = [
  { t: 0, color: '#34485c', a: 1 },
  { t: 0.15, color: '#4a6680', a: 1 },
  { t: 0.3, color: '#6a8ca8', a: 1 },
  { t: 0.5, color: '#7aa2c0', a: 1 },
  { t: 0.7, color: '#b8d8ec', a: 1 },
  { t: 0.9, color: '#f0f9ff', a: 1 },
];
/** Plume brightness -> warm soot greys (fire) or cold slate (ice); darker than the fireball. */
const SOOT: Gradient = [
  { t: 0, color: '#2a2522', a: 1 },
  { t: 0.45, color: '#4a423e', a: 1 },
  { t: 1, color: '#847a74', a: 1 },
];
const COLD_SMOKE: Gradient = [
  { t: 0, color: '#1e2a34', a: 1 },
  { t: 0.45, color: '#3a4c5c', a: 1 },
  { t: 1, color: '#6a8296', a: 1 },
];
/** Debris-burst brightness -> brown earth dust (fire) or blue-grey frost dust (ice). */
const DUST: Gradient = [
  { t: 0, color: '#16120f', a: 1 },
  { t: 0.45, color: '#2c261f', a: 1 },
  { t: 1, color: '#564a3e', a: 1 },
];
const FROST_DUST: Gradient = [
  { t: 0, color: '#1c2630', a: 1 },
  { t: 0.45, color: '#46606e', a: 1 },
  { t: 1, color: '#9ab8c8', a: 1 },
];
/** Chip mesh: a small three-sided pyramid, so each chunk shows hard facets and turns a different face to the camera. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.55, segments: 5 };

// Timing (s). The carrier rises for CARRY, the meteor falls for FALL and hits at HIT.
const T_TRAVEL = 0.45;
const CARRY_AT = 0.35;
const CARRY = 0.35;
const FALL = 0.85;
const HIT = CARRY_AT + CARRY + FALL;
const T_LINGER = HIT + 0.45;
const SMOKE_TAIL = 0.6;
const T_DISS = 3.3;
const END = 4.3;
/** Start of the fall (m from the target): up and to the left, so it comes in at a slant; it fades in there, as if out of
 * the distance, inside the frame. */
const START: Vec3 = [-1.15, 2.8, 0.4];
const CARRIER_V: Vec3 = [START[0] / CARRY, START[1] / CARRY, START[2] / CARRY];
const FALL_V: Vec3 = [-START[0] / FALL, -START[1] / FALL, -START[2] / FALL];

const look = (p: Palette, el: 'fire' | 'ice'): Record<string, Gradient> => {
  const fire = el === 'fire';
  const smoke = fire ? '#5a524c' : '#364656';
  return {
    carrier: g([[0, '#000000', 0], [1, '#000000', 0]]),
    // Telegraph: the ground lit by the incoming body, and dust stirred ahead of it.
    ground_glow: fire
      ? g([[0, '#ffb070', 0], [0.5, '#ffb070', 0.25], [0.9, '#ffd8a0', 0.75], [1, '#ffd8a0', 0]])
      : g([[0, '#9ad8f0', 0], [0.5, '#9ad8f0', 0.25], [0.9, '#d8f4ff', 0.75], [1, '#d8f4ff', 0]]),
    // The falling body.
    m_core: g([[0, '#ffffff', 0], [0.1, '#ffffff', 1], [1, p[4], 1]]),
    m_flame: fire
      ? g([[0, '#e85318', 0], [0.1, '#e85318', 0.95], [1, '#e85318', 0.95]])
      : g([[0, '#1479ba', 0], [0.1, '#1479ba', 0.95], [1, '#1479ba', 0.95]]),
    m_smoke: g([[0, smoke, 0], [0.08, smoke, 0.75], [0.56, smoke, 0.7], [0.8, smoke, 0.35], [1, smoke, 0]]),
    m_shed: fire
      ? g([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.3, p[3], 1], [0.7, p[2], 0.8], [1, p[1], 0]]),
    // Impact.
    scorch: fire
      ? g([[0, '#1c1412', 0], [0.02, '#1c1412', 0.85], [0.8, '#1c1412', 0.7], [1, '#1c1412', 0]])
      : g([[0, p[1], 0], [0.02, p[1], 0.7], [0.8, '#5a88a8', 0.6], [1, '#5a88a8', 0]]),
    crater: fire
      ? g([[0, p[4], 1], [0.1, p[3], 0.9], [0.4, p[2], 0.6], [0.75, p[2], 0.48], [1, p[0], 0]])
      : g([[0, '#ffffff', 1], [0.1, p[4], 0.8], [0.4, p[3], 0.45], [0.7, p[2], 0.38], [1, p[2], 0]]),
    kick: only(fire, w([[0, 0.9], [0.35, 0.7], [0.6, 0]])),
    skirt: only(fire, w([[0, 0], [0.15, 0.6], [0.5, 0.45], [0.75, 0]])),
    kick_ice: only(!fire, w([[0, 0.9], [0.35, 0.7], [0.6, 0]])),
    skirt_ice: only(!fire, w([[0, 0], [0.15, 0.6], [0.5, 0.45], [0.75, 0]])),
    soot: only(fire, w([[0, 0], [0.15, 0.7], [0.5, 0.6], [0.72, 0.2], [0.8, 0]])),
    soot_ice: only(!fire, w([[0, 0], [0.15, 0.75], [0.55, 0.65], [0.78, 0.3], [0.88, 0]])),
    fireball: only(fire, w([[0, 1], [0.3, 1], [0.48, 0.4], [0.62, 0]])),
    frostball: only(!fire, w([[0, 1], [0.3, 0.95], [0.48, 0.4], [0.62, 0]])),
    flash: g([[0, '#ffffff', 1], [0.35, p[4], 0.8], [1, p[3], 0]]),
    flash_wide: g([[0, p[4], 0.85], [0.3, p[3], 0.6], [1, p[2], 0]]),
    flash_ground: g([[0, '#ffffff', 1], [0.25, p[4], 0.8], [1, p[3], 0]]),
    sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
    chunks: fire
      ? g([[0, p[3], 1], [0.12, '#7a3a1c', 1], [0.35, '#3a2c26', 1], [0.85, '#2e2622', 1], [1, '#2e2622', 0]])
      : g([[0, '#ffffff', 1], [0.15, p[3], 1], [0.5, '#8cc6e0', 1], [0.85, p[2], 0.9], [1, p[2], 0]]),
    embers: fire
      ? g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.95], [0.7, p[3], 0.8], [1, p[3], 0]]),
  };
};

const withJets = (l: Record<string, Gradient>): Record<string, Gradient> => ({ ...l, sparks_b: l.sparks!, sparks_c: l.sparks! });
const ELEMENTS = { fire: withJets(look(RAMPS.fire, 'fire')), ice: withJets(look(RAMPS.ice, 'ice')) };

const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
/** A meteor part: released where the carrier dies, flying back down onto the target and dying on it. */
const falling = { sub: true, anchor: 'target' as const, loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time: 0, count: 1 }], lifetime: FALL + 0.08,
  collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 }, shape: { type: 'point' as const }, space: 'world' as const, velocity: FALL_V };

/** Hot streaks thrown off the hit in one jet, arcing down and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
});
/** The fireball: a big lobe and two smaller ones of the procedural fireball clip (each plays every frame once: a white-hot
 * core rolling out through a dark smoke shell, cooling to soot), its brightness mapped to the blackbody (fire) or cold
 * vapour (ice) ramp; the third boils up out of the first a beat later, so the mass is lumpy, never one round ball. */
const lobes = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
  bursts: [{ time: 0, count: 2 }, { time: 0.14, count: 1 }],
  lifetime: [1.5, 1.7], speed: [0.1, 0.35], size: [1.6, 2.1], rotation: [-18, 18], shape: { type: 'sphere', radius: 0.3 },
  space: 'world', velocity: [0, 0.7, 0], gravity: 0, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.75], [0.3, 1], [1, 1.15]], textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material, order: 2 },
});
/** The ground kick: the procedural debris burst (ridged dust jets and chips thrown up, sagging into a settling haze). */
const kick = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.01, count: 2 }, { time: 0.08, count: 1 }],
  lifetime: [1.3, 1.6], speed: [0.2, 0.5], size: [1.22, 1.58], rotation: [-8, 8], shape: { type: 'sphere', radius: 0.4 },
  space: 'world', velocity: [0, 0.15, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [1, 1.1]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: KICK, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** The dust skirt: soft plume puffs mapped to dust that roll out low along the ground from the crater and thin out. */
const skirt = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10, bursts: [{ time: 0.03, count: 8 }],
  lifetime: [1.3, 1.7], speed: [0.7, 1.1], size: [0.9, 1.2], rotation: [-30, 30], shape: { type: 'circle', radius: 0.35 },
  space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** The soot column: the procedural plume climbing out of the fireball and outliving it by seconds. */
const column = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
  bursts: [{ time: 0.12, count: 3 }, { time: 0.3, count: 2 }, { time: 0.5, count: 2 }, { time: 0.75, count: 2 }],
  lifetime: [2.0, 2.4], speed: [0.08, 0.25], size: [1.25, 1.65], rotation: [-8, 8], shape: { type: 'sphere', radius: 0.35 },
  space: 'world', velocity: [0.15, 0.75, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: COLUMN, blend: 'alpha', intensity: 1, material, order: -1 },
});

const emitters: Emitter[] = [
  // ---- residue under everything ----
  {
    id: 'scorch', phase: 'impact', anchor: 'target', ...one(0.02), lifetime: END - HIT - 0.05, size: 3.6, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.04, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  {
    // Telegraph: the ground under the incoming body brightens in its light (soft, uneven, no ring).
    id: 'ground_glow', phase: 'telegraph', anchor: 'target', ...one(0.05), lifetime: HIT - 0.05, size: 1.9, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1.5], [1, 0.8]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 0.7, material: 'glow', order: -1 },
  },
  {
    // The crater glows where it struck and cools.
    id: 'crater', phase: 'impact', anchor: 'target', ...one(0), lifetime: 2.32, size: 1.94, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.0, material: 'glow', order: -1 },
  },
  column('soot', 'plume'),
  column('soot_ice', 'cold_plume'),
  kick('kick', 'dustburst'),
  kick('kick_ice', 'frostkick'),
  skirt('skirt', 'dustburst'),
  skirt('skirt_ice', 'frostkick'),
  // ---- the fall ----
  {
    // Hidden carrier: thrown up to the start point; on its death it releases the meteor.
    id: 'carrier', phase: 'telegraph', anchor: 'target', ...one(CARRY_AT), lifetime: CARRY, size: 0.01, shape: { type: 'point' },
    space: 'world', velocity: CARRIER_V, colorOverLifetime: [],
    subEmitters: [{ trigger: 'death', emitter: 'm_smoke' }, { trigger: 'death', emitter: 'm_shed' }, { trigger: 'death', emitter: 'm_flame' }, { trigger: 'death', emitter: 'm_core' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke trail: a wide grey ribbon behind the body; the body stops on the ground and the ribbon is drawn in after it.
    id: 'm_smoke', ...falling, lifetime: FALL + SMOKE_TAIL, size: 0.7, colorOverLifetime: [],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    trail: { lifetime: 0.85, width: [[0, 1.6], [0.5, 1.1], [0.9, 0.45], [1, 0.2]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 0 }, { t: 0.4, color: '#ffffff', a: 0.55 }, { t: 0.85, color: '#ffffff', a: 0.8 }, { t: 1, color: '#ffffff', a: 0.3 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Flame and heat behind the head: a short tapered ribbon, dull orange to red.
    id: 'm_flame', ...falling, size: 0.83, colorOverLifetime: [],
    trail: { lifetime: 0.62, width: [[0, 0.28], [0.12, 1.05], [0.45, 0.72], [1, 0]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.25, color: '#d0d0d0', a: 0.85 }, { t: 0.6, color: '#7a7a7a', a: 0.45 }, { t: 1, color: '#404040', a: 0 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot flecks peeling off the body: released with it but slower, they fall behind it and scatter.
    id: 'm_shed', sub: true, anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 36 }], maxParticles: 40,
    lifetime: [0.25, 0.75], speed: [0.3, 1.6], size: [0.025, 0.045], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: [FALL_V[0] * 0.8, FALL_V[1] * 0.8, FALL_V[2] * 0.8], gravity: 4, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // The head: a white-hot tracer core stretched along the fall, the brightest point in flight.
    id: 'm_core', ...falling, size: 0.24, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.13, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 3 },
  },
  // ---- impact ----
  lobes('fireball', 'burst'),
  lobes('frostball', 'frost'),
  {
    // Contact flash, layered: a wide soft bloom lying on the ground ...
    id: 'flash_ground', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.2, size: 1.5, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.8, material: 'glow', order: 3 },
  },
  {
    // ... a soft halo around the contact ...
    id: 'flash_wide', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.14, size: 1.3, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: 3 },
  },
  {
    // ... and a small white-hot core, gone in two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.08, size: 0.8, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'glow', order: 3 },
  },
  jet('sparks', 34, [1.0, 4.2, 0.4], [1.0, 1.9], [0.5, 0.95], [0.03, 0.05]),
  jet('sparks_b', 22, [-2.4, 3.2, -0.6], [0.9, 2.0], [0.45, 0.85], [0.028, 0.045]),
  jet('sparks_c', 14, [0.4, 2.2, 0.6], [0.8, 1.8], [0.4, 0.7], [0.025, 0.04]),
  {
    // Heavy chunky rocks thrown out at about 45 degrees, falling back and bouncing once.
    id: 'chunks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20, bursts: [{ time: 0.01, count: 16 }],
    lifetime: [1.3, 1.8], speed: [1.6, 2.8], size: [0.16, 0.28], rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.25 },
    space: 'world', velocity: [0.3, 3.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.9], [1, 0.4]],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Fire: embers riding the heat up out of the smoke. Ice: snow sifting down through the mist.
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30, bursts: [{ time: 0.15, count: 16 }, { time: 0.5, count: 10 }],
    lifetime: [1.2, 1.8], speed: [0.3, 0.7], size: [0.025, 0.04], shape: { type: 'sphere', radius: 0.6 }, space: 'world',
    velocity: [0.15, 0.9, 0], noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
];

export default defineEffect({
  id: 'sky_strike/meteor',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: T_TRAVEL },
    { name: 'travel', start: T_TRAVEL, end: HIT },
    { name: 'impact', start: HIT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 11 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#3a3430' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Flame licks: warped and noisy; no erosion (eroded flame went to black specks as it cooled).
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 3, seed: 7 },
      { node: 'soft', distance: 0.4 },
    ] },
    // Hot glows (ground light, crater, flash): warped and ragged, no erosion (no dark specks).
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    // The fireball clip: its brightness picks the blackbody ramp (fire) or the cold vapour ramp (ice).
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    frost: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: FROST }, { node: 'soft', distance: 0.3 }] },
    // The plume and debris clips: brightness picks soot or dust greys.
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    cold_plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD_SMOKE }, { node: 'soft', distance: 0.3 }] },
    dustburst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 0.9, scroll: [0, 0.08], octaves: 3, seed: 5 }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'dissolve', from: 0, to: 0.55, edge: 0.25, edgeColor: '#2c261f' }, { node: 'soft', distance: 0.3 }] },
    frostkick: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 0.9, scroll: [0, 0.08], octaves: 3, seed: 5 }, { node: 'ramp', input: 'luma', gradient: FROST_DUST }, { node: 'dissolve', from: 0, to: 0.55, edge: 0.25, edgeColor: '#46606e' }, { node: 'soft', distance: 0.3 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'approach', anchor: 'target', phase: 'travel', color: 'element', intensity: [[0, 0.5], [0.8, 3], [1, 5]], range: 5 },
    { id: 'blast', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 12], [0.3, 6], [1, 2.5]], range: 9 },
    { id: 'afterglow', anchor: 'target', phase: 'linger', color: 'element', intensity: [[0, 2.5], [1, 0]], range: 5 },
  ],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.3, frequency: 20, seconds: 0.6 }], hitstop: { seconds: 0.06 } },
});
