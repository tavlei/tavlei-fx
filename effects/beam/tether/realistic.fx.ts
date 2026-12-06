// beam/tether, realistic (nature, damage): a living vine of green force drawn from the caster's hand to the target.
// Anticipation: spores gather at the hand in a growing green glow. Release: a pale sap-bright head shoots across, the
// tether growing behind it, with torn leaves shed off its path. Impact: a short pale flash stretched along the beam on
// the target, a burst of leaf shreds and a puff of spores. Hold: the tether is a stack of tubes from source to target,
// broken up by scrolling noise so it is never a flat cylinder (a dark green sleeve that keeps its shape on a light
// ground, a saturated green body, a thin pale core); spores stream down it with a wobble, leaves (code-drawn torn-leaf
// sprite, tools/textures/procedural/tether_leaf.py) ride along it and peel off, tumbling and falling under gravity;
// the target repeats the hit three times a second (leaf shreds thrown back and falling, a spore puff, a flicker of
// pale green at the contact point) while a soft green spore haze builds up there. Dissipation: the tether thins and
// fades from source to target in half a second; the last leaves fall and the spore haze drifts up and thins for about
// a second. No rings, no discs. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The tether is a stack of cylinder meshes from the source along the aimed +X axis (the rig's from/to span).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** taxonomy/element.yaml nature ramp, dark to light. */
const N = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'] as const;
const LEAF = { file: 'textures/procedural/tether_leaf.png' } as const;

/** Tube length (m): the rig's 2 m from/to span. */
const SPAN = 1.96;
const SPEED = 9;
const REACH = 2 / SPEED;
const T_REL = 0.3;
const T_HIT = T_REL + REACH;
const T_HOLD = T_HIT + 0.04;
const T_OFF = 1.95;
const T_LINGER = T_OFF + 0.45;
const END = 3.2;

/** Spore haze: desaturated moss green, darker and greyer than the tether. */
const HAZE = '#4f6e40';

const tube = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: SPAN, segments: 16 });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };

/** A held band of the tether: a new tube every 1/30 s that lives one step, so its noise and width shimmer. */
const held = (id: string, r: number, blend: 'alpha' | 'additive', intensity: number, color: Gradient, material?: string, order?: number): Emitter => ({
  id, phase: 'hold', ...along, loop: true, maxParticles: 4, lifetime: 1 / 30 + 0.012, speed: 0, size: 1, rate: 30,
  bursts: [{ time: 0, count: 1 }], colorOverLifetime: color,
  render: { mode: 'mesh', mesh: tube(r), texture: 'disc', blend, intensity, ...(material ? { material } : {}), ...(order ? { order } : {}) },
});
/** The same band fading out over the dissipation. */
const fade = (id: string, r: number, blend: 'alpha' | 'additive', intensity: number, color: Gradient, lifetime: number, material?: string, order?: number): Emitter => ({
  id, phase: 'dissipation', ...along, loop: false, maxParticles: 1, lifetime, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], colorOverLifetime: color,
  render: { mode: 'mesh', mesh: tube(r), texture: 'disc', blend, intensity, ...(material ? { material } : {}), ...(order ? { order } : {}) },
});

const SLEEVE = g([0, '#1e4a1a', 0.85], [1, '#1e4a1a', 0.85]);
const BODY = g([0, '#4fae32', 0.9], [1, '#4fae32', 0.9]);
const CORE = g([0, N[4], 1], [1, N[4], 1]);

/** The repeating hit at the target: three times a second. */
const HIT_RATE = 3.3;

const emitters: Emitter[] = [
  // Residue under everything: the spore haze that builds up at the target and drifts up after.
  {
    id: 'haze', phase: 'hold', anchor: 'target', loop: true, rate: 6, bursts: [{ time: 0, count: 2 }], maxParticles: 16,
    lifetime: [1.0, 1.3], speed: [0.1, 0.25], size: [0.4, 0.55], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-0.2, 0.3, 0],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([0, HAZE, 0], [0.15, HAZE, 0.32], [0.6, '#66785c', 0.2], [1, '#6c7a64', 0]),
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'haze_late', phase: 'dissipation', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 3 }, { time: 0.2, count: 2 }], maxParticles: 6,
    lifetime: [0.9, 1.2], speed: [0.05, 0.15], size: [0.42, 0.55], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [-0.15, 0.35, 0],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([0, HAZE, 0], [0.15, HAZE, 0.26], [0.6, '#66785c', 0.16], [1, '#6c7a64', 0]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // Anticipation: spores gather at the hand in a growing green glow.
  {
    id: 'gather', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: T_REL, speed: 0, size: 0.4, shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([0, N[1], 0], [0.6, N[2], 0.5], [1, N[3], 0.8]), sizeOverLifetime: [[0, 0.3], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'cloud' },
  },
  {
    // Spores drawn in: born out around the hand and pulled to it (negative speed), brightening as they arrive.
    id: 'gather_motes', phase: 'anticipation', anchor: 'source', loop: false, rate: 60, bursts: [], maxParticles: 24,
    lifetime: [0.18, 0.24], speed: [-1.6, -1.2], size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.3 }, space: 'local',
    colorOverLifetime: g([0, N[3], 0], [0.4, N[3], 0.9], [1, N[4], 1]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 1.6, order: 1 },
  },
  // Release: the head shoots across, the tether growing behind it.
  {
    id: 'head', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 1, lifetime: REACH, speed: 0, size: 0.07,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [SPEED, 0, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [1, N[4], 1]),
    render: { mode: 'stretched', stretch: 0.025, texture: 'spark', blend: 'additive', intensity: 2.6, order: 2 },
  },
  {
    // The growing tether: short sleeve and body pieces left behind the head, held until the full tether takes over.
    id: 'grow_sleeve', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 40, lifetime: REACH, speed: 0,
    size: 0.12, rate: 150, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [SPEED, 0, 0],
    colorOverLifetime: g([0, '#1e4a1a', 0.85], [1, '#1e4a1a', 0.85]),
    render: { mode: 'stretched', stretch: 0.02, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'grow_body', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 40, lifetime: REACH, speed: 0,
    size: 0.06, rate: 150, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [SPEED, 0, 0],
    colorOverLifetime: g([0, N[3], 1], [0.4, '#4fae32', 0.9], [1, '#4fae32', 0.9]),
    render: { mode: 'stretched', stretch: 0.02, texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  },
  // The held tether, outside in: dark sleeve (alpha), green body, pale core; all broken by noise.
  held('sleeve', 0.068, 'alpha', 1, SLEEVE, 'vine'),
  held('body', 0.034, 'additive', 1.3, BODY, 'vine_hot'),
  held('core', 0.011, 'additive', 2.2, CORE, undefined, 1),
  fade('sleeve_off', 0.068, 'alpha', 1, g([0, '#1e4a1a', 0.85], [0.5, '#1e4a1a', 0.4], [1, '#1e4a1a', 0]), 0.45, 'vine'),
  fade('body_off', 0.034, 'additive', 1.3, g([0, '#4fae32', 0.9], [0.4, '#4fae32', 0.4], [1, N[1], 0]), 0.4, 'vine_hot'),
  fade('core_off', 0.011, 'additive', 2, g([0, N[4], 1], [0.3, N[3], 0.5], [1, N[2], 0]), 0.32, undefined, 1),
  {
    // Spores streaming down the tether with a wobble.
    id: 'spores', phase: 'hold', anchor: 'source', aim: true, loop: true, maxParticles: 40, lifetime: REACH * 2, speed: 0,
    size: [0.018, 0.03], rate: 70, bursts: [], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [SPEED / 2, 0, 0],
    noise: { strength: 0.12, frequency: 3, scrollSpeed: 2, octaves: 1 },
    colorOverLifetime: g([0, N[4], 0], [0.1, N[4], 0.9], [0.8, N[3], 0.8], [1, N[3], 0]),
    render: { mode: 'stretched', stretch: 0.012, texture: 'spark', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Leaves riding along the tether and peeling off: they drift along, tumble and fall.
    id: 'leaves', phase: 'hold', anchor: 'source', aim: true, loop: true, maxParticles: 20, lifetime: [0.7, 1.0], speed: [0.2, 0.5],
    size: [0.1, 0.14], rotation: [0, 360], rate: 8, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'cone', angle: 4, radius: 0.02 }, space: 'world', velocity: [1.6, 0.2, 0], gravity: 1.6,
    noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    colorOverLifetime: g([0, N[2], 0], [0.1, '#58b03a', 1], [0.6, '#3e8a2a', 1], [1, '#2e6a22', 0]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1.1 },
  },
  {
    // Release: torn leaves shed off the head's path.
    id: 'shed', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 16, lifetime: [0.6, 0.9], speed: [0.3, 0.8],
    size: [0.1, 0.14], rotation: [0, 360], rate: 0, bursts: [{ time: 0.02, count: 4 }, { time: 0.08, count: 4 }, { time: 0.15, count: 4 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [3, 0.6, 0], gravity: 2,
    noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    colorOverLifetime: g([0, N[3], 1], [0.3, '#58b03a', 1], [1, '#2e6a22', 0]),
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1.1 },
  },
  // Source: the hand holds a soft green glow with a small hot point (flickering, renewed every step).
  {
    id: 'hand', phase: 'hold', anchor: 'source', loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.3, 0.36], rotation: [0, 360], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([0, N[2], 0.55], [1, N[2], 0.55]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'cloud' },
  },
  {
    id: 'hand_hot', phase: 'hold', anchor: 'source', loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.09, 0.12], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([0, N[4], 0.9], [1, N[4], 0.9]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  // Target, impact: a pale flash stretched along the beam's line on the target, the brightest frame.
  {
    id: 'hit_flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.12, speed: 0, size: 0.32, shape: { type: 'point' }, space: 'world', velocity: [0, 0.01, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.4, N[4], 0.8], [1, N[3], 0]), sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'torn', order: 2 },
  },
  {
    id: 'hit_burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 14 }], maxParticles: 16,
    lifetime: [0.6, 0.9], speed: [0.6, 1.6], size: [0.1, 0.14], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-1.6, 0.6, 0], gravity: 5, noise: { strength: 0.4, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0.5 },
    colorOverLifetime: g([0, N[3], 1], [0.3, '#58b03a', 1], [0.85, '#2e6a22', 1], [1, '#2e6a22', 0]),
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1.1, order: 1 },
  },
  // Target, hold: the hit repeats: leaf shreds thrown back, a spore puff and a flicker at the contact point.
  {
    id: 'shreds', phase: 'hold', anchor: 'target', loop: true, rate: 0, bursts: [0, 1, 2, 3, 4].map((k) => ({ time: k / HIT_RATE, count: 5 })), maxParticles: 24,
    lifetime: [0.6, 0.9], speed: [0.8, 1.8], size: [0.08, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-1.2, 1, 0], gravity: 4, noise: { strength: 0.4, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0.5 },
    colorOverLifetime: g([0, '#7ac850', 1], [0.4, '#4a9a30', 1], [0.85, '#2e6a22', 1], [1, '#2e6a22', 0]),
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1.1, order: 1 },
  },
  {
    id: 'spray', phase: 'hold', anchor: 'target', loop: true, rate: 50, bursts: [], maxParticles: 30,
    lifetime: [0.25, 0.45], speed: [0.8, 2], size: [0.016, 0.026], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
    velocity: [-1.6, 0.9, 0], gravity: 3,
    colorOverLifetime: g([0, N[4], 1], [0.3, N[3], 0.9], [1, N[2], 0]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 1.6, order: 2 },
  },
  {
    id: 'contact', phase: 'hold', anchor: 'target', loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.2, 0.28], rotation: [0, 360], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: g([0, '#3e8e2a', 0.8], [1, '#3e8e2a', 0.8]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'cloud' },
  },
  {
    id: 'contact_hot', phase: 'hold', anchor: 'target', loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.08, 0.12], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: g([0, N[4], 0.95], [1, N[4], 0.95]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
  {
    // Dissipation: the last leaves let go of the tether and fall.
    id: 'last_leaves', phase: 'dissipation', anchor: 'source', aim: true, loop: false, maxParticles: 10, lifetime: [0.8, 1.1],
    speed: [0.1, 0.3], size: [0.1, 0.14], rotation: [0, 360], rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'cone', angle: 4, radius: 0.02 }, space: 'world', velocity: [1.2, 0.1, 0], gravity: 1.6,
    noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    colorOverLifetime: g([0, '#58b03a', 1], [0.6, '#3e8a2a', 1], [1, '#2e6a22', 0]),
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1.1 },
  },
];

export default defineEffect({
  id: 'beam/tether',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_REL },
    { name: 'release', start: T_REL, end: T_HIT },
    { name: 'impact', start: T_HIT, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_OFF },
    { name: 'dissipation', start: T_OFF, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'soft', distance: 0.3 },
    ] },
    // The tether's sleeve: wobbling and broken up by fast-scrolling noise, a twisted fibrous band.
    vine: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 3, scroll: [0, 2] },
      { node: 'noise', scale: 1.6, scroll: [0.4, 2.5], octaves: 3, seed: 3 },
      { node: 'ramp', input: 'mask', gradient: g([0, '#143a12', 0.35], [0.5, '#1e4a1a', 0.85], [1, '#2a5e22', 1]) },
    ] },
    // The body: the same fibres, brighter green.
    vine_hot: { nodes: [
      { node: 'distortion', strength: 0.05, scale: 3, scroll: [0, 3] },
      { node: 'noise', scale: 1.8, scroll: [0.6, 3.2], octaves: 2, seed: 8 },
      { node: 'ramp', input: 'mask', gradient: g([0, '#2a6a22', 0.4], [0.6, '#4fae32', 0.9], [1, '#8ad65a', 1]) },
    ] },
    // A flash torn by noise, so it never reads as a disc.
    torn: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.2, scroll: [0, 0.4] },
      { node: 'noise', scale: 1.1, scroll: [0, 0.3], octaves: 3, seed: 7 },
    ] },
  },
  emitters,
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#d8f0b8', intensity: [[0, 2], [1, 1.2]], range: 1.4 },
    { id: 'hold', anchor: 'target', phase: 'hold', color: '#a8d088', intensity: [[0, 1], [0.3, 0.8], [0.6, 1.1], [1, 0.9]], range: 1.2 },
    { id: 'off', anchor: 'target', phase: 'dissipation', color: '#a8d088', intensity: [[0, 0.8], [1, 0]], range: 1.2 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.008, frequency: 30, seconds: 0.06 }] },
});
