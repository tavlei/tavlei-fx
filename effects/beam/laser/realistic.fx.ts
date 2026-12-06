// beam/laser, realistic (fire, damage): a thin cutting laser that burns a spot into the target. Anticipation: the
// emitter heats up (a hot point and a shimmer at the hand) and a faint red sighting line flickers on. Release: the beam
// snaps on overbright, with a long glow along its whole length and a ragged white-hot flash on the target for two
// frames. Hold: a tight beam (white-hot thread, yellow body, an orange sleeve that keeps its shape on a light ground,
// a faint red bloom) that shimmers in heat haze; the target is cut: a molten white spot, a dense one-sided spray of
// hot streaks thrown back toward the caster that arc down and skip on the ground, a few heavy molten drops that fall,
// and a grey-brown smoke plume that climbs off the cut. Dissipation: the beam thins to a thread and goes; the cut cools
// from yellow through dull red to a dark burn while the plume keeps climbing for about two seconds. No rings, no discs.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The beam is a stack of cylinder meshes from the source along the aimed +X axis (the rig's from/to span).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** Tube length (m): the rig's 2 m from/to span plus the disc mask's rounded ends. */
const SPAN = 1.96;
const T_REL = 0.36;
const T_HOLD = 0.48;
const HOLD = 1.2;
const T_OFF = T_HOLD + HOLD;
const T_LINGER = T_OFF + 0.38;
const END = 3.4;

/** Blackbody spark cooling: white-hot, pale gold, deep orange, dull red. */
const HOT = ['#fff8ec', '#ffcf7a', '#d8621c', '#7a2a10'] as const;
const SMOKE = '#5e544e';

const look = (p: Palette): Record<string, Gradient> => ({
  charge: g([[0, p[3], 0], [0.6, p[3], 0.9], [1, p[4], 1]]),
  charge_back: g([[0, p[1], 0], [0.6, p[1], 0.8], [1, p[2], 0.9]]),
  sight: g([[0, p[2], 0.2], [0.3, p[2], 0.6], [0.45, p[2], 0.25], [0.7, p[3], 0.7], [1, p[3], 0.9]]),
  snap_core: g([[0, '#ffffff', 1], [1, '#ffffff', 1]]),
  snap_glow: g([[0, '#ffe6bc', 0.9], [1, '#ffe6bc', 0.9]]),
  snap_bloom: g([[0, p[2], 0.3], [0.5, p[1], 0.22], [1, p[1], 0.2]]),
  core: g([[0, '#ffffff', 1], [1, '#ffffff', 1]]),
  body: g([[0, '#ffe6bc', 0.9], [1, '#ffe6bc', 0.9]]),
  sleeve: g([[0, '#94402a', 0.9], [1, '#94402a', 0.9]]),
  snap_sheath: g([[0, '#94402a', 1], [1, '#94402a', 0.9]]),
  bloom: g([[0, p[1], 0.2], [1, p[1], 0.2]]),
  haze: g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.7], [0.9, '#ffffff', 0.7], [1, '#ffffff', 0]]),
  haze_snap: g([[0, '#ffffff', 0.7], [1, '#ffffff', 0.7]]),
  haze_off: g([[0, '#ffffff', 0.7], [1, '#ffffff', 0]]),
  core_off: g([[0, '#ffffff', 1], [0.35, '#ffffff', 0.6], [0.7, p[3], 0.25], [1, p[2], 0]]),
  body_off: g([[0, '#ffe6bc', 0.9], [0.4, '#ffe6bc', 0.45], [1, p[3], 0]]),
  sleeve_off: g([[0, '#94402a', 0.9], [0.45, '#94402a', 0.45], [1, '#94402a', 0]]),
  muzzle: g([[0, p[3], 0.9], [1, p[3], 0.9]]),
  muzzle_hot: g([[0, p[4], 1], [1, p[4], 1]]),
  hit_flash_back: g([[0, '#7a2a10', 1], [0.5, p[1], 0.6], [1, p[1], 0]]),
  hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [0.8, p[3], 0.4], [1, p[2], 0]]),
  hit_burst: g([[0, HOT[0], 1], [0.1, HOT[1], 1], [0.3, HOT[2], 1], [0.8, HOT[3], 0.8], [1, HOT[3], 0]]),
  hit_glow: g([[0, p[2], 0.95], [1, p[2], 0.95]]),
  hit_spot: g([[0, '#ffffff', 1], [1, p[4], 1]]),
  spray: g([[0, HOT[0], 1], [0.08, HOT[1], 1], [0.25, HOT[2], 1], [0.8, HOT[3], 0.8], [1, HOT[3], 0]]),
  spray_low: g([[0, HOT[0], 1], [0.08, HOT[1], 1], [0.25, HOT[2], 1], [0.8, HOT[3], 0.8], [1, HOT[3], 0]]),
  drops: g([[0, HOT[1], 1], [0.3, HOT[2], 1], [0.7, HOT[3], 1], [1, '#3a2620', 0]]),
  plume: g([[0, SMOKE, 0], [0.1, SMOKE, 0.6], [0.5, '#625a56', 0.42], [1, '#6a6460', 0]]),
  plume_late: g([[0, SMOKE, 0], [0.1, SMOKE, 0.45], [0.5, '#625a56', 0.3], [1, '#6a6460', 0]]),
  // The cut cools: yellow-white, orange, dull red, then a dark burn that fades.
  cooling: g([[0, p[4], 1], [0.12, p[3], 1], [0.35, HOT[2], 0.95], [0.6, HOT[3], 0.85], [0.85, '#3a2620', 0.6], [1, '#2a201c', 0]]),
  burn: g([[0, '#2a1e1a', 0], [0.15, '#2a1e1a', 0.75], [0.8, '#2a1e1a', 0.6], [1, '#2a1e1a', 0]]),
});

const tube = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: SPAN, segments: 24 });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** A held band of the beam: a new tube every 1/30 s that lives one step, a hair wider or thinner (heat shimmer). */
const held = (id: string, r: number, blend: 'alpha' | 'additive', intensity: number, material?: string): Emitter => ({
  id, phase: 'hold', ...along, loop: true, maxParticles: 4, lifetime: 1 / 30 + 0.012, speed: 0, size: 1, rate: 30,
  bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
  render: { mode: 'mesh', mesh: tube(r), texture: 'disc', blend, intensity, ...(material ? { material } : {}) },
});

const emitters: Emitter[] = [
  // Residue under everything: the burn left on the target, and the smoke plume off the cut.
  {
    id: 'burn', phase: 'dissipation', anchor: 'target', ...one(0.1), lifetime: 1.1, size: 0.2, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'plume', phase: 'hold', anchor: 'target', loop: true, rate: 16, bursts: [{ time: 0.05, count: 1 }], maxParticles: 40,
    lifetime: [1.4, 1.7], speed: [0.05, 0.15], size: [0.42, 0.56], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [-0.12, 0.55, 0], colorOverLifetime: [],
    noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.35], [0.4, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'plume_late', phase: 'dissipation', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 3 }, { time: 0.2, count: 2 }], maxParticles: 6,
    lifetime: [1.0, 1.2], speed: [0.05, 0.12], size: [0.4, 0.52], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [-0.1, 0.45, 0], colorOverLifetime: [],
    noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.35], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // Anticipation: the emitter heats up and a faint sighting line flickers on.
  {
    id: 'charge_back', phase: 'anticipation', anchor: 'source', ...one(), lifetime: T_REL, size: 0.42,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'cloud' },
  },
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', ...one(), lifetime: T_REL, size: 0.2,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    id: 'sight', phase: 'anticipation', anchor: 'source', aim: true, rotation3d: [90, 0, -90], ...one(0.04),
    lifetime: T_REL - 0.04, size: 1, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.006), texture: 'disc', blend: 'additive', intensity: 1.6 },
  },
  // The held beam, outside in: haze, red bloom, orange sleeve (alpha, keeps the shape on light), yellow body, white thread.
  {
    id: 'haze', phase: 'hold', ...along, ...one(), lifetime: HOLD, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.16), texture: 'disc', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // The heat haze starts with the snap and runs on through the fade, so the beam wobbles from first to last frame.
    id: 'haze_snap', phase: 'release', ...along, ...one(), lifetime: T_HOLD - T_REL, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.16), texture: 'disc', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    id: 'haze_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.45, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.16), texture: 'disc', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  held('bloom', 0.06, 'additive', 1),
  held('sleeve', 0.034, 'alpha', 1, 'breakup'),
  held('body', 0.017, 'additive', 1.6),
  held('core', 0.0095, 'additive', 3),
  // Release: the beam snaps on overbright with a glow down its whole length.
  {
    id: 'snap_bloom', phase: 'release', ...along, ...one(), lifetime: 0.2, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.05), texture: 'disc', blend: 'additive', intensity: 0.8, material: 'breakup' },
  },
  // Snap layers re-spawn every step like the held beam, so the noisy white-core look starts on the first lit frame.
  { ...held('snap_sheath', 0.036, 'alpha', 1, 'breakup'), phase: 'release' },
  { ...held('snap_glow', 0.018, 'additive', 1.8), phase: 'release' },
  { ...held('snap_core', 0.011, 'additive', 3), phase: 'release' },
  // Dissipation: the same core, body and broken falloff dim together over about half a second.
  {
    id: 'sleeve_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.5, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.034), texture: 'disc', blend: 'alpha', intensity: 1, material: 'breakup' },
  },
  {
    id: 'body_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.45, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.017), texture: 'disc', blend: 'additive', intensity: 1.6 },
  },
  {
    id: 'core_off', phase: 'dissipation', ...along, ...one(), lifetime: 0.4, size: 1, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: tube(0.0095), texture: 'disc', blend: 'additive', intensity: 2.6 },
  },
  // Muzzle: a small hot point on the emitter with a short glare along the beam.
  {
    id: 'muzzle', phase: 'hold', anchor: 'source', aim: true, loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.2, 0.26], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud' },
  },
  {
    id: 'muzzle_hot', phase: 'hold', anchor: 'source', aim: true, loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.08, 0.1], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 1 },
  },
  // The cut on the target: an orange melt glow (alpha, reads on light) and a white-hot spot that flicker.
  {
    id: 'hit_glow', phase: 'hold', anchor: 'target', loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.26, 0.34], rotation: [0, 360], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'cloud' },
  },
  {
    id: 'hit_spot', phase: 'hold', anchor: 'target', loop: true, rate: 30, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 1 / 30 + 0.012, speed: 0, size: [0.1, 0.14], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
  },
  {
    // After the beam: the cut cools from yellow-white through dull red into a dark burn.
    id: 'cooling', phase: 'dissipation', anchor: 'target', ...one(), lifetime: 1.0, size: 0.24, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.75]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud' },
  },
  // Spray: a dense one-sided shower of hot streaks thrown back off the cut, arcing down and skipping on the ground.
  {
    id: 'spray', phase: 'hold', anchor: 'target', loop: true, rate: 110, bursts: [], maxParticles: 90,
    lifetime: [0.25, 0.6], speed: [0.4, 1.9], size: [0.022, 0.036], shape: { type: 'sphere', radius: 0.02 }, space: 'world',
    velocity: [-2.3, 1.9, 0.2], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.15 },
  },
  {
    id: 'spray_low', phase: 'hold', anchor: 'target', loop: true, rate: 50, bursts: [], maxParticles: 40,
    lifetime: [0.2, 0.45], speed: [0.3, 1.2], size: [0.018, 0.028], shape: { type: 'sphere', radius: 0.02 }, space: 'world',
    velocity: [-1.6, 0.2, -0.6], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.15 },
  },
  {
    // Molten drops: a few heavy blobs that run off the cut, fall and bounce once.
    id: 'drops', phase: 'hold', anchor: 'target', loop: true, rate: 7, bursts: [], maxParticles: 12,
    lifetime: [0.7, 1.0], speed: [0.1, 0.4], size: [0.03, 0.042], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
    velocity: [-0.35, -0.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0 },
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.02, texture: 'soft_circle', blend: 'alpha', intensity: 1.1 },
  },
  // Release on the target: a ragged white-hot flash over a dark-red backing (keeps its shape on light), and a burst of
  // hot streaks, the brightest frame of the effect.
  {
    // Stretched up and down the target's face: the beam splashing on the surface.
    id: 'hit_flash_back', phase: 'release', anchor: 'target', ...one(), lifetime: 0.16, size: 0.3,
    shape: { type: 'point' }, space: 'world', rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.05]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'breakup' },
  },
  {
    id: 'hit_flash', phase: 'release', anchor: 'target', ...one(), lifetime: 0.12, size: 0.2,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
  },
  {
    id: 'hit_burst', phase: 'release', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 34 }], maxParticles: 40,
    lifetime: [0.3, 0.6], speed: [1, 3.2], size: [0.026, 0.04], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: [-2.2, 1.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
  },
];

const LOOK = look(FIRE);

export default defineEffect({
  id: 'beam/laser',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_REL },
    { name: 'release', start: T_REL, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_OFF },
    { name: 'dissipation', start: T_OFF, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: LOOK } },
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#4a3e38' },
      { node: 'soft', distance: 0.3 },
    ] },
    // A beam band whose edges wobble in the heat.
    shimmer: { nodes: [{ node: 'distortion', strength: 0.03, scale: 3, scroll: [0, 2.5] }] },
    // The beam's outer falloff: heat-wobbled and broken up by scrolling noise, so it is never a flat cylinder.
    breakup: { nodes: [
      { node: 'distortion', strength: 0.05, scale: 3, scroll: [0, 2.5] },
      { node: 'noise', scale: 1.4, scroll: [0, 3], octaves: 2, seed: 3 },
      { node: 'ramp', input: 'mask', gradient: g([[0, '#6a3220', 0.5], [0.5, '#8a3a24', 0.9], [1, '#b05a36', 1]]) },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 1.2], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOK[e.id]! })),
  lights: [
    { id: 'snap', anchor: 'target', phase: 'release', color: '#ffd8a0', intensity: [[0, 2], [1, 1]], range: 1.1 },
    { id: 'cut', anchor: 'target', phase: 'hold', color: '#ffb46a', intensity: [[0, 1], [0.3, 0.8], [0.6, 1.1], [1, 0.9]], range: 1 },
    { id: 'cool', anchor: 'target', phase: 'dissipation', color: '#ff9a50', intensity: [[0, 0.8], [1, 0]], range: 0.9 },
  ],
  feel: { shake: [{ phase: 'release', amplitude: 0.01, frequency: 30, seconds: 0.08 }] },
});
