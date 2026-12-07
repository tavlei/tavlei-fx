// explosion/airburst, realistic (damage; fire and physical): a shell bursts in mid-air about 1.7 m above the target.
// Anticipation: a faint hot tracer darts up and stops. Peak: a few small white-hot shards (one or two frames) inside a
// ragged turbulent fireball: a dozen overlapping warped, noise-eroded bits whose dense middles burn white-yellow, bodies
// orange and eroded rims soot, plus hot knots on top and tongues flung out to one side. The smoke is one lopsided
// boiling mass built the same way (no atlas: round 1 found flat-cut cells and round puffs), born from the middle out,
// sheared downwind and drooping; it hangs for seconds. Hot fragments and angular casing chips are flung out in uneven
// jets and rain down under gravity, a few dragging thin smoke trails, and skip on the ground; slow embers drift in the
// smoke. No ground decal, no ring. Physical swaps the fireball for a flak burst: white shards, a dark grey-tan flak
// cloud, cold metal sparks and dark steel chips. Numbers are art, tuned by eye on the renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'physical', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Fire bits, alpha -> blackbody: thin rim soot, dark red, orange body, yellow, white-hot in the dense middle. */
const FIRE_RAMP: Gradient = g([[0, '#100a08', 1], [0.08, '#2a140e', 1], [0.16, '#6e2410', 1], [0.26, '#c64c16', 1], [0.38, '#ff8a26', 1], [0.52, '#ffc256', 1], [0.68, '#ffeaa8', 1], [0.85, '#ffffff', 1]]);
/** Smoke bits, noise -> grey-brown smoke: dark soot in the folds, lighter lit curls. */
const SMOKE_RAMP: Gradient = g([[0, '#2e2926', 1], [0.35, '#3c3631', 1], [0.6, '#544c46', 1], [0.85, '#6e655d', 1], [1, '#7e746b', 1]]);

/** Burst height and the shell's flight: it darts up and fires the burst where it dies. */
const H = 1.7;
const FLIGHT = 0.36;
const SHELL_V = carry([0, H, 0], FLIGHT);

const look = (p: Palette, el: 'fire' | 'physical'): Record<string, Gradient> => {
  const fire = el === 'fire';
  return {
    tracer: g([[0, p[3], 0], [0.15, p[4], 0.9], [1, p[4], 1]]),
    // Fire bits: the material ramps on alpha, so alpha is the temperature: dense and hot at birth, cooling to soot.
    fireball: only(fire, g([[0, '#ffffff', 0], [0.05, '#ffffff', 1], [0.3, '#ffffff', 0.9], [0.6, '#ffffff', 0.62], [0.85, '#ffffff', 0.35], [1, '#ffffff', 0]])),
    burst: only(fire, g([[0, '#fff2c8', 1], [0.3, p[3], 0.85], [0.7, p[2], 0.4], [1, p[1], 0]])),
    lobes: only(fire, g([[0, '#ffffff', 0], [0.06, '#ffffff', 0.95], [0.45, '#ffffff', 0.7], [0.8, '#ffffff', 0.35], [1, '#ffffff', 0]])),
    core: g([[0, '#ffffff', 1], [0.4, '#ffffff', 1], [0.75, '#ffffff', 0.85], [1, '#ffffff', 0]]),
    flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    // Physical: the flak cloud (smoke material), denser than the fire smoke.
    flak: only(!fire, g([[0, '#ffffff', 0], [0.05, '#ffffff', 1], [0.4, '#ffffff', 0.95], [0.75, '#ffffff', 0.6], [1, '#ffffff', 0]])),
    // Smoke bits: the material ramps on noise; alpha only sets the density. Fades smoothly.
    smoke: g([[0, '#ffffff', 0], [0.08, '#ffffff', 1], [0.45, '#ffffff', 0.92], [0.8, '#ffffff', 0.5], [1, '#ffffff', 0]]),
    sparks: fire
      ? g([[0, '#ffffff', 1], [0.12, p[4], 1], [0.45, p[3], 1], [0.85, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.15, '#fff0c8', 1], [0.45, '#f2b060', 1], [0.85, '#9a4a1c', 0.8], [1, '#6a3010', 0]]),
    // Fragments: hot when flung (fire), cooling to dark casing; steel grey for flak.
    fragments: fire
      ? g([[0, p[4], 0], [0.08, p[3], 1], [0.2, p[2], 1], [0.45, '#7a4028', 1], [0.85, '#3e302a', 1], [1, '#3e302a', 0]])
      : g([[0, '#d8d4cc', 0], [0.08, '#b8b2aa', 1], [0.2, '#7a7470', 1], [0.85, '#4a4644', 1], [1, '#4a4644', 0]]),
    smokers: fire
      ? g([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1], [1, '#5a2a18', 0]])
      : g([[0, '#e8e0d4', 1], [0.2, '#8a8078', 1], [1, '#4a4644', 0]]),
    embers: only(fire, g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])),
    haze: g([[0, '#ffffff', 0], [0.2, '#ffffff', 1], [1, '#ffffff', 0]]),
  };
};

const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), physical: look(RAMPS.physical, 'physical') };
const once = { loop: false, rate: 0, speed: 0 } as const;

/** Uneven jets of hot streaks flung from the burst and raining down, skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
});

const SPARK_IDS = ['sparks', 'sparks_b', 'sparks_c', 'sparks_d'];

// Draw order: smoke and soot behind (-1), the fireball body (0), hot cores, flash, sparks, fragments and embers on top.
// No atlas for the burst or the smoke (round 1: the burst atlas has flat-cut cells, the puff atlas reads as round
// cotton balls). Both are built from many overlapping soft_circle quads, warped by distortion and eroded by noise +
// dissolve, with the value coming from the material ramp: the fireball ramps on alpha (dense middle = white-yellow,
// thin edge = soot), the smoke ramps on the noise mask (turbulent lit and shadowed folds).
const cloudBit = (id: string, o: Partial<Emitter> & Pick<Emitter, 'bursts' | 'lifetime' | 'size' | 'speed'>, material: string, order: number, maxParticles: number): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material, order },
  ...o,
});
const emitters: Emitter[] = [
  // Smoke mass: one lopsided boiling cloud that grows out of the fireball (the bits are born over 0.35 s, from the
  // middle out, so there is never a hole or a ring), drifts and shears downwind (+x) and sags, hanging for seconds.
  cloudBit('smoke', {
    lifetime: [2.4, 3.1], speed: [0.05, 0.4], size: [0.95, 1.3], velocity: [0.32, 0.04, 0],
    bursts: [{ time: 0.04, count: 5 }, { time: 0.14, count: 4 }, { time: 0.26, count: 3 }, { time: 0.38, count: 3 }],
    shape: { type: 'sphere', radius: 0.3 }, sizeOverLifetime: [[0, 0.45], [0.2, 1], [1, 1.45]],
    noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
  }, 'smoke', -1, 28),
  // A lower, darker tongue of smoke dragged down and back by the falling debris, so the mass is not symmetric.
  cloudBit('smoke_b', {
    lifetime: [2.2, 2.8], speed: [0.05, 0.2], size: [1.0, 1.3], velocity: [-0.14, -0.14, 0.1],
    bursts: [{ time: 0.1, count: 3 }, { time: 0.24, count: 3 }],
    shape: { type: 'sphere', radius: 0.3 }, sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
  }, 'smoke_b', -1, 8),
  // Fire: the fireball body, a dozen overlapping warped bits thrown out unevenly; each is white-yellow where it is dense
  // and soot at its eroded rim, and cools (its alpha falls) through orange to soot as it ages.
  cloudBit('fireball', {
    lifetime: [0.6, 1.0], speed: [0.3, 0.9], size: [1.35, 1.75], velocity: [0.2, 0.05, 0],
    bursts: [{ time: 0, count: 8 }, { time: 0.04, count: 5 }], shape: { type: 'sphere', radius: 0.42 },
    sizeOverLifetime: [[0, 0.9], [0.1, 1], [1, 1.25]],
  }, 'fire', 0, 20),
  // Fire: the first burst, a few big hot bodies born at full size around the flash, so the fireball is large and
  // ragged from its first frame; they cool fast and hand over to the fireball body.
  {
    id: 'burst', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6, rotation: [0, 360],
    lifetime: [0.2, 0.3], speed: [0.6, 1.3], size: [1.5, 2.0], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [0.35, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, material: 'burst', order: 1 },
  },
  // Fire: a few tongues flung further out on one side, so the burst silhouette is ragged, not a ball.
  cloudBit('lobes', {
    lifetime: [0.4, 0.7], speed: [1.8, 2.8], size: [0.5, 0.8], velocity: [0.6, 0.1, 0],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.15 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]],
  }, 'fire', 0, 6),
  // Physical: the flak cloud, dense dark grey-tan bits punched out by the shell.
  cloudBit('flak', {
    lifetime: [1.3, 1.8], speed: [0.3, 1.0], size: [0.5, 0.9], velocity: [0.2, 0.05, 0],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.2 },
    sizeOverLifetime: [[0, 0.35], [0.15, 1], [1, 1.4]],
  }, 'smoke', 0, 12),
  {
    // Heat haze: one large subtle quad over the fireball.
    id: 'haze', sub: true, anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.2, size: 2.2, shape: { type: 'point' }, space: 'world', velocity: [0.1, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // Hot cores: small white-yellow knots inside the body, dying first (same alpha-ramped fire material, drawn on top).
  cloudBit('core', {
    lifetime: [0.3, 0.55], speed: [0.3, 0.9], size: [0.7, 1.0], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.2 }, sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
  }, 'fire', 1, 8),
  {
    // Flash: a few small noise-broken white-hot shards for one or two frames, not a disc.
    id: 'flash', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.06, 0.1], speed: [0.5, 1.2], size: [0.5, 0.8], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'cloud', order: 1 },
  },
  // Sparks: uneven jets, mostly thrown out and down (the shell was moving up), raining and skipping.
  jet('sparks', 22, [1.3, -0.6, 0.4], [1.3, 3.0], [0.6, 1.0], [0.026, 0.04]),
  jet('sparks_b', 16, [-2.0, 0.3, -0.3], [1.2, 3.0], [0.55, 0.95], [0.024, 0.036]),
  jet('sparks_c', 12, [0.3, -2.2, 0.8], [0.8, 2.2], [0.45, 0.8], [0.022, 0.034]),
  jet('sparks_d', 10, [-0.4, 1.8, 0.2], [1.0, 2.5], [0.6, 1.0], [0.022, 0.032]),
  {
    // Fragments: angular casing chips (one random chip each) flung out, falling under gravity, bouncing once.
    id: 'fragments', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 18, bursts: [{ time: 0, count: 16 }],
    lifetime: [1.1, 1.5], speed: [1.5, 3.2], size: [0.07, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', velocity: [0.3, 0.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: [], textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Smokers: a few bigger burning pieces that fall trailing a thin smoke line.
    id: 'smokers', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    lifetime: [1.0, 1.3], speed: [1.8, 2.8], size: [0.05, 0.07], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0.2, 1.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.6 },
    colorOverLifetime: [],
    trail: { lifetime: 0.45, width: [[0, 0.3], [0.5, 1], [1, 1.6]], colorOverTrail: g([[0, '#5e5650', 0], [0.4, '#5e5650', 0.45], [1, '#6a625c', 0.8]]), minVertexDistance: 0.03 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Embers: slow glowing flecks drifting in the smoke after the fire.
    id: 'embers', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 16, bursts: [{ time: 0, count: 14 }],
    lifetime: [1.2, 1.8], speed: [0.3, 0.9], size: [0.022, 0.034], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
    velocity: [0.3, 0.2, 0], gravity: 0.6, noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
];

const SUBS = emitters.filter((e) => e.sub).map((e) => ({ trigger: 'death' as const, emitter: e.id }));

const tracer: Emitter = {
  // Anticipation: a faint hot tracer darting up; its death fires the burst.
  id: 'tracer', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
  lifetime: FLIGHT, size: 0.06, shape: { type: 'point' }, space: 'world', velocity: SHELL_V, colorOverLifetime: [],
  subEmitters: SUBS,
  render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
};

const ALL = [tracer, ...emitters];
const withJets = (l: Record<string, Gradient>) => ({ ...l, smoke_b: l.smoke!, ...Object.fromEntries(SPARK_IDS.map((id) => [id, l.sparks!])) });
const GRADS = { fire: withJets(ELEMENTS.fire), physical: withJets(ELEMENTS.physical) };

export default defineEffect({
  id: 'explosion/airburst',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 3.6,
  seed: 2,
  phases: [
    { name: 'anticipation', start: 0, end: FLIGHT },
    { name: 'impact', start: FLIGHT, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.3 },
    { name: 'linger', start: 1.3, end: 2.5 },
    { name: 'dissipation', start: 2.5, end: 3.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(GRADS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    cloud: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.6, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.05], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#ffd9a0' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Fire bits: warped soft quads; the ramp reads their alpha (dense middle hot, thin rim soot), noise erodes the rim.
    fire: { nodes: [
      { node: 'distortion', strength: 0.09, scale: 0.6, scroll: [0.05, 0.35] },
      { node: 'noise', scale: 0.35, scroll: [0, 0.25], octaves: 2, seed: 11 },
      { node: 'ramp', input: 'alpha', gradient: FIRE_RAMP },
      { node: 'dissolve', from: 0.03, to: 0.28, edge: 0.22, edgeColor: '#5a1e0c' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Burst: additive hot light torn by coarse noise, so the first frames are a ragged hot core, never a disc.
    burst: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 0.6, scroll: [0, 0.2] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.3], octaves: 3, seed: 41 },
      { node: 'dissolve', from: 0.2, to: 0.55, edge: 0.25, edgeColor: '#ff8a26' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Smoke bits: warped soft quads; the ramp reads the noise (lit curls and dark folds), the same noise eats the edges.
    // Broad noise (about two folds per bit), a low-contrast ramp and an edge colour inside the ramp: no stamped detail.
    smoke: { nodes: [
      { node: 'distortion', strength: 0.07, scale: 0.5, scroll: [0.04, 0.1] },
      { node: 'noise', scale: 0.2, scroll: [0.02, 0.05], octaves: 2, seed: 7 },
      { node: 'ramp', input: 'mask', gradient: SMOKE_RAMP },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.35, edgeColor: '#544c46' },
      { node: 'soft', distance: 0.5 },
    ] },
    smoke_b: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 0.45, scroll: [-0.03, 0.08] },
      { node: 'noise', scale: 0.27, scroll: [-0.02, 0.04], octaves: 2, seed: 29 },
      { node: 'ramp', input: 'mask', gradient: SMOKE_RAMP },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.35, edgeColor: '#544c46' },
      { node: 'soft', distance: 0.5 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.006, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: ALL.map((e) => ({ ...e, colorOverLifetime: GRADS.fire[e.id]! })),
  lights: [{ id: 'burst', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 6], [0.4, 3], [1, 0.5]], range: 6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 22, seconds: 0.2 }] },
});
