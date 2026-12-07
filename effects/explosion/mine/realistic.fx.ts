// explosion/mine, realistic (damage; fire and earth): a buried charge goes off under the target. Anticipation: the
// ground heaves (a low puff of dirt and a few pebbles hop). Peak: a brief low flash spread along the ground for two
// frames (no disc) and only a small kick of fire at the base that dies fast. Then the column: a tall narrow jet of dirt
// (generated smoke atlas textures/flipbooks/k6lite/smoke_puff_r6_s802.png kept white, its brightness mapped to a dirt
// ramp) with a dark core and dark dirt spikes shooting out of its crown, stones (procedural textures/procedural/
// rock_chips.png) and grit (rock_grit.png) thrown high that arc out, fall back, bounce once and settle; the column
// tops out, stalls and collapses. Residue: a low dust skirt rolls out along the ground,
// a dust cloud hangs at the column's middle and outlives everything, and torn cracks (textures/procedural/
// ground_crack_b.png) stay in the ground. Fire keeps the dirt scorched darker, with a hotter base kick, embers and a
// smouldering crack; earth is all earth ramp with almost no fire. Numbers are art, tuned by eye on the renders; none
// is a target.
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
/** Atlas layers keep a white tint (the atlas carries no colour); value and hue come from the material's luma ramp. */
const white = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, color: '#ffffff' }));
/** A luma ramp scaled darker by f (0..1), so a smoke atlas reads as darker soot without tinting the atlas. */
const dim = (gr: Gradient, f: number): Gradient =>
  gr.map((k) => ({ ...k, color: '#' + [1, 3, 5].map((i) => Math.round(parseInt(k.color.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('') }));

const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const GRIT = { file: 'textures/procedural/rock_grit.png' } as const;
const CRACK = { file: 'textures/procedural/ground_crack_b.png' } as const;
const GFLASH = { file: 'textures/procedural/ground_flash_a.png' } as const;
/** Atlas brightness -> dirt: dark loam in the folds, lit dry earth on the curls. The atlas stays white (white tint);
 * the material dims this ramp a little. */
const DIRT_RAMP: Gradient = g([[0, '#1a120a', 1], [0.35, '#3a2a1a', 1], [0.6, '#5e4630', 1], [0.85, '#8a6e4c', 1], [1, '#a88c66', 1]]);
/** Atlas brightness -> fine dust: lighter and paler than the dirt, never brighter than the flash. */
const DUST_RAMP: Gradient = g([[0, '#2e261e', 1], [0.4, '#5a4a38', 1], [0.75, '#8a765c', 1], [1, '#a8957a', 1]]);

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
    heave: g([[0, d, 0], [0.3, d, 0.8], [1, d, 0.6]]),
    pebbles: g([[0, '#8a7458', 1], [0.85, '#6a5640', 1], [1, '#6a5640', 0]]),
    flash: fire
      ? g([[0, '#ffffff', 1], [0.35, p[4], 0.9], [1, p[3], 0]])
      : g([[0, '#fffaf0', 0.9], [0.35, p[4], 0.7], [1, p[3], 0]]),
    // Fire kick: a few flame licks, white-yellow to dull orange to soot; earth: a faint dusty glow only.
    kick: fire
      ? g([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 0.9], [0.7, '#7a3418', 0.6], [1, '#3a2a24', 0]])
      : g([[0, p[4], 0.5], [0.3, p[3], 0.3], [1, '#8a6a48', 0]]),
    column: g([[0, d, 0], [0.04, d, 1], [0.5, d, 0.95], [0.8, d, 0.6], [1, d, 0]]),
    core: fire
      ? g([[0, '#3a2a20', 0], [0.05, '#30241c', 0.95], [0.55, '#3a2e26', 0.75], [1, '#463a30', 0]])
      : g([[0, '#3a2a18', 0], [0.05, '#34261a', 0.95], [0.55, '#40321f', 0.75], [1, '#4c3e2c', 0]]),
    spikes: fire
      ? g([[0, '#4a3628', 0], [0.05, '#3a2a20', 1], [0.75, '#3e3028', 0.9], [1, '#3e3028', 0]])
      : g([[0, '#5a4128', 0], [0.05, '#47331f', 1], [0.75, '#4e3a24', 0.9], [1, '#4e3a24', 0]]),
    rocks: fire
      ? g([[0, '#8a7462', 0], [0.05, '#7a6656', 1], [0.85, '#5e5048', 1], [1, '#5e5048', 0]])
      : g([[0, p[3], 0], [0.05, '#a08460', 1], [0.85, '#7a6244', 1], [1, '#7a6244', 0]]),
    grit: fire
      ? g([[0, '#6a5a4e', 0], [0.1, '#6a5a4e', 0.9], [0.6, '#5a4c42', 0.6], [1, '#5a4c42', 0]])
      : g([[0, '#8a7050', 0], [0.1, '#8a7050', 0.9], [0.6, '#76603f', 0.6], [1, '#76603f', 0]]),
    skirt: fire
      ? g([[0, '#6e625a', 0], [0.08, '#6e625a', 0.6], [0.5, '#625850', 0.38], [1, '#5e5650', 0]])
      : g([[0, '#8a7458', 0], [0.08, '#8a7458', 0.65], [0.5, '#7a6850', 0.4], [1, '#74644e', 0]]),
    hang: g([[0, '#ffffff', 0], [0.12, '#ffffff', 0.7], [0.55, '#ffffff', 0.5], [1, '#ffffff', 0]]),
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

// Draw order: crack under all (-2); skirt, hang and column dirt (-1); flash, kick, spikes, stones on top.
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
  {
    // Dust skirt: a low wide band of dust rolling out along the ground both ways, settling slowly.
    id: 'skirt', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9, bursts: [{ time: 0.05, count: 8 }],
    lifetime: [2.0, 2.5], speed: [0.05, 0.3], size: [0.5, 0.7], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [0.45, 0.1, 0.1], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.3]],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'skirt_b', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8, bursts: [{ time: 0.07, count: 7 }],
    lifetime: [1.8, 2.3], speed: [0.05, 0.25], size: [0.45, 0.65], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [-0.4, 0.08, -0.1], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.3]],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Hanging dust: lifted with the column, it slows, stalls at mid-height and hangs, the last thing to go.
    id: 'hang', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6, bursts: [{ time: 0.12, count: 5 }],
    lifetime: [2.7, 3.1], speed: [0.1, 0.35], size: [0.9, 1.25], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0.12, 1.8, 0], gravity: 1.2, colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  },
  {
    // The column: dirt jetting straight up in a narrow plume, swelling as it climbs, then stalling and falling back.
    // A stream, not a burst: emitted through the impact, so the column stays joined from the ground to its crown.
    id: 'column', phase: 'impact', anchor: 'target', loop: true, rate: 55, maxParticles: 24, bursts: [{ time: 0, count: 5 }],
    collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 1 },
    lifetime: [1.3, 1.6], speed: [0.1, 0.7], size: [0.4, 0.55], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0.05, 5.2, 0], gravity: 6.5, colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.8]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'dirt', order: -1 },
  },
  {
    // Dark core: dense loam inside the column, so it keeps a hard dark silhouette on a light ground.
    id: 'core', phase: 'impact', anchor: 'target', loop: true, rate: 35, maxParticles: 16, bursts: [{ time: 0, count: 4 }],
    collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 1 },
    lifetime: [1.0, 1.3], speed: [0.05, 0.5], size: [0.3, 0.42], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [0, 4.8, 0], gravity: 7.5, colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Spikes: dark dirt jets shooting out of the crown, stretched along their flight, falling back.
    id: 'spikes', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18, bursts: [{ time: 0.02, count: 16 }],
    lifetime: [0.9, 1.3], speed: [0.3, 1.8], size: [0.07, 0.12], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0, 6.6, 0], gravity: 9.8, colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: 1 },
  },
  {
    // Fire kick: a small burst of flame at the base that dies fast (barely there for earth).
    id: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.3, 0.45], speed: [0.2, 0.6], size: [0.3, 0.45], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0, 1.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame' },
  },
  {
    // Flash: low and brief, spread along the ground (stretched sideways), two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.12, size: 0.45, shape: { type: 'point' }, space: 'world', velocity: [0, -0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 1.4, texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'cloud', order: 1 },
  },
  {
    // The flash spread over the ground: ragged lobes lit along the surface for two frames.
    id: 'flash_ground', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.12, size: 1.3, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: GFLASH, blend: 'additive', intensity: 1.1, order: -1 },
  },
  {
    // Heave (anticipation): the ground bulges, a low dark puff of dirt lifting.
    id: 'heave', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0.02, count: 3 }],
    lifetime: [0.38, 0.42], speed: [0.1, 0.3], size: [0.35, 0.5], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0, 0.35, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [1, 1]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 0.3 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'dirt', order: -1 },
  },
  {
    // Pebbles hop on the heaving ground.
    id: 'pebbles', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 8, bursts: [{ time: 0.03, count: 7 }],
    lifetime: [0.3, 0.4], speed: [0.2, 0.6], size: [0.04, 0.07], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0, 1.1, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0 }, colorOverLifetime: [],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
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

const withSame = (l: Record<string, Gradient>) => ({ ...l, rocks_b: l.rocks!, skirt_b: l.skirt!, flash_ground: l.flash! });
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
    flame: { nodes: [{ node: 'distortion', strength: 0.1, scale: 1.2, scroll: [0, 0.3] }, { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 2, seed: 7 }, { node: 'soft', distance: 0.3 }] },
    dirt: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: dim(DIRT_RAMP, 0.86) }, { node: 'soft', distance: 0.4 }] },
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: dim(DUST_RAMP, 0.9) }, { node: 'soft', distance: 0.5 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADS.fire[e.id]! })),
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffc890', intensity: [[0, 4], [0.25, 1], [1, 0]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 18, seconds: 0.25 }] },
});
