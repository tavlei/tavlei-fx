// explosion/mine, realistic (damage; fire and earth): a buried charge goes off under the target. Anticipation: the
// ground heaves (a low dark bulge of dirt, no debris yet). Peak: a hard white-hot flash smeared flat along the ground
// and a short hot jet of fire punching up out of it (warped, noise-eroded bits: white-yellow where dense, orange, soot
// rims), with a hard dark dirt jet and streaks of loam shooting straight up through it. Then the column: a tall narrow
// plume of dirt built from many small warped, noise-eroded bits (no atlas: round 1 found round puffs), streaming up,
// stalling and falling back, stones (procedural textures/procedural/rock_chips.png) and grit (rock_grit.png) thrown high
// that arc out, fall back, bounce once and settle. Residue: a low dust skirt smeared out along the ground, thin dust
// hanging along the column's height that drifts and settles last, and torn cracks (textures/procedural/
// ground_crack_b.png) in the ground. Fire keeps a hotter jet, embers and a smouldering crack; earth is all earth with
// almost no fire. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'earth', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const GRIT = { file: 'textures/procedural/rock_grit.png' } as const;
const CRACK = { file: 'textures/procedural/ground_crack_b.png' } as const;
const GFLASH = { file: 'textures/procedural/ground_flash_a.png' } as const;
/** Dirt bits, noise -> loam: near-black in the folds, grey-brown lit clods. Darker than any fire value. */
const DIRT_RAMP: Gradient = g([[0, '#120c08', 1], [0.3, '#24190f', 1], [0.5, '#3a2c1e', 1], [0.7, '#56442f', 1], [0.9, '#6e5a42', 1], [1, '#7e6a50', 1]]);
/** Dust bits, noise -> fine grey-brown dust, a step lighter than the dirt, never near the flash. */
const DUST_RAMP: Gradient = g([[0, '#1c1712', 1], [0.35, '#3a3128', 1], [0.6, '#584c40', 1], [0.85, '#7a6c5c', 1], [1, '#8a7c6a', 1]]);
/** Fire bits, alpha -> blackbody: thin rim soot, dark red, orange body, yellow, white-hot in the dense middle. */
const FIRE_RAMP: Gradient = g([[0, '#100a08', 1], [0.08, '#2a140e', 1], [0.16, '#6e2410', 1], [0.26, '#c64c16', 1], [0.38, '#ff8a26', 1], [0.52, '#ffc256', 1], [0.68, '#ffeaa8', 1], [0.85, '#ffffff', 1]]);

const AT = 0.36; // the blast, after the heave

const look = (p: Palette, el: 'fire' | 'earth'): Record<string, Gradient> => {
  const fire = el === 'fire';
  // Atlas layers stay white; the dirt material's ramp carries the value.
  const d = '#ffffff';
  return {
    crack: fire
      ? g([[0, '#2a1a12', 0], [0.03, '#20140e', 0.9], [0.8, '#20140e', 0.8], [1, '#20140e', 0]])
      : g([[0, p[0], 0], [0.03, p[0], 0.9], [0.8, p[0], 0.8], [1, p[0], 0]]),
    // Fire: the crack keeps a dull smoulder for a moment.
    smoulder: only(fire, g([[0, p[3], 0], [0.05, p[2], 0.8], [0.4, p[1], 0.45], [1, p[0], 0]])),
    heave: g([[0, d, 0], [0.4, d, 0.25], [1, d, 0.4]]),
    flash: fire
      ? g([[0, '#ffffff', 1], [0.35, p[4], 0.9], [1, p[3], 0]])
      : g([[0, '#fffaf0', 0.9], [0.35, p[4], 0.7], [1, p[3], 0]]),
    // Fire jet: the material ramps on alpha, so alpha is the temperature (white-hot, cooling to soot); earth: none.
    burst: fire
      ? g([[0, '#ffffff', 1], [0.3, p[4], 0.9], [0.7, p[3], 0.45], [1, p[2], 0]])
      : g([[0, '#fffaf0', 0.8], [0.3, p[4], 0.6], [1, p[3], 0]]),
    kick: only(fire, g([[0, '#ffffff', 1], [0.25, '#ffffff', 0.92], [0.6, '#ffffff', 0.55], [0.85, '#ffffff', 0.28], [1, '#ffffff', 0]])),
    column: g([[0, d, 0], [0.04, d, 1], [0.5, d, 0.95], [0.8, d, 0.6], [1, d, 0]]),
    // Dirt bits (dirt material: the ramp carries the value; alpha is the density).
    core: g([[0, d, 0], [0.04, d, 1], [0.6, d, 0.9], [1, d, 0]]),
    jet: g([[0, d, 0], [0.03, d, 1], [0.7, d, 0.95], [1, d, 0]]),
    // Streaks of wet loam: near-black, so the jet reads hard against the flash and the light ground.
    spikes: fire
      ? g([[0, '#1a120c', 0], [0.04, '#160f0a', 1], [0.75, '#1e1610', 0.95], [1, '#1e1610', 0]])
      : g([[0, '#22170c', 0], [0.04, '#1e140a', 1], [0.75, '#26190e', 0.95], [1, '#26190e', 0]]),
    rocks: fire
      ? g([[0, '#8a7462', 0], [0.05, '#7a6656', 1], [0.85, '#5e5048', 1], [1, '#5e5048', 0]])
      : g([[0, p[3], 0], [0.05, '#a08460', 1], [0.85, '#7a6244', 1], [1, '#7a6244', 0]]),
    grit: fire
      ? g([[0, '#6a5a4e', 0], [0.1, '#6a5a4e', 0.9], [0.6, '#5a4c42', 0.6], [1, '#5a4c42', 0]])
      : g([[0, '#8a7050', 0], [0.1, '#8a7050', 0.9], [0.6, '#76603f', 0.6], [1, '#76603f', 0]]),
    skirt: g([[0, d, 0], [0.08, d, 0.85], [0.5, d, 0.6], [1, d, 0]]),
    hang: g([[0, d, 0], [0.15, d, 0.75], [0.6, d, 0.55], [1, d, 0]]),
    embers: only(fire, g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])),
  };
};

const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), earth: look(RAMPS.earth, 'earth') };
const once = { loop: false, rate: 0, speed: 0 } as const;

/** Stones thrown out of the column: up and a little to one side, arcing down, bouncing once and settling. */
const stones = (id: string, count: number, v: Vec3, spread: [number, number], time: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 2, bursts: [{ time, count }],
  lifetime: [1.5, 2.0], speed: spread, size: [0.06, 0.13], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
  space: 'world', velocity: v, gravity: 9.8, collision: { plane: 'ground', bounce: 0.25, dampen: 0.65, lifetimeLoss: 0.2 },
  colorOverLifetime: [], textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
  render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
});

/** A small warped, noise-eroded quad (the value comes from its material's ramp); many overlap into one mass. */
const bit = (id: string, o: Partial<Emitter> & Pick<Emitter, 'lifetime' | 'size' | 'speed'>, material: string, order: number, maxParticles: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles, bursts: [], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material, order },
  ...o,
});

// Draw order: crack under all (-2); skirt, hang and column dirt (-1); jet, flash, spikes, stones on top.
const emitters: Emitter[] = [
  {
    id: 'crack', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0.01, count: 1 }],
    lifetime: 3.2, size: 2.0, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.04, 1], [1, 1]],
    render: { mode: 'horizontal', texture: CRACK, blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    id: 'smoulder', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0.01, count: 1 }],
    lifetime: 1.6, size: 1.2, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1]],
    render: { mode: 'horizontal', texture: CRACK, blend: 'additive', intensity: 1.2, order: -2 },
  },
  // Dust skirt: low dust smeared out along the ground both ways (stretched along its roll), settling slowly.
  ...[1, -1].map((side) => bit(side > 0 ? 'skirt' : 'skirt_b', {
    lifetime: [1.8, 2.6], speed: [0.1, 0.5], size: [0.25, 0.4], bursts: [{ time: 0.04, count: 10 }, { time: 0.1, count: 8 }],
    shape: { type: 'sphere', radius: 0.25 }, velocity: [side * 0.9, 0.18, 0], sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 2.2]],
    collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'stretched', stretch: 0.35, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  }, 'dust', -1, 20)),
  // Hanging dust: fine dust lifted with the column that stalls at different heights, smeared downwind into a sloping
  // veil (stretched along its drift), settling last.
  bit('hang', {
    lifetime: [2.4, 3.0], speed: [0.1, 0.7], size: [0.36, 0.55], bursts: [{ time: 0.08, count: 7 }, { time: 0.16, count: 7 }, { time: 0.24, count: 6 }],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0.4, 2.2, 0], gravity: 2.2,
    render: { mode: 'stretched', stretch: 0.18, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
    collision: { plane: 'ground', bounce: 0, dampen: 0.8, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 2.0]], noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
  }, 'dust', -1, 22),
  // The column: a narrow plume of dirt streaming straight up, stalling and falling back; a stream of small bits, so
  // it stays joined from the ground to its crown and has a torn, clumpy edge, not a stack of balls.
  bit('column', {
    loop: true, rate: 110, maxParticles: 60, bursts: [{ time: 0, count: 8 }],
    collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 1 },
    lifetime: [1.2, 1.6], speed: [0.1, 0.5], size: [0.26, 0.4], shape: { type: 'sphere', radius: 0.09 },
    velocity: [0.04, 5.0, 0], gravity: 6, sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.35]],
  }, 'dirt', -1, 60),
  // Dark core: denser loam in the column's lower half, so the jet has a hard dark spine on a light ground.
  bit('core', {
    loop: true, rate: 60, bursts: [{ time: 0, count: 5 }], collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 1 },
    lifetime: [0.8, 1.1], speed: [0.05, 0.3], size: [0.2, 0.3], shape: { type: 'sphere', radius: 0.06 },
    velocity: [0, 4.6, 0], gravity: 7.5, sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dirt', order: -1 },
  }, 'dirt', -1, 30),
  // Dirt jet: the first hard punch of loam, fast and narrow, stretched along its flight (frames 2-3).
  bit('jet', {
    lifetime: [0.5, 0.8], speed: [0.2, 0.9], size: [0.2, 0.3], bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.07 }, velocity: [0, 6.5, 0], gravity: 9.8,
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.3]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dirt', order: 1 },
  }, 'dirt', 1, 12),
  {
    // Spikes: streaks of dark loam shooting out of the jet in a narrow fan, stretched along their flight, falling back.
    id: 'spikes', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30, bursts: [{ time: 0.01, count: 26 }],
    lifetime: [0.9, 1.3], speed: [0.3, 2.2], size: [0.06, 0.11], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [0, 6.2, 0], gravity: 9.8, colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: 1 },
  },
  // Fire jet: a short hot spurt punching up out of the ground flash, cooling to soot in a few frames.
  bit('kick', {
    lifetime: [0.3, 0.5], speed: [0.4, 1.2], size: [0.7, 1.0], bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 2.6, 0], sizeOverLifetime: [[0, 0.7], [0.25, 1], [1, 1.25]],
  }, 'fire', 1, 11),
  // Hot core: a ragged burst of hot light just above the ground, torn by coarse noise (never a disc), with the fire
  // jet punching up through it; the brightest thing for two frames.
  {
    id: 'burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5, rotation: [0, 360],
    lifetime: [0.12, 0.2], speed: [0.3, 0.9], size: [0.7, 0.95], bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.35, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.85, material: 'burst', order: 1 },
  },
  // Flash: hard and brief, smeared flat along the ground both ways, two frames; the brightest thing.
  ...[1, -1].map((side): Emitter => ({
    id: side > 0 ? 'flash' : 'flash_b', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2,
    bursts: [{ time: 0, count: 2 }], lifetime: [0.1, 0.14], speed: [0.2, 0.6], size: [0.45, 0.6], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [side * 1.3, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'additive', intensity: 1.0, material: 'burst', order: 1 },
  })),
  {
    // The flash spread over the ground: ragged lobes lit along the surface for two frames.
    id: 'flash_ground', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.16, size: 1.7, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: GFLASH, blend: 'additive', intensity: 0.9, order: -1 },
  },
  // Heave (anticipation): the ground bulges, a low dark bulge of dirt lifting; no stones before the blast.
  bit('heave', {
    phase: 'anticipation', lifetime: [0.36, 0.42], speed: [0.05, 0.15], size: [0.6, 0.8], bursts: [{ time: 0.08, count: 3 }],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.2, 0], sizeOverLifetime: [[0, 0.4], [1, 1]],
  }, 'dust', -1, 4),
  stones('rocks', 12, [0.7, 5.6, 0.1], [0.4, 1.8], 0.01),
  stones('rocks_b', 9, [-0.9, 4.6, -0.2], [0.4, 1.6], 0.03),
  {
    // Grit: clouds of fine stone grit thrown up with the column, falling out of it.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6, bursts: [{ time: 0.02, count: 5 }],
    lifetime: [1.1, 1.4], speed: [0.2, 1.0], size: [0.5, 0.8], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0, 4.4, 0], gravity: 7, colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: GRIT, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14, bursts: [{ time: 0.03, count: 12 }],
    lifetime: [0.8, 1.3], speed: [0.4, 1.4], size: [0.022, 0.034], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: [0, 2.6, 0], gravity: 3, noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
];

const withSame = (l: Record<string, Gradient>) => ({ ...l, rocks_b: l.rocks!, skirt_b: l.skirt!, flash_b: l.flash!, flash_ground: l.flash! });
const GRADS = { fire: withSame(ELEMENTS.fire), earth: withSame(ELEMENTS.earth) };

export default defineEffect({
  id: 'explosion/mine',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 3.6,
  seed: 4,
  phases: [
    { name: 'anticipation', start: 0, end: AT },
    { name: 'impact', start: AT, end: 0.7 },
    { name: 'hold', start: 0.7, end: 1.4 },
    { name: 'linger', start: 1.4, end: 2.5 },
    { name: 'dissipation', start: 2.5, end: 3.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(GRADS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2018' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Fire bits: warped soft quads; the ramp reads their alpha (dense middle hot, thin rim soot), noise erodes the rim.
    fire: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.6, scroll: [0.05, 0.35] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.25], octaves: 2, seed: 11 },
      { node: 'ramp', input: 'alpha', gradient: FIRE_RAMP },
      { node: 'dissolve', from: 0.03, to: 0.28, edge: 0.22, edgeColor: '#5a1e0c' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Burst: additive hot light torn by coarse noise, so the peak is a ragged hot core, never a flat disc.
    burst: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 0.6, scroll: [0, 0.2] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.3], octaves: 3, seed: 41 },
      { node: 'dissolve', from: 0.25, to: 0.55, edge: 0.25, edgeColor: '#ffb23a' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Dirt and dust bits: warped soft quads; the ramp reads the noise (lit clods and dark folds), the same noise eats
    // the edges as they age.
    dirt: { nodes: [
      { node: 'distortion', strength: 0.15, scale: 1.1, scroll: [0.02, 0.2] },
      { node: 'noise', scale: 0.5, scroll: [0, 0.1], octaves: 3, seed: 9 },
      { node: 'ramp', input: 'mask', gradient: DIRT_RAMP },
      { node: 'dissolve', from: 0.02, to: 0.35, edge: 0.25, edgeColor: '#24190f' },
      { node: 'soft', distance: 0.3 },
    ] },
    dust: { nodes: [
      { node: 'distortion', strength: 0.12, scale: 1.0, scroll: [0.04, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0.02, 0.05], octaves: 3, seed: 3 },
      { node: 'ramp', input: 'mask', gradient: DUST_RAMP },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#3a3128' },
      { node: 'soft', distance: 0.5 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADS.fire[e.id]! })),
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffc890', intensity: [[0, 4], [0.25, 1], [1, 0]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 18, seconds: 0.25 }] },
});
