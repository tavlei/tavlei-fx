// impact/finisher, realistic (damage; fire, physical): the oversized combo-ender, bigger and heavier than any other hit.
// A wide ragged flash laid flat along the ground HOLDS at full value for two frames over a white-hot core, then
// collapses. Long hot streaks spray out radially (dense, varied lengths, more up and sideways than down), arc over under
// gravity and skip. The "double ring" is told physically: two shoves of low dust roll out along the ground a beat
// apart, the second wider and fainter (no drawn ring). Fire: a lumpy blackbody fireball (generated burst, k6lite
// fire_burst_r6_s801, white atlas cooled through a blackbody gradient) burns out to soot, glowing embers ride the heat up out of
// a dark soot column, and a scorch stays on the ground. Physical: a tan dust blast, white-hot metal sparks, angular
// chips that fall, bounce once and settle, brown dust smoke and a dark scuff. Smoke outlives everything but the decal.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const PHYS: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN = g([0, '#000000', 0], [1, '#000000', 0]);
const BURST = { file: 'textures/flipbooks/k6lite/fire_burst_r6_s801.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const once = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0 };
const one = { ...once, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

const look = (p: Palette, fire: boolean): Record<string, Gradient> => ({
  scorch: fire
    ? g([0, '#1c1412', 0], [0.04, '#1c1412', 0.8], [0.75, '#1c1412', 0.65], [1, '#1c1412', 0])
    : g([0, '#3a3028', 0], [0.04, '#3a3028', 0.5], [0.75, '#3a3028', 0.4], [1, '#3a3028', 0]),
  // two shoves of low dust: the first denser, the second wider and fainter
  dust_a: fire
    ? g([0, '#6a5e56', 0], [0.08, '#6a5e56', 0.6], [0.55, '#5c5450', 0.3], [1, '#5c5450', 0])
    : g([0, '#86705c', 0], [0.08, '#7e6a58', 0.8], [0.55, '#705e50', 0.45], [1, '#705e50', 0]),
  dust_b: fire
    ? g([0, '#6a5e56', 0], [0.1, '#6a5e56', 0.38], [0.55, '#5c5450', 0.18], [1, '#5c5450', 0])
    : g([0, '#86705c', 0], [0.1, '#7e6a58', 0.55], [0.55, '#705e50', 0.3], [1, '#705e50', 0]),
  // smoke column: soot (fire) or brown dust (physical), darker and duller than the hit, thinning out
  smoke: fire
    ? g([0, '#4a3e38', 0], [0.06, '#4a3e38', 0.85], [0.5, '#544a44', 0.65], [1, '#5e5652', 0])
    : g([0, '#6a5646', 0], [0.06, '#645244', 0.85], [0.5, '#5e5248', 0.6], [1, '#665e56', 0]),
  // fireball: the burst atlas stays white (white tint); the burst material's luma ramp gives the blackbody; physical swaps it for a tan dust blast
  fireball: fire
    ? g([0, '#ffffff', 1], [0.15, '#ffffff', 1], [0.33, '#ffffff', 0.9], [0.5, '#ffffff', 0.7], [0.72, '#ffffff', 0.35], [1, '#ffffff', 0])
    : HIDDEN,
  blast: fire ? HIDDEN : g([0, p[3], 0.9], [0.12, '#9a846e', 0.9], [0.45, '#76685a', 0.7], [1, '#6a6058', 0]),
  embers: fire ? g([0, p[4], 0], [0.08, p[3], 1], [0.55, p[2], 0.9], [1, p[1], 0]) : HIDDEN,
  chips: fire
    ? g([0, p[3], 1], [0.15, '#7a4a30', 1], [0.35, '#4e3e36', 1], [0.85, '#4e3e36', 1], [1, '#4e3e36', 0])
    : g([0, p[3], 1], [0.12, '#b09a84', 1], [0.85, '#8a7868', 1], [1, '#8a7868', 0]),
  streaks: fire
    ? g([0, p[4], 1], [0.08, p[3], 1], [0.35, p[2], 0.95], [0.8, '#8a2c10', 0.7], [1, '#8a2c10', 0])
    : g([0, '#ffffff', 1], [0.08, '#ffe6b4', 1], [0.35, '#e08a3c', 0.95], [0.8, '#7a3a16', 0.7], [1, '#7a3a16', 0]),
  // the held flash: full value for the first two frames, then it collapses
  shell: g([0, p[2], 0.75], [0.6, p[2], 0.7], [0.8, p[1], 0.3], [1, p[1], 0]),
  flash: g([0, p[4], 1], [0.62, p[4], 1], [0.8, p[3], 0.5], [1, p[2], 0]),
  core: g([0, '#ffffff', 1], [0.65, '#ffffff', 1], [0.85, p[4], 0.5], [1, p[3], 0]),
});
const ELEMENTS = { fire: look(FIRE, true), physical: look(PHYS, false) };

/** One shove of low dust rolling out along the ground. */
const dust = (id: string, time: number, count: number, speed: [number, number], size: [number, number]): Emitter => ({
  ...once, id, maxParticles: count + 2, bursts: [{ time, count }],
  lifetime: [0.9, 1.25], speed, size, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [],
  collision: { plane: 'ground', bounce: 0, dampen: 0.35, lifetimeLoss: 0 },
  sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.35]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
});

const emitters: Emitter[] = [
  {
    // Scorch (fire) or a dark scuff (physical) on the ground; stays to the end.
    ...one, id: 'scorch', bursts: [{ time: 0.03, count: 1 }], lifetime: 1.75, size: 2.2, rotation: [0, 360],
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.05, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  dust('dust_a', 0.01, 10, [1.2, 1.8], [0.55, 0.8]),
  dust('dust_b', 0.1, 12, [1.8, 2.2], [0.55, 0.78]),
  {
    // Smoke column: billows boiling up out of the hit, climbing and outliving the rest (noise-eroded as they thin).
    ...once, id: 'smoke', maxParticles: 8, bursts: [{ time: 0.04, count: 7 }],
    lifetime: [1.4, 1.7], speed: [0.25, 0.6], size: [1.0, 1.35], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0.08, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fireball (fire): lumpy licks of the generated burst thrown up and out, burning white-yellow to soot.
    ...once, id: 'fireball', speed: [0.3, 0.8], maxParticles: 9, bursts: [{ time: 0, count: 5 }, { time: 0.04, count: 3 }],
    lifetime: [0.65, 0.9], size: [1.5, 2.0], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 1.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.55], [0.2, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1.15, material: 'burst' },
  },
  {
    // Blast (physical): a tan dust burst thrown up and out of the hit, ragged and eroding.
    ...once, id: 'blast', speed: [0.5, 1.1], maxParticles: 8, bursts: [{ time: 0, count: 7 }],
    lifetime: [0.7, 0.95], size: [0.8, 1.1], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.45], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // Chips: angular grit thrown up at about 45 degrees, falling, bouncing once and settling.
    ...once, id: 'chips', maxParticles: 16, bursts: [{ time: 0.02, count: 12 }],
    lifetime: [0.9, 1.3], speed: [1.6, 3.0], size: [0.08, 0.13], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 3.0, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 }, colorOverLifetime: [],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Embers (fire): glowing flecks riding the heat up out of the smoke and cooling, the last light to go.
    ...once, id: 'embers', maxParticles: 22, bursts: [{ time: 0.1, count: 18 }],
    lifetime: [0.9, 1.5], speed: [0.6, 1.5], size: [0.028, 0.042],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0.15, 1.2, 0],
    noise: { strength: 0.8, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.02, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // Streaks: the long radial spray, dense and uneven, more up and sideways than down, arcing over and skipping.
    ...once, id: 'streaks', maxParticles: 72, bursts: [{ time: 0, count: 44 }, { time: 0.03, count: 22 }],
    lifetime: [0.25, 0.55], speed: [2.8, 5.0], size: [0.03, 0.05],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0.3, 2.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.45]],
    render: { mode: 'stretched', stretch: 0.075, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Shell: the warm mid-tone under the flash, same shape, so the held flash keeps its silhouette on a light ground.
    ...once, id: 'shell', speed: [0.1, 0.4], maxParticles: 4, bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.18 },
    space: 'world', lifetime: 0.34, size: [1.2, 1.6], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1], [0.62, 1.04], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'halo', order: 1 },
  },
  {
    // Flash: wide and ragged, laid flat along the ground; held at full value for two frames, then it collapses.
    ...once, id: 'flash', speed: [0.1, 0.4], maxParticles: 5, bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.32 },
    space: 'world', lifetime: 0.34, size: [0.9, 1.3], rotation: [0, 360], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1], [0.62, 1.04], [1, 0.75]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.7, material: 'flare', order: 2 },
  },
  {
    // Core: the white-hot heart of the hit, held with the flash; the brightest value.
    ...one, id: 'core', space: 'world', lifetime: 0.3, size: 0.75, rotation: [0, 360], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.85], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'flare', order: 2 },
  },
];

export default defineEffect({
  id: 'impact/finisher',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.3 },
    { name: 'dissipation', start: 1.3, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2220' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Flare: the flash's soft blob warped into a ragged, uneven edge (never a clean disc).
    flare: { nodes: [{ node: 'distortion', strength: 0.12, scale: 1.3, scroll: [0, 0.2] }, { node: 'soft', distance: 0.8 }] },
    // Burst: the atlas stays white; its luma picks a desaturated blackbody ramp (soot, red-brown, dull orange, white-yellow).
    // Halo: a plain depth-faded soft blob (no uv warp, so no edge can reach the quad border).
    halo: { nodes: [{ node: 'soft', distance: 0.8 }] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([0, '#2a2220', 1], [0.15, '#3e2e28', 1], [0.32, '#8e3e1a', 1], [0.5, '#d8782e', 1], [0.7, '#f6c47a', 1], [0.88, '#fff2d6', 1]) }, { node: 'soft', distance: 0.9 }] },
  },
  lights: [{ id: 'finisher', anchor: 'target', phase: 'impact', color: '#ffd8a0', intensity: [[0, 7], [0.6, 6], [1, 0]], range: 4.5 }],
  feel: {
    shake: [{ phase: 'impact', amplitude: 0.045, frequency: 20, seconds: 0.22 }],
    hitstop: { seconds: 0.1 },
  },
});
