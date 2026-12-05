// explosion/small, realistic: a grenade pop on the ground, fast and compact (not a scaled explosion/large). A white-hot
// pinpoint flash for two or three frames, a low lumpy fireball of a few overlapping soft flame puffs that burns out in
// about half a second (white-yellow core cooling to orange, deep red, then soot), short hot sparks and dark grit chunks
// thrown up at about 45 degrees that fall, skip and settle, a dust skirt that rolls out along the ground (no ring), a
// smoke tail (dark soot heart inside lighter billows; soft blobs with warped, noise-eroded edges, a tintable material)
// that climbs and outlives the rest, and a scorch that stays. Physical swaps the fire for a dust blast: a dim
// orange-white flash, a tan dust burst, metal sparks, heavier debris and brown dust smoke. Numbers are art, tuned by
// eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const PHYS: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const once = { loop: false, rate: 0, speed: 0 } as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

const look = (p: Palette, fire: boolean): Record<string, Gradient> => ({
  scorch: g([[0, '#1c1412', 0], [0.03, '#1c1412', 0.85], [0.75, '#1c1412', 0.7], [1, '#1c1412', 0]]),
  ground_flash: g([[0, p[4], 1], [0.35, p[3], 0.6], [1, p[2], 0]]),
  // Smoke: lighter, lit outer billows round the soot (desaturated grey-brown, thin smoke lighter).
  smoke: fire
    ? g([[0, '#6a5a50', 0], [0.04, '#6a625c', 0.8], [0.5, '#6a625c', 0.6], [1, '#6e6a68', 0]])
    : g([[0, '#8a7462', 0], [0.04, '#857262', 0.85], [0.5, '#7e7064', 0.6], [1, '#827870', 0]]),
  dust: fire
    ? g([[0, '#6e625a', 0], [0.1, '#6e625a', 0.55], [0.6, '#5e5650', 0.3], [1, '#5e5650', 0]])
    : g([[0, p[2], 0], [0.1, '#a08260', 0.7], [0.6, '#8a7058', 0.4], [1, '#8a7058', 0]]),
  // Soot (fire) or brown dust (physical): the dark heart of the smoke column, eroding as it thins.
  soot: fire
    ? g([[0, '#5a463a', 0], [0.05, '#4a3e38', 1], [0.6, '#4e4642', 0.9], [1, '#56504c', 0]])
    : g([[0, '#7a6450', 0], [0.05, '#6e5a48', 1], [0.6, '#66584c', 0.9], [1, '#6e645a', 0]]),
  // Fireball licks: hot core to orange, deep red, then soot as they burn out.
  fireball: fire
    ? g([[0, p[4], 1], [0.2, p[3], 1], [0.4, p[2], 0.9], [0.6, p[1], 0.75], [0.8, '#3a2a24', 0.5], [1, '#3a2a24', 0]])
    : g([[0, p[4], 1], [0.15, p[3], 0.95], [0.4, '#b89670', 0.85], [0.7, '#8a7058', 0.6], [1, '#7a6450', 0]]),
  core: g([[0, p[4], 1], [0.3, p[4], 0.9], [0.6, p[3], 0.5], [1, p[2], 0]]),
  flash: g([[0, p[4], 1], [0.4, p[4], 0.7], [1, p[3], 0]]),
  sparks: fire
    ? g([[0, p[4], 1], [0.3, p[3], 1], [0.8, p[2], 0.9], [1, p[1], 0]])
    : g([[0, '#ffffff', 1], [0.3, p[4], 1], [0.75, p[3], 0.9], [1, p[2], 0]]),
  // Grit: hot when thrown (fire), then dark rock; the light ramp end keeps it apart from the soot.
  // Embers (fire only): glowing flecks that ride the heat up out of the smoke and cool.
  embers: fire
    ? g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
    : g([[0, p[3], 0], [1, p[3], 0]]),
  debris: g([[0, fire ? p[3] : p[2], 1], [0.15, '#4a3a30', 1], [0.35, '#2a2220', 1], [0.8, '#2a2220', 1], [1, '#2a2220', 0]]),
});

const ELEMENTS = { fire: look(FIRE, true), physical: look(PHYS, false) };

// Draw order: scorch and dust skirt under everything (-2), the smoke tail (-1) under the fireball, flash and sparks on top.
const emitters: Emitter[] = [
  {
    // Scorch: a dark burn on the ground, stays to the end.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.35, size: 1.6, bursts: [{ time: 0.02, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.06, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Dust skirt: low dust puffs rolling out along the ground, slowing (no visible ring).
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [1.0, 1.4], speed: [0.5, 0.9], size: [0.6, 0.9], bursts: [{ time: 0.03, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.15, 0], colorOverLifetime: [],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2, material: 'cloud' },
  },
  {
    // Smoke tail: billows that boil out of the fireball, climb and linger (noise-eroded as they thin).
    id: 'smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [1.9, 2.3], speed: [0.25, 0.55], size: [0.9, 1.2], bursts: [{ time: 0.02, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.1, 0.55, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.45], [0.4, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Soot: a few dark noise-eroded blobs inside the smoke, so the column has a dark heart and a lit top.
    id: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [1.6, 2.1], speed: [0.15, 0.35], size: [0.9, 1.25], bursts: [{ time: 0.04, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0.08, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fireball: a handful of soft flame licks thrown up and out, lumpy and asymmetric, burning out fast.
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.45, 0.65], speed: [0.9, 1.8], size: [0.75, 1.05], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 55, radius: 0.15 }, space: 'world', velocity: [0, 0.5, 0], gravity: -0.5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // Hot core: the white-yellow heart of the pop, dying first.
    id: 'core', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.42, size: 0.9, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.4, 0],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 0.55]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Ground flash: lights the ground under the pop for a few frames.
    id: 'ground_flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 2.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: -1 },
  },
  {
    // Flash: a white-hot pinpoint, two or three frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.16, size: 1.5, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.5, 0],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // Sparks: short hot streaks in a few jets, arcing down and skipping on the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    lifetime: [0.35, 0.7], speed: [3.5, 6.5], size: [0.03, 0.05], bursts: [{ time: 0.01, count: 26 }],
    shape: { type: 'cone', angle: 65, radius: 0.1 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.9, 1.5], speed: [0.6, 1.4], size: [0.025, 0.04], bursts: [{ time: 0.08, count: 14 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0.15, 1.1, 0],
    noise: { strength: 0.8, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // Debris: dark grit chunks thrown up at about 45 degrees, falling, bouncing once and settling.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    lifetime: [0.9, 1.4], speed: [2.5, 4.5], size: [0.035, 0.065], bursts: [{ time: 0.02, count: 16 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 50, radius: 0.15 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 }, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'explosion/small',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.25 },
    { name: 'hold', start: 0.25, end: 0.6 },
    { name: 'linger', start: 0.6, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2220' },
      { node: 'soft', distance: 0.4 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [{ id: 'pop', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 6], [0.5, 2.5], [1, 0]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 22, seconds: 0.18 }] },
});
