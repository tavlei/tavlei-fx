// muzzle/musket, realistic (basic; fire and physical): a black-powder musket shot at the barrel, pointing at `to`.
// A dirty, low flash: for two frames a hot white-yellow core sits at the mouth inside a ragged dull-orange burst thrown
// forward along the bore (the fireball atlas stretched along the shot, overlapping lobes, cooling to brown soot), and a
// small priming-pan puff pops up behind the mouth over the lock. Then the hero: a large, slow, pale white-grey powder
// cloud (the smoke plume atlas, several overlapping stretched sprites of varied size and rotation, with a darker shade
// layer under a lit top so it reads on light ground) rolls forward off the muzzle, swells, climbs and drifts on, thinning
// out smoothly by the end. Fire throws a dense spray of burning powder grains (warm streaks with dark red tails) that
// arc down and skip; physical throws grit: dull angular chips that bounce once and a short jet of metal sparks. A soft
// heat haze sits over the mouth. No rings. Numbers are art, tuned by eye on the factory renders; none is a target.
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
const SHEET = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

/** Plume brightness -> pale powder smoke (lit top near white-grey, underside mid grey); tinted per element below. */
const POWDER: Gradient = g([[0, '#77736e', 1], [0.45, '#a9a49d', 1], [1, '#dedad3', 1]]);
/** Plume brightness -> the shade under the cloud: a darker warm grey, so the cloud keeps an edge on light ground. */
const POWDER_SHADE: Gradient = g([[0, '#4c4844', 1], [0.5, '#66615b', 1], [1, '#86817a', 1]]);
/** Burst brightness -> a dirty black-powder blackbody: brown, dull orange, pale yellow (no clean white). */
const DIRTY_FIRE: Gradient = g([[0, '#5a3a28', 1], [0.18, '#8a4a26', 1], [0.36, '#c4682a', 1], [0.55, '#e8963e', 1],
  [0.75, '#f8cc84', 1], [1, '#fff0d0', 1]]);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  // Cloud tint (multiplies the plume ramp): warm lit by the flash for an instant, then a faintly warm (fire) or
  // tan (physical) white.
  const tint = fire ? '#f4eee6' : '#f0e8da';
  const flashLit = fire ? '#ffd8a8' : '#ffe6c4';
  return {
    cloud_shade: g([[0, flashLit, 0], [0.04, tint, 0.62], [0.35, tint, 0.55], [0.7, tint, 0.3], [1, tint, 0]]),
    cloud_front: g([[0, flashLit, 0], [0.04, flashLit, 0.6], [0.12, tint, 0.55], [0.45, tint, 0.38], [0.78, tint, 0.15], [1, tint, 0]]),
    cloud: g([[0, flashLit, 0], [0.04, flashLit, 0.7], [0.12, tint, 0.66], [0.45, tint, 0.48], [0.78, tint, 0.2], [1, tint, 0]]),
    pan: g([[0, flashLit, 0], [0.08, tint, 0.6], [0.5, tint, 0.35], [1, tint, 0]]),
    haze: g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    // The burst atlas carries its own colour (ramp); this only fades it.
    flash: g([[0, '#ffffff', 1], [0.2, '#ffffff', 0.95], [0.32, '#e8e0d8', 0.3], [0.45, '#e8e0d8', 0]]),
    flash_b: g([[0, '#ffffff', 1], [0.2, '#ffffff', 0.9], [0.32, '#e8e0d8', 0.25], [0.45, '#e8e0d8', 0]]),
    tongue: g([[0, p[3], 1], [0.3, '#e89040', 0.9], [0.65, '#b0602a', 0.6], [1, '#6a3a24', 0]]),
    core: g([[0, '#ffffff', 1], [0.35, p[4], 0.9], [1, p[3], 0]]),
    embers: only(el, ['fire'], g([[0, p[4], 1], [0.15, p[3], 1], [0.45, p[2], 1], [0.75, '#9a2c0e', 1], [1, '#5a1a0a', 0]])),
    sparks: only(el, ['physical'], g([[0, '#fffaf0', 1], [0.12, p[3], 1], [0.35, '#d88a3a', 1], [0.65, '#9a5424', 1], [1, '#5a3a24', 0]])),
    chips: only(el, ['physical'], g([[0, '#5e5044', 1], [0.85, '#463a30', 1], [1, '#463a30', 0]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** Grit chip: a small flat three-sided shard. */
/** The shot: the priming pan flashes at 0, the main charge goes off a beat later (flintlock hang-fire). */
const T = 0.03;
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.6, radiusTop: 0, height: 0.3, segments: 3 };

// Draw order: cloud shade (-2) under the lit cloud (-1); pan puff and haze at 0; burst lobes, tongue and grains at 1;
// the hot core on top (2).
const emitters: Emitter[] = [
  {
    // Cloud shade: the darker underside of the powder cloud, rolling forward off the mouth, swelling and climbing.
    id: 'cloud_shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [1.9, 2.15], speed: [0.1, 0.5], size: [1.0, 1.4], rotation: [-40, 40],
    bursts: [{ time: T + 0.01, count: 3 }, { time: T + 0.06, count: 2 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
    velocity: [0.9, 0.0, 0], gravity: -0.1, colorOverLifetime: [],
    noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.25, octaves: 2 },
    sizeOverLifetime: [[0, 0.35], [0.15, 0.85], [0.5, 1.25], [1, 1.55]], textureSheet: SHEET,
    render: { mode: 'stretched', stretch: 0.22, texture: PLUME, blend: 'alpha', intensity: 1, material: 'powder_shade', order: -2 },
  },
  {
    // Lit cloud: pale white-grey billows over the shade, a little faster and higher, varied size and turn, so the
    // cloud is one ragged mass with a lit top, not a row of balls.
    id: 'cloud', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [1.85, 2.2], speed: [0.1, 0.6], size: [0.8, 1.2], rotation: [-60, 60],
    bursts: [{ time: T + 0.01, count: 3 }, { time: T + 0.04, count: 2 }, { time: T + 0.09, count: 2 }], shape: { type: 'sphere', radius: 0.18 }, space: 'world',
    velocity: [1.2, 0.14, 0], gravity: -0.16, colorOverLifetime: [],
    noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.3], [0.15, 0.85], [0.5, 1.2], [1, 1.5]], textureSheet: SHEET,
    render: { mode: 'stretched', stretch: 0.2, texture: PLUME, blend: 'alpha', intensity: 1, material: 'powder', order: -1 },
  },
  {
    // Cloud front: smaller faster billows thrown out ahead, so the cloud is a long ragged bank along the shot.
    id: 'cloud_front', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [1.6, 1.9], speed: [0.1, 0.4], size: [0.95, 1.25], rotation: [-70, 70],
    bursts: [{ time: T + 0.02, count: 4 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [1.35, 0.1, 0], gravity: -0.12, colorOverLifetime: [],
    noise: { strength: 0.12, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.3], [0.15, 0.9], [0.5, 1.3], [1, 1.6]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'powder', order: -1 },
  },
  {
    // Priming pan: a small puff that pops up out of the lock behind the mouth a beat before the flash.
    id: 'pan', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [1.2, 1.4], speed: [0.05, 0.1], size: [0.35, 0.45], rotation: [-30, 30],
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.04 }, space: 'local',
    velocity: [-0.35, 0.55, 0], gravity: -0.1, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.6]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'powder', order: -1 },
  },
  {
    // Heat haze over the mouth.
    id: 'haze', phase: 'impact', ...at, ...once(T), space: 'world',
    lifetime: 0.6, size: 1.0, velocity: [0.5, 0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Flash: ragged lobes of the fireball atlas thrown forward along the bore and stretched by it, overlapping at
    // different sizes and turns; they flash dull orange and cool to brown soot as they slow into the cloud.
    id: 'flash', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.34, 0.4], speed: [0.1, 0.4], size: [1.9, 2.4], rotation: [0, 360],
    bursts: [{ time: T, count: 4 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [3.0, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 1.05]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'dirty_fire', order: 1 },
  },
  {
    // A second pair of smaller lobes a beat later, off axis up and down, so the burst front is lumpy and uneven.
    id: 'flash_b', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.3, 0.36], speed: [0.2, 0.6], size: [1.3, 1.7], rotation: [0, 360],
    bursts: [{ time: T + 0.012, count: 3 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [9, 0.15, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'dirty_fire', order: 1 },
  },
  {
    // Tongue: the hot flame jet out of the bore, a long tapering soft streak, two frames.
    id: 'tongue', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.1, 0.13], speed: [0.2, 0.6], size: [0.3, 0.4], bursts: [{ time: T, count: 3 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [12, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flame', order: 1 },
  },
  {
    // Fire: burning powder grains, a dense forward spray of mixed lengths, arcing down and skipping on the ground.
    id: 'embers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 48,
    lifetime: [0.35, 0.8], speed: [0.3, 1.3], size: [0.03, 0.05],
    bursts: [{ time: T, count: 20 }, { time: T + 0.03, count: 14 }, { time: T + 0.08, count: 10 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [3.6, 0.7, 0], gravity: 5.5,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.55]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Physical: a short jet of metal sparks from the ball scraping the bore.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 40,
    lifetime: [0.25, 0.55], speed: [0.3, 1.4], size: [0.045, 0.06],
    bursts: [{ time: T, count: 22 }, { time: T + 0.03, count: 14 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [5.0, 0.5, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Physical: grit and wad chips spat out ahead, arcing down, bouncing once and settling.
    id: 'chips', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.7, 1.0], speed: [0.4, 1.4], size: [0.05, 0.09], bursts: [{ time: T + 0.01, count: 10 }], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [2.4, 1.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Core: the white-hot heart at the mouth, the brightest value, gone over two frames.
    id: 'core', phase: 'impact', ...at, ...once(T + 0.01), space: 'local',
    lifetime: 0.08, size: 0.2, velocity: [3, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/musket',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.3,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'dissipation', start: 0.2, end: 2.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  // The atlases are white: their brightness picks a powder-smoke or dirty-fire ramp; element hue comes from the
  // particle colour multiplied over it.
  materials: {
    powder: { nodes: [
      { node: 'flipbook', blend: true }, { node: 'noise', scale: 1.4, scroll: [0.05, 0.08], octaves: 3, seed: 21 },
      { node: 'ramp', input: 'luma', gradient: POWDER },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.35, edgeColor: '#b4afa8' },
      { node: 'soft', distance: 0.3 },
    ] },
    powder_shade: { nodes: [
      { node: 'flipbook', blend: true }, { node: 'noise', scale: 1.2, scroll: [0.05, 0.06], octaves: 3, seed: 23 },
      { node: 'ramp', input: 'luma', gradient: POWDER_SHADE },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.35, edgeColor: '#77726b' },
      { node: 'soft', distance: 0.3 },
    ] },
    dirty_fire: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DIRTY_FIRE }, { node: 'soft', distance: 0.3 }] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.4] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.3], octaves: 2, seed: 9 },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.2], [0.4, 0.7], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.022, frequency: 20, seconds: 0.12 }] },
});
