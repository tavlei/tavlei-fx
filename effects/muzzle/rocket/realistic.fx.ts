// muzzle/rocket, realistic (basic; fire and physical): the launch of a shoulder rocket tube, pointing at `to`. The hero
// is the BACKBLAST out of the rear of the tube (-X, angled a little up so it stays in frame): for two frames a white-hot
// jet core stabs back inside a fat, ragged blackbody flame jet (the fireball atlas, several overlapping lobes thrown back
// at different speeds so the jet reads long and lumpy, cooling from white-yellow to dull orange to brown soot), a fast
// stream of grey propellant smoke shoots back out of it, and a big low-saturation smoke cloud (smoke plume atlas, a
// darker shade layer under lit billows) swells behind the tube, slows, climbs and thins out last. Fire throws burning
// propellant flecks back that arc down and skip; physical throws grit and dust: dull angular chips that bounce once, a
// short spray of metal sparks and a tan dust kick (debris burst atlas) blown up behind the tube. In front (+X) only a small flash
// where the rocket leaves and a thin line of exhaust smoke after it. Heat haze over the jet.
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
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const DUST_BURST = { file: 'textures/procedural/debris_burst.png' } as const;
const SHEET = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

/** Burst brightness -> desaturated blackbody: brown soot, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = g([[0, '#4a3226', 1], [0.15, '#7a3c1e', 1], [0.32, '#b85a24', 1], [0.5, '#e08a38', 1],
  [0.7, '#f8c47a', 1], [0.88, '#fff0cc', 1], [1, '#fffaf0', 1]]);
/** Plume brightness -> propellant smoke, warm mid grey (lit top) to darker underside; element hue multiplies over it. */
const SMOKE: Gradient = g([[0, '#5e5a56', 1], [0.5, '#8e8882', 1], [1, '#c2bcb4', 1]]);
const SMOKE_SHADE: Gradient = g([[0, '#3e3a37', 1], [0.5, '#56514c', 1], [1, '#76706a', 1]]);
/** Dust-burst brightness -> tan dust. */
const DUST: Gradient = g([[0, '#4a4036', 1], [0.5, '#7a6a58', 1], [1, '#b0a088', 1]]);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const tint = fire ? '#f2ece6' : '#efe4d4';
  const lit = fire ? '#ffc890' : '#ffdcb0';
  return {
    carrier: g([[0, '#ffffff', 0], [1, '#ffffff', 0]]),
    cloud_shade: g([[0, lit, 0], [0.05, tint, 0.7], [0.4, tint, 0.55], [0.75, tint, 0.25], [1, tint, 0]]),
    cloud: g([[0, lit, 0], [0.04, lit, 0.75], [0.14, tint, 0.65], [0.45, tint, 0.45], [0.8, tint, 0.15], [1, tint, 0]]),
    stream: g([[0, lit, 0], [0.06, lit, 0.7], [0.2, tint, 0.6], [0.6, tint, 0.3], [1, tint, 0]]),
    exhaust: g([[0, tint, 0], [0.1, tint, 0.5], [0.5, tint, 0.3], [1, tint, 0]]),
    dust: only(el, ['physical'], g([[0, '#ffffff', 0], [0.06, '#ffffff', 0.8], [0.5, '#ffffff', 0.5], [1, '#ffffff', 0]])),
    haze: g([[0, '#ffffff', 0], [0.12, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    // The burst atlas carries its own colour (ramp); these only fade it before its soot frames grow into a disc.
    jet: g([[0, '#ffffff', 1], [0.22, '#ffffff', 1], [0.38, '#efe6dc', 0.4], [0.55, '#efe6dc', 0]]),
    jet_tail: g([[0, '#ffffff', 1], [0.25, '#ffffff', 0.95], [0.42, '#efe6dc', 0.35], [0.6, '#efe6dc', 0]]),
    blade: g([[0, '#ffffff', 1], [0.3, p[4], 1], [0.65, p[3], 0.7], [1, p[2], 0]]),
    core: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    front: g([[0, '#ffffff', 1], [0.35, p[4], 0.9], [1, p[3], 0]]),
    front_lobe: g([[0, '#ffffff', 1], [0.25, '#ffffff', 0.9], [0.4, '#efe6dc', 0.3], [0.55, '#efe6dc', 0]]),
    embers: only(el, ['fire'], g([[0, p[4], 1], [0.15, p[3], 1], [0.45, p[2], 1], [0.75, '#9a2c0e', 1], [1, '#5a1a0a', 0]])),
    sparks: only(el, ['physical'], g([[0, '#fffaf0', 1], [0.12, p[3], 1], [0.35, '#d88a3a', 1], [0.65, '#9a5424', 1], [1, '#5a3a24', 0]])),
    chips: only(el, ['physical'], g([[0, '#5e5044', 1], [0.85, '#463a30', 1], [1, '#463a30', 0]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X and the backblast is -X (tilted up by UP). */
const at = { anchor: 'source' as const, aim: true };
const UP = 0.5;
const back = (v: number, lift = 0): [number, number, number] => [-v, v * UP + lift, 0];
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** Ignition: the motor lights at T (the rendered peak frame sits ~2 frames after). */
const T = 0.005;
/** Grit chip: a small flat three-sided shard. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.6, radiusTop: 0, height: 0.3, segments: 3 };

// Draw order: smoke shade (-2) under the lit smoke and dust (-1); haze and exhaust at 0; the flame jet, grains and the
// front flash at 1; the white-hot jet blade and core on top (2).
const emitters: Emitter[] = [
  {
    // Carriers: unseen points thrown back out of the tube that seed the big cloud where they stop (death sub-emitters),
    // so the cloud swells behind the tube, not on it.
    id: 'carrier', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.12, 0.3], speed: [0.1, 0.4], size: 0.1, bursts: [{ time: T + 0.005, count: 4 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: back(1.9, 0.2), colorOverLifetime: [],
    subEmitters: [{ trigger: 'death', emitter: 'cloud_shade' }, { trigger: 'death', emitter: 'cloud' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Cloud shade: the darker underside of the big cloud swelling behind the tube, slowing and climbing.
    sub: true, id: 'cloud_shade', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [1.5, 1.75], speed: [0.05, 0.2], size: [0.95, 1.2], rotation: [-50, 50],
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: [0.05, 0.15, 0], gravity: -0.5, colorOverLifetime: [],
    noise: { strength: 0.1, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.45], [0.08, 0.9], [0.5, 1.2], [1, 1.4]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke_shade', order: -2 },
  },
  {
    // Cloud: lit billows over the shade, thrown back at mixed speeds so the cloud is one long ragged mass.
    sub: true, id: 'cloud', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [1.45, 1.7], speed: [0.05, 0.25], size: [0.8, 1.05], rotation: [-60, 60],
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.18 }, space: 'world',
    velocity: [0.03, 0.25, 0], gravity: -0.6, colorOverLifetime: [],
    noise: { strength: 0.12, frequency: 0.9, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.45], [0.08, 0.9], [0.5, 1.2], [1, 1.4]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
  },
  {
    // Dust (physical): a tan dust kick blown up behind the tube by the jet, settling.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [1.2, 1.4], speed: [0, 0.1], size: [1.2, 1.5], rotation: [-12, 12],
    bursts: [{ time: T + 0.01, count: 2 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: back(0.45, 0.05), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: DUST_BURST, blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  },
  {
    // Stream: grey propellant smoke shot fast straight back out of the jet, slowing into the cloud.
    id: 'stream', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.6, 0.75], speed: [0.1, 0.25], size: [0.75, 1.0], rotation: [-40, 40],
    bursts: [{ time: T, count: 3 }, { time: T + 0.025, count: 3 }, { time: T + 0.05, count: 2 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: back(0.75, 0.25), gravity: -0.6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.6]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
  },
  {
    // Exhaust: a thin line of smoke left in front by the departing rocket, drifting and thinning.
    id: 'exhaust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.8, 1.0], speed: [0.02, 0.1], size: [0.22, 0.3], rotation: [-40, 40],
    bursts: [{ time: T + 0.01, count: 5 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: [2.6, 0.12, 0], gravity: -0.2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.8]], textureSheet: SHEET,
    render: { mode: 'stretched', stretch: 0.18, texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    // Heat haze over the jet.
    id: 'haze', phase: 'impact', ...at, ...once(T), space: 'world',
    lifetime: 0.6, size: 1.6, velocity: back(0.6, 0.2), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Jet: big blackbody flame lobes (fireball atlas) thrown back out of the tube, overlapping and turned.
    id: 'jet', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.36], speed: [0.1, 0.4], size: [1.7, 2.2], rotation: [0, 360],
    bursts: [{ time: T, count: 3 }, { time: T + 0.015, count: 2 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: back(3.0), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 1.05]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 1 },
  },
  {
    // Jet tail: smaller lobes thrown faster, so the jet is long and tapers.
    id: 'jet_tail', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.26, 0.32], speed: [0.1, 0.4], size: [1.2, 1.5], rotation: [0, 360],
    bursts: [{ time: T + 0.005, count: 4 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: back(7.5), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 1.05]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 1 },
  },
  {
    // Fire: burning propellant flecks blown back, a dense spray arcing down and skipping.
    id: 'embers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 50,
    lifetime: [0.3, 0.55], speed: [0.3, 1.1], size: [0.03, 0.05],
    bursts: [{ time: T, count: 22 }, { time: T + 0.03, count: 16 }, { time: T + 0.07, count: 10 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: back(1.9, 1.1), gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.55]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Physical: metal sparks and hot grit blown back out of the tube.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 40,
    lifetime: [0.22, 0.45], speed: [0.3, 1.1], size: [0.04, 0.056],
    bursts: [{ time: T, count: 22 }, { time: T + 0.03, count: 14 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: back(2.2, 1.0), gravity: 6.5,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Physical: grit and seal chips blown back, arcing down, bouncing once and settling.
    id: 'chips', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.7, 1.0], speed: [0.4, 1.4], size: [0.05, 0.09], bursts: [{ time: T + 0.01, count: 10 }], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: back(1.2, 1.6), gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Front: one small lobe of flash where the rocket leaves the tube.
    id: 'front_lobe', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1,
    lifetime: 0.24, speed: 0, size: 0.95, rotation: [0, 360], bursts: [{ time: T + 0.01, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [3.2, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.2, 1], [1, 1]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 1 },
  },
  {
    // Front flash: a short hot slit forward along the shot.
    id: 'front', phase: 'impact', ...at, ...once(T + 0.01), space: 'local',
    lifetime: 0.1, size: 0.16, velocity: [6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 2 },
  },
  {
    // Blade: the white-hot jet core stabbing back along the backblast, two frames, the brightest value.
    id: 'blade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.09, 0.12], speed: [0.1, 0.3], size: [0.3, 0.4], bursts: [{ time: T, count: 3 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: back(9), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flame', order: 2 },
  },
  {
    // Core: the white-hot point at the rear of the tube.
    id: 'core', phase: 'impact', ...at, ...once(T + 0.01), space: 'local',
    lifetime: 0.09, size: 0.32, velocity: back(3), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'additive', intensity: 2.0, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/rocket',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'dissipation', start: 0.15, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  // The atlases are white: their brightness picks a blackbody, smoke or dust ramp; element hue comes from the particle
  // colour multiplied over it.
  materials: {
    smoke: { nodes: [
      { node: 'flipbook', blend: true }, { node: 'noise', scale: 1.3, scroll: [0.05, 0.08], octaves: 3, seed: 31 },
      { node: 'ramp', input: 'luma', gradient: SMOKE },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.35, edgeColor: '#a09a92' },
      { node: 'soft', distance: 0.3 },
    ] },
    smoke_shade: { nodes: [
      { node: 'flipbook', blend: true }, { node: 'noise', scale: 1.1, scroll: [0.05, 0.06], octaves: 3, seed: 33 },
      { node: 'ramp', input: 'luma', gradient: SMOKE_SHADE },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.35, edgeColor: '#66605a' },
      { node: 'soft', distance: 0.3 },
    ] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.4] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.3], octaves: 2, seed: 9 },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.01, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'blast', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.6], [0.4, 0.9], [1, 0]], range: 1.6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.14 }] },
});
