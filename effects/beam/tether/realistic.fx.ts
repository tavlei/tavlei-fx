// beam/tether, realistic (nature, damage): a living vine of green force drawn from the caster's hand to the target.
// Anticipation: spores gather at the hand in a growing green glow. Release: a pale sap-bright head shoots across, the
// strand growing behind it, a few torn leaves shed off its path. Impact: a short pale flash on the target, a few leaf
// shreds and a puff of spores. Hold: the tether is a stream, not a tube: dense stretched pieces of random width flow
// from hand to target along a shallow sag (thrown slightly down and pulled back up), wobbled by noise: a desaturated
// sap-green body with thin lit fibres that run white-hot only at the two anchors. Spores stream down it; a few leaves
// (code-drawn torn-leaf sprite, tools/textures/procedural/tether_leaf.py) drift along it and fall; the target repeats
// the hit three times a second (two shreds, spray, a flicker of pale green) while a soft spore haze builds up there.
// Dissipation: the stream stops at the hand and its tail is drawn into the target over half a second; the last leaves
// fall and are gone before the end, and the spore haze drifts up and thins. No rings, no discs. Numbers are art, tuned
// by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** taxonomy/element.yaml nature ramp, dark to light. */
const N = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'] as const;
const LEAF = { file: 'textures/procedural/tether_leaf.png' } as const;

/** The strand flows from the hand to the target at SPEED; a piece takes REACH seconds to cross the 2 m span. */
const SPEED = 4;
const REACH = 2 / SPEED;
const T_REL = 0.3;
const T_HIT = T_REL + REACH;
const T_HOLD = T_HIT + 0.04;
const T_OFF = 1.95;
const T_LINGER = T_OFF + 0.45;
const END = 3.2;
/** Sag (m) at the strand's middle. Each piece is thrown slightly down and pulled back up (negative gravity), so the
 * stream hangs in a shallow curve between the anchors and still lands on the target. */
const SAG = 0.09;
const LIFT = (8 * SAG) / (REACH * REACH);
const DIP = -(LIFT * REACH) / 2;

/** Spore haze: desaturated moss green, darker and greyer than the tether. */
const HAZE = '#4f6e40';
/** The strand: desaturated sap green; only its ends, at the anchors, run white-hot. */
const SAP = '#4c6e34';
const SAP_LIT = '#9cb87c';
const HOT = '#f4ffe2';

const flow = { anchor: 'source' as const, aim: true, shape: { type: 'sphere' as const, radius: 0.012 }, space: 'local' as const };
/** One strand layer: a dense stream of stretched pieces along the sag, each a random width, wobbled by noise. */
const strand = (id: string, phase: 'release' | 'impact' | 'hold', o: { rate: number; size: [number, number]; stretch: number; color: Gradient; blend: 'alpha' | 'additive'; intensity: number; noise: number; order?: number }): Emitter => ({
  id, phase, ...flow, loop: phase === 'hold', maxParticles: Math.ceil(o.rate * REACH * 1.3) + 4, lifetime: REACH, speed: 0,
  size: o.size, rate: o.rate, bursts: [], velocity: [SPEED, DIP, 0], gravity: -LIFT,
  noise: { strength: o.noise, frequency: 2.2, scrollSpeed: 1.6, octaves: 2 },
  colorOverLifetime: o.color, sizeOverLifetime: [[0, 1.15], [0.3, 0.8], [0.55, 1], [0.8, 0.75], [1, 1.1]],
  render: { mode: 'stretched', stretch: o.stretch, texture: 'soft_circle', blend: o.blend, intensity: o.intensity, ...(o.order ? { order: o.order } : {}) },
});
const BODY = { rate: 360, size: [0.05, 0.095] as [number, number], stretch: 0.035, color: g([0, SAP, 0.62], [1, SAP, 0.62]), blend: 'alpha' as const, intensity: 1, noise: 0.05 };
/** Lit fibres over the body: pale and desaturated mid-span, white-hot at both anchors (lifetime runs hand to target). */
const FIBRE = { rate: 260, size: [0.012, 0.026] as [number, number], stretch: 0.03, color: g([0, HOT, 0.95], [0.14, SAP_LIT, 0.4], [0.86, SAP_LIT, 0.4], [1, HOT, 0.95]), blend: 'additive' as const, intensity: 1.3, noise: 0.07, order: 1 };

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
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [SPEED, DIP, 0], gravity: -LIFT,
    colorOverLifetime: g([0, '#ffffff', 1], [1, N[4], 1]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 2.6, order: 2 },
  },
  // The strand grows behind the head: the same stream, started at release.
  strand('grow_body', 'release', BODY),
  strand('grow_fibre', 'release', FIBRE),
  strand('hit_body', 'impact', BODY),
  strand('hit_fibre', 'impact', FIBRE),
  // The held strand. When the hold ends the stream stops at the hand and its tail runs into the target over REACH:
  // the tether lets go of the caster and is drawn in, no snap.
  strand('body', 'hold', BODY),
  strand('fibre', 'hold', FIBRE),
  {
    // Spores streaming down the tether with a wobble.
    id: 'spores', phase: 'hold', anchor: 'source', aim: true, loop: true, maxParticles: 40, lifetime: REACH * 2, speed: 0,
    size: [0.018, 0.03], rate: 40, bursts: [], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [SPEED / 2, DIP / 2, 0],
    gravity: -LIFT / 4,
    noise: { strength: 0.12, frequency: 3, scrollSpeed: 2, octaves: 1 },
    colorOverLifetime: g([0, N[4], 0], [0.1, N[4], 0.9], [0.8, N[3], 0.8], [1, N[3], 0]),
    render: { mode: 'stretched', stretch: 0.012, texture: 'spark', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Leaves riding along the tether and peeling off: they drift along, tumble and fall.
    id: 'leaves', phase: 'hold', anchor: 'source', aim: true, loop: true, maxParticles: 8, lifetime: [0.6, 0.8], speed: [0.1, 0.3],
    size: [0.09, 0.13], rotation: [0, 360], rate: 3.5, bursts: [],
    shape: { type: 'cone', angle: 4, radius: 0.02 }, space: 'world', velocity: [1.8, 0, 0], gravity: 2.4,
    noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    colorOverLifetime: g([0, N[2], 0], [0.1, '#58b03a', 1], [0.6, '#3e8a2a', 1], [1, '#2e6a22', 0]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1.1 },
  },
  {
    // Release: torn leaves shed off the head's path.
    id: 'shed', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 8, lifetime: [0.6, 0.9], speed: [0.3, 0.8],
    size: [0.1, 0.14], rotation: [0, 360], rate: 0, bursts: [{ time: 0.05, count: 2 }, { time: 0.2, count: 2 }, { time: 0.35, count: 2 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [1.8, 0.3, 0], gravity: 2.4,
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
    id: 'hit_burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 6 }], maxParticles: 8,
    lifetime: [0.6, 0.9], speed: [0.6, 1.6], size: [0.1, 0.14], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-1.6, 0.6, 0], gravity: 5, noise: { strength: 0.4, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0.5 },
    colorOverLifetime: g([0, N[3], 1], [0.3, '#58b03a', 1], [0.85, '#2e6a22', 1], [1, '#2e6a22', 0]),
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1.1, order: 1 },
  },
  // Target, hold: the hit repeats: leaf shreds thrown back, a spore puff and a flicker at the contact point.
  {
    id: 'shreds', phase: 'hold', anchor: 'target', loop: true, rate: 0, bursts: [0, 1, 2, 3, 4].map((k) => ({ time: k / HIT_RATE, count: 2 })), maxParticles: 12,
    lifetime: [0.5, 0.7], speed: [0.8, 1.8], size: [0.08, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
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
    id: 'last_leaves', phase: 'dissipation', anchor: 'source', aim: true, loop: false, maxParticles: 4, lifetime: [0.6, 0.75],
    speed: [0.1, 0.3], size: [0.09, 0.13], rotation: [0, 360], rate: 0, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'cone', angle: 4, radius: 0.02 }, space: 'world', velocity: [1.4, 0, 0], gravity: 2.4,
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
