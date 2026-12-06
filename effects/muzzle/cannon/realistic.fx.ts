// muzzle/cannon, realistic (basic; fire and physical): the firing blast at a cannon mouth, pointing at `to`. Heavier and
// slower than muzzle/gun: for two frames a white-hot core sits at the mouth and a lumpy blast of flame (fire) or a pale
// dust-and-flash burst (physical) is thrown forward along the bore, flanked by two short side jets venting up-forward and
// down-forward (a muzzle-brake cross, never round petals); a few hot flecks (fire: embers; physical: metal sparks) fly
// ahead and fall, and on physical a handful of wad and grit chips arc out, bounce once and settle. Then a large
// low-saturation smoke cloud (fire: grey-brown powder smoke; physical: tan-grey dust) rolls forward off the mouth, slows,
// climbs and thins out last, with a small puff spat back over the barrel and a subtle heat haze. No rings.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  // Smoke: grey-brown powder smoke (fire) or tan-grey dust (physical); a darker body and lighter lit billows.
  const shade = fire ? '#4a4440' : '#4e4236';
  const lit = fire ? '#7e7772' : '#76675a';
  return {
    smoke_shade: g([[0, shade, 0], [0.05, shade, 0.55], [0.4, shade, 0.4], [0.75, shade, 0.18], [1, shade, 0]]),
    smoke: g([[0, lit, 0], [0.05, lit, 0.5], [0.4, lit, 0.36], [0.75, lit, 0.15], [1, lit, 0]]),
    vent: g([[0, lit, 0], [0.1, lit, 0.5], [0.5, shade, 0.3], [1, shade, 0]]),
    haze: g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    // Blast: desaturated blackbody (white-yellow, dull orange, grey-brown soot) or a pale flash turning to dust.
    blast: fire
      ? g([[0, p[4], 1], [0.2, p[3], 1], [0.45, '#c47a3e', 0.9], [0.75, '#5a4a40', 0.6], [1, '#4a403a', 0]])
      : g([[0, p[4], 1], [0.2, p[3], 0.95], [0.45, '#9a7c5c', 0.9], [0.75, '#6a5a4a', 0.65], [1, '#5a4c40', 0]]),
    brake: fire
      ? g([[0, p[4], 1], [0.35, p[3], 1], [0.7, '#d0803a', 0.7], [1, '#8a4a24', 0]])
      : g([[0, p[4], 1], [0.35, p[3], 0.95], [0.7, '#8a7258', 0.7], [1, '#5a4c40', 0]]),
    core: g([[0, p[4], 1], [0.4, p[3], 0.8], [1, p[2], 0]]),
    // Flare: the flash cone stretched forward along the bore, white-hot at the mouth, dull orange (or dust) at its tip.
    flare: fire
      ? g([[0, p[4], 1], [0.3, p[3], 1], [0.65, '#c47a3e', 0.8], [1, '#6a3a24', 0]])
      : g([[0, p[4], 1], [0.3, p[3], 0.95], [0.65, '#9a7c5c', 0.8], [1, '#5a4c40', 0]]),
    sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.5, p[2], 1], [1, '#7a2a10', 0]])
      : g([[0, p[4], 1], [0.15, p[3], 1], [0.5, p[2], 1], [1, '#6a4020', 0]]),
    flecks: fire
      ? g([[0, p[4], 1], [0.3, p[3], 1], [0.8, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.3, p[4], 1], [0.8, p[3], 0.9], [1, p[2], 0]]),
    chips: only(el, ['physical'], g([[0, '#6e5a4a', 1], [0.85, '#4a3c30', 1], [1, '#4a3c30', 0]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const l = look(p, k);
  l.brake_up = l.brake!;
  l.brake_down = l.brake!;
  delete l.brake;
  return [k, l];
}));
const BASE = ELEMENTS.fire!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** Chip mesh: a small three-sided pyramid. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.6, radiusTop: 0, height: 0.55, segments: 3 };

/** One side jet of the muzzle brake: a short stretched tongue venting at `vy` (up +, down -) and a little forward. */
const brake = (id: string, vy: number, time: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
  lifetime: [0.12, 0.16], speed: [0.2, 0.6], size: [0.26, 0.34], bursts: [{ time, count: 3 }],
  shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [1.6, vy, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
  render: { mode: 'stretched', stretch: 0.09, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud', order: 1 },
});

// Draw order: smoke (-1) under the blast; blast, jets, flecks; the core on top (2).
const emitters: Emitter[] = [
  {
    // Smoke body: the darker mass of the powder cloud, rolling forward off the mouth, slowing and climbing.
    id: 'smoke_shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [1.5, 1.85], speed: [0.05, 0.22], size: [0.7, 1.0], rotation: [0, 360],
    bursts: [{ time: 0.01, count: 5 }, { time: 0.05, count: 4 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [1.0, 0.12, 0], gravity: -0.35, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 0.85], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Smoke billows: lighter, lit lumps over the body, a little faster, so the cloud has a lit top and a ragged edge.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [1.6, 1.9], speed: [0.05, 0.25], size: [0.55, 0.85], rotation: [0, 360],
    bursts: [{ time: 0.02, count: 4 }, { time: 0.07, count: 3 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world',
    velocity: [1.2, 0.25, 0], gravity: -0.4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 0.85], [1, 1.55]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Vent: a small puff spat back and up over the barrel.
    id: 'vent', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.9, 1.1], speed: [0.05, 0.2], size: [0.25, 0.35], rotation: [0, 360],
    bursts: [{ time: 0.03, count: 2 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [-0.25, 0.45, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Heat haze: one subtle quad over the mouth.
    id: 'haze', phase: 'impact', ...at, ...once(), space: 'world',
    lifetime: 0.5, size: 1.0, velocity: [0.5, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Blast: lumpy flame (or flash-dust) thrown forward along the bore, cooling to soot as it slows.
    id: 'blast', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.2, 0.28], speed: [0.3, 0.9], size: [0.3, 0.44], rotation: [0, 360],
    bursts: [{ time: 0, count: 4 }, { time: 0.03, count: 3 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [5, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.25]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'cloud', order: 1 },
  },
  {
    // Flare: the flash cone shot forward along the bore, long and thin, two frames.
    id: 'flare', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.1, 0.14], speed: [0.2, 0.8], size: [0.3, 0.4], bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [12, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.065, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'cloud', order: 1 },
  },
  {
    // Sparks: a dense jet of hot grains along the bore, mixed lengths, arcing down and skipping.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 70,
    lifetime: [0.3, 0.6], speed: [0.4, 2.4], size: [0.026, 0.042], bursts: [{ time: 0, count: 22 }, { time: 0.05, count: 16 }, { time: 0.1, count: 14 }, { time: 0.16, count: 10 }],
    shape: { type: 'cone', angle: 9, radius: 0.03 }, space: 'world', velocity: [4.6, 0.6, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, order: 1 },
  },
  brake('brake_up', 3.0, 0),
  brake('brake_down', -2.4, 0.01),
  {
    // Flecks: hot grains (fire embers, physical metal sparks) thrown ahead in a narrow fan, falling.
    id: 'flecks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.3, 0.55], speed: [0.4, 1.4], size: [0.03, 0.045], bursts: [{ time: 0.01, count: 14 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [4.2, 0.8, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Chips (physical): wad and grit chips arcing out ahead, bouncing once and settling.
    id: 'chips', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.8, 1.1], speed: [0.4, 1.2], size: [0.09, 0.14], bursts: [{ time: 0.01, count: 7 }], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [2.6, 1.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Core: the white-hot point at the mouth, brightest for one frame, gone over three.
    id: 'core', phase: 'impact', ...at, ...once(), space: 'local',
    lifetime: 0.12, size: 0.36, velocity: [3, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.3, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/cannon',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'dissipation', start: 0.2, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.8, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.05], octaves: 2, seed: 11 },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.25, edgeColor: '#6a625c' },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.6], [0.5, 0.8], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 20, seconds: 0.12 }] },
});
