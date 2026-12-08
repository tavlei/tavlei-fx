// projectile/spear, realistic (damage; physical, lightning): a long thrown spear from `from` to `to`, which sticks in
// the target. Release: a small dust puff off the throwing hand. Travel: a long dark shaft with a lighter grain line and
// a lit steel head, aimed along the flight and wobbling a few degrees, drawing a narrow straight streak (a dark sheath
// ribbon under a thin hot core ribbon) and leaving a thin wake of the pre-lit plume atlas
// (a thin continuous dust ribbon) hanging on the line; a faint heat haze rides the head.
// Physical sheds steel flecks; lightning crawls with forked arcs (procedural storm_bolt over its darker indigo rim)
// along the shaft and spits crackle sparks. Impact: a one-frame white glint, sparks in three uneven jets thrown back
// off the hit with darker warm bodies, dark lit chips (rock_chips atlas) that arc under gravity, bounce and shrink
// away, a dust (physical) or ozone (lightning) column of plume puffs that climbs and outlives everything, and lightning
// re-strikes in three weakening beats. The spear stays embedded, quivering a moment, then fades with the smoke.
// Each element switches on its own layers; the others stay at zero alpha. No rings. Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'physical' | 'lightning';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_RIM = { file: 'textures/procedural/storm_bolt_rim.png' } as const;
/** Plume brightness -> brown earth dust (meteor DUST, a touch lifted): lit tops, shaded undersides, stays dark. */
const DUST: Gradient = [
  { t: 0, color: '#1c1713', a: 1 },
  { t: 0.45, color: '#3a3128', a: 1 },
  { t: 1, color: '#6a5a4a', a: 1 },
];
/** Plume brightness -> cold slate ozone haze (lightning); same values as DUST, cool hue. */
const OZONE: Gradient = [
  { t: 0, color: '#1a1c2a', a: 1 },
  { t: 0.45, color: '#33374c', a: 1 },
  { t: 1, color: '#626a86', a: 1 },
];

const RELEASE = 0.14;
const HIT = 0.62;
const FLIGHT = HIT - RELEASE;
const T_LINGER = 0.9;
/** 2.4 s: sampled frames at 0.1 (release), 0.3 and 0.5 (flight), 0.7 (just after the hit), then linger. */
const END = 2.4;
/** Spear length behind the head (m, at the ride velocity of 1 m/s). */
const SHAFT = 0.95;
/** The embedded spear rests this long after the quiver, fading out. */
const STUCK = 0.6;

const look = (p: Palette, el: El): Record<string, Gradient> => {
  const phys = el === 'physical';
  const shaft = phys ? '#5a4634' : '#34324e';
  const grain = phys ? '#a08668' : '#7a80b0';
  const head = phys ? '#c4beb6' : '#a8b2e4';
  const dust = phys ? '#5e4e40' : '#4a5068';
  const hold = (c: string, a = 1) => g([[0, c, a], [1, c, a]]);
  const sparks = phys
    ? g([[0, '#fff4dc', 1], [0.12, '#f4a650', 1], [0.5, '#b85a20', 0.95], [1, '#4a2210', 0]])
    : g([[0, '#ffffff', 1], [0.12, '#dce6ff', 1], [0.5, '#8fa0d8', 0.95], [1, '#3a4266', 0]]);
  return {
    // Residue.
    wake: g([[0, dust, 0], [0.06, dust, 0.55], [FLIGHT / (FLIGHT + 0.7), dust, 0.5], [1, dust, 0]]),
    kick_dust: only(phys, w([[0, 0.9], [0.4, 0.7], [1, 0]])),
    kick_ozone: only(!phys, w([[0, 0.85], [0.4, 0.6], [1, 0]])),
    glint_body: g([[0, phys ? '#d08a48' : '#7a88c8', 0.95], [0.5, phys ? '#7a4a28' : '#3e4878', 0.7], [1, phys ? '#3a2a20' : '#22263c', 0]]),
    dust_column: only(phys, w([[0, 0], [0.1, 0.8], [0.5, 0.6], [0.8, 0.28], [1, 0]])),
    ozone_column: only(!phys, w([[0, 0], [0.1, 0.62], [0.5, 0.45], [0.8, 0.2], [1, 0]])),
    release_dust: only(phys, w([[0, 0], [0.15, 0.55], [1, 0]])),
    release_ozone: only(!phys, w([[0, 0], [0.15, 0.45], [1, 0]])),
    haze: hold('#ffffff'),
    // Flight.
    trail_dark: g([[0, phys ? '#3a3028' : '#262250', 0], [0.06, phys ? '#3a3028' : '#262250', 0.7], [FLIGHT / (FLIGHT + 0.26), phys ? '#3a3028' : '#262250', 0.7], [1, phys ? '#3a3028' : '#262250', 0]]),
    trail_core: g([[0, p[3], 0], [0.06, p[3], 0.75], [FLIGHT / (FLIGHT + 0.14), p[3], 0.75], [1, p[3], 0]]),
    shaft: hold(shaft),
    grain: hold(grain, 0.9),
    head_rim: hold(phys ? '#3a3430' : '#22264a', 0.9),
    head: hold(head),
    tip: hold(p[4], phys ? 0.75 : 0.95),
    flecks: only(phys, g([[0, '#ffffff', 1], [0.3, '#d8d0c4', 1], [1, '#7a7068', 0]])),
    crackle: only(!phys, sparks),
    arcs_ride_rim: only(!phys, g([[0, '#2c3048', 0.9], [1, '#1c2030', 0]])),
    arcs_ride: only(!phys, g([[0, p[4], 1], [0.4, p[3], 0.9], [1, p[2], 0]])),
    // Impact.
    glint: g([[0, '#ffffff', 1], [0.5, p[4], 0.7], [1, p[3], 0]]),
    sparks,
    sparks_b: sparks,
    sparks_c: sparks,
    // Dark lit chips: a warm glow for a beat (lightning: scorched), then dark stone.
    chips: phys
      ? g([[0, '#b8a690', 1], [0.15, '#8a7a6a', 1], [0.85, '#7a6c60', 1], [1, '#7a6c60', 0]])
      : g([[0, '#c8d0ff', 1], [0.12, '#6e6a80', 1], [0.85, '#5e5a6a', 1], [1, '#5e5a6a', 0]]),
    arcs_hit_rim: only(!phys, g([[0, '#2c3048', 1], [0.5, '#2c3048', 0.8], [1, '#1c2030', 0]])),
    arcs_hit: only(!phys, g([[0, p[4], 1], [0.3, p[3], 0.9], [0.6, p[4], 0.8], [1, p[2], 0]])),
    // The embedded spear: quiver, then rest and fade with the smoke.
    quiver: hold(shaft),
    quiver_head: hold(head),
    stuck: g([[0, shaft, 1], [0.3, shaft, 1], [1, shaft, 0]]),
    stuck_grain: g([[0, grain, 0.9], [0.3, grain, 0.9], [1, grain, 0]]),
    arcs_stuck_rim: only(!phys, g([[0, '#2c3048', 0.8], [1, '#1c2030', 0]])),
    arcs_stuck: only(!phys, g([[0, p[4], 0.85], [0.4, p[3], 0.7], [1, p[2], 0]])),
  };
};

const ELEMENTS = { physical: look(RAMPS.physical, 'physical'), lightning: look(RAMPS.lightning, 'lightning') };

/** Re-spawned every step on the head, so it rides the flight (aimed: local +X is the flight). A small random speed
 * tilts each copy a few degrees: the spear's wobble. */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [], maxParticles: 6,
  lifetime: 0.03, speed: [0.02, 0.05] as [number, number], shape: { type: 'sphere' as const, radius: 0.001 }, space: 'local' as const, colorOverLifetime: [] };
/** The same on the target after the hit: the embedded spear shaking (a larger tilt) for the impact phase. */
const shake = { ...ride, phase: 'impact' as const, anchor: 'target' as const, speed: [0.03, 0.08] as [number, number] };
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

/** One particle rides the head and draws `len` seconds of straight streak behind it, peeling off after the hit. */
const ribbon = (id: string, size: number, len: number, blend: 'alpha' | 'additive', intensity: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', ...once, lifetime: FLIGHT + len, size, space: 'local', colorOverLifetime: [],
  trail: { lifetime: len / (FLIGHT + len), width: [[0, 1], [0.5, 0.75], [1, 0.1]], colorOverTrail: w([[0, 1], [0.5, 0.75], [1, 0]]), minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'streak', blend, intensity },
});
/** The contact kick: a dense, dark dust (ozone) burst torn back off the hit, so the impact reads on a light ground. */
const kick = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 3 }], maxParticles: 4,
  lifetime: [0.45, 0.65], speed: [0.3, 0.7], size: [0.3, 0.42], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: [-0.9, 0.35, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.4]], textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** The column: dust (or ozone haze) kicked back off the hit, climbing and outliving the rest. */
const column = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
  bursts: [{ time: 0.02, count: 2 }, { time: 0.16, count: 1 }, { time: 0.36, count: 1 }, { time: 0.58, count: 1 }],
  lifetime: [1.5, 1.8], speed: [0.06, 0.15], size: [0.6, 0.8], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.08 },
  space: 'world', velocity: [-0.3, 0.42, 0.05], colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 1.35]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
const releasePuff = (id: string, material: string): Emitter => ({
  id, phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0, count: 2 }],
  lifetime: [0.7, 0.9], speed: [0.1, 0.25], size: [0.35, 0.45], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.06 },
  space: 'world', velocity: [0.25, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [1, 1.3]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** Hot streaks thrown back off the hit in one jet, arcing down and skipping on the ground (alpha: a warm body that
 * reads on a light ground). */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size: [0.028, 0.042], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
});
/** Forked arcs (lightning): channels stretched along a random direction, a random bolt each; `rim` is the dark indigo
 * shell under the bright channel. */
const arcs = (id: string, rim: boolean, base: Omit<Emitter, 'id' | 'render' | 'colorOverLifetime' | 'textureSheet'>, stretch = 0.1): Emitter => ({
  ...base, id, colorOverLifetime: [],
  ...(rim ? { size: (base.size as [number, number]).map((s) => s * 1.6) as [number, number] } : {}),
  textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
  render: rim
    ? { mode: 'stretched', stretch, texture: BOLT_RIM, blend: 'alpha', intensity: 1 }
    : { mode: 'stretched', stretch, texture: BOLT, blend: 'additive', intensity: 2.2, order: 1 },
});
const rideArcs = {
  phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 28, bursts: [], maxParticles: 6,
  lifetime: [0.04, 0.06] as [number, number], speed: [0.2, 0.6] as [number, number], size: [0.12, 0.18] as [number, number],
  shape: { type: 'sphere' as const, radius: 0.04 }, space: 'local' as const, velocity: [1.2, 0, 0] as Vec3,
};
const hitArcs = {
  phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: 8,
  bursts: [{ time: 0, count: 3 }, { time: 0.1, count: 2 }, { time: 0.24, count: 1 }],
  lifetime: [0.05, 0.08] as [number, number], speed: [3, 5] as [number, number], size: [0.14, 0.2] as [number, number],
  shape: { type: 'sphere' as const, radius: 0.05 }, space: 'world' as const, velocity: [-1.5, 1.2, 0] as Vec3,
};
const stuckArcs = {
  phase: 'linger' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0, maxParticles: 4,
  bursts: [{ time: 0.05, count: 1 }, { time: 0.22, count: 1 }, { time: 0.42, count: 1 }],
  lifetime: [0.05, 0.07] as [number, number], speed: [0.2, 0.5] as [number, number], size: [0.1, 0.14] as [number, number],
  shape: { type: 'sphere' as const, radius: 0.04 }, space: 'local' as const, velocity: [1.0, 0, 0] as Vec3,
};
const shaftRender = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak', blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

// Draw order: plume residue and haze (-1); streak ribbons, shaft, rims (0); head, sparks, chips, arcs (1); tip (2);
// glint (3).
const emitters: Emitter[] = [
  // ---- residue under everything ----
  releasePuff('release_dust', 'dust'),
  releasePuff('release_ozone', 'ozone'),
  {
    // A thin continuous wake of dust (ozone haze) left on the flight line, widening and thinning toward its old end.
    id: 'wake', phase: 'travel', anchor: 'projectile', ...once, lifetime: FLIGHT + 0.7, size: 0.1, space: 'local', colorOverLifetime: [],
    trail: { lifetime: 0.7 / (FLIGHT + 0.7), width: [[0, 0.2], [0.2, 1], [0.6, 1.6], [1, 2.2]], colorOverTrail: w([[0, 0], [0.12, 0.8], [0.6, 0.5], [1, 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  kick('kick_dust', 'dust'),
  kick('kick_ozone', 'ozone'),
  column('dust_column', 'dust'),
  column('ozone_column', 'ozone'),
  {
    // Faint heat haze riding the head (screen-space shimmer, subtle).
    id: 'haze', ...ride, speed: 0, size: 0.5, velocity: [-1, 0, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  // ---- the straight streak ----
  ribbon('trail_dark', 0.075, 0.26, 'alpha', 1),
  ribbon('trail_core', 0.03, 0.12, 'additive', 1.6),
  // ---- the spear in flight ----
  arcs('arcs_ride_rim', true, rideArcs, 0.3),
  { id: 'shaft', ...ride, size: 0.12, velocity: [1, 0, 0], render: shaftRender(SHAFT) },
  { id: 'grain', ...ride, size: 0.04, velocity: [1, 0, 0], render: shaftRender(SHAFT - 0.05) },
  // ---- the embedded spear (shaft first; the head sits buried in the target) ----
  { id: 'quiver', ...shake, size: 0.12, velocity: [1, 0, 0], render: shaftRender(SHAFT) },
  {
    id: 'stuck', phase: 'linger', anchor: 'target', aim: true, ...once, speed: 0, lifetime: STUCK, size: 0.12,
    velocity: [0.01, 0, 0], space: 'local', colorOverLifetime: [], render: shaftRender(SHAFT * 100),
  },
  {
    id: 'stuck_grain', phase: 'linger', anchor: 'target', aim: true, ...once, speed: 0, lifetime: STUCK, size: 0.04,
    velocity: [0.01, 0, 0], space: 'local', colorOverLifetime: [], render: shaftRender((SHAFT - 0.05) * 100),
  },
  arcs('arcs_hit_rim', true, hitArcs),
  arcs('arcs_stuck_rim', true, stuckArcs, 0.3),
  // ---- head, sparks, chips, arcs ----
  // A dark edge one size up under the head, so the steel point keeps its shape on a light ground.
  { id: 'head_rim', ...ride, size: 0.32, velocity: [1, 0, 0], render: shaftRender(0.36, 1) },
  { id: 'head', ...ride, size: 0.26, velocity: [1, 0, 0], render: shaftRender(0.34, 1) },
  { id: 'quiver_head', ...shake, size: 0.26, velocity: [1, 0, 0], render: shaftRender(0.34, 1) },
  {
    // Physical: steel flecks shaken off the head. Lightning: crackle sparks spat off the shaft.
    id: 'flecks', phase: 'travel', anchor: 'projectile', loop: true, rate: 24, bursts: [], maxParticles: 12,
    lifetime: [0.12, 0.2], speed: [0.6, 1.3], size: [0.016, 0.024], shape: { type: 'sphere', radius: 0.06 },
    space: 'world', gravity: 6, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    id: 'crackle', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 16,
    lifetime: [0.08, 0.14], speed: [1, 2.2], size: [0.016, 0.024], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', gravity: 2, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  jet('sparks', 14, [-2.6, 2.0, 0.3], [0.6, 1.6], [0.3, 0.55]),
  jet('sparks_b', 9, [-1.2, 2.8, -0.4], [0.5, 1.4], [0.3, 0.5]),
  jet('sparks_c', 6, [-2.2, 0.6, 0.8], [0.4, 1.1], [0.2, 0.4]),
  {
    // Dark lit chips (rock_chips atlas, one random chip each) thrown back at about 45 degrees, falling, bouncing once
    // and shrinking away.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9, bursts: [{ time: 0.01, count: 7 }],
    lifetime: [0.9, 1.2], speed: [0.6, 1.3], size: [0.08, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 },
    space: 'world', velocity: [-1.3, 1.8, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  arcs('arcs_ride', false, rideArcs, 0.3),
  arcs('arcs_hit', false, hitArcs),
  arcs('arcs_stuck', false, stuckArcs, 0.3),
  // ---- the hot point ----
  {
    // A thin hot edge on the head.
    id: 'tip', ...ride, size: 0.1, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.3, texture: 'streak', blend: 'additive', intensity: 2.2, order: 2 },
  },
  {
    // A ragged hot body under the glint (alpha): a darker warm (cold) core that reads on a light ground.
    id: 'glint_body', phase: 'impact', anchor: 'target', ...once, lifetime: 0.16, size: 0.34, rotation: [0, 360], space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flare', order: 2 },
  },
  {
    // A white glint at contact, gone in one sampled frame.
    id: 'glint', phase: 'impact', anchor: 'target', ...once, lifetime: 0.08, size: 0.24, rotation: [0, 360], space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'flare', order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/spear',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: RELEASE },
    { name: 'travel', start: RELEASE, end: HIT },
    { name: 'impact', start: HIT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.4 }] },
    ozone: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: OZONE }, { node: 'soft', distance: 0.4 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.007, scale: 3, scroll: [0.6, 0.3], source: 'noise' }] },
    // The glint: warped and noisy, so it is an uneven hot point, not a clean disc.
    flare: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 3, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.physical[e.id]! })),
  lights: [
    { id: 'tip', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 0.3], [1, 0.3]], range: 0.9 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.0], [0.3, 0.35], [1, 0]], range: 1.0 },
  ],
  feel: { hitstop: { seconds: 0.04 }, shake: [{ phase: 'impact', amplitude: 0.025, frequency: 22, seconds: 0.12 }] },
});
