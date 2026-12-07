// muzzle/grenade_launcher, realistic (basic; physical): the low THUMP of a grenade launcher at the barrel, pointing at
// `to`. No long tongue: for one or two frames a squat burst sits at the mouth, a hot pale-yellow core inside a ragged,
// dusty flash (the fireball atlas on a pale dust-flash ramp) squeezed out more up and down than forward, so it is wider
// than long; two short gas jets of tan dust spurt up and down out of the mouth. Then the hero: a fat, irregular smoke
// puff (smoke plume atlas, several overlapping lumps of varied size and turn over a darker shade layer, so it reads on
// light ground) is pushed forward off the barrel, rolls on, swells, climbs a little and thins out last. A few short
// metal sparks spit ahead and fall, and a few wad and grit chips arc out, bounce once and settle. Heat haze at the mouth.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const SHEET = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

/** Burst brightness -> a pale dusty flash: tan dust, dull amber, pale yellow, near white (no saturated fire). */
const DUST_FLASH: Gradient = g([[0, '#6a5a4a', 1], [0.2, '#8e7254', 1], [0.4, '#c09058', 1], [0.6, '#e4b87a', 1],
  [0.8, '#f8e0b0', 1], [1, '#fff8ea', 1]]);
/** Plume brightness -> warm grey propellant smoke; the shade layer is darker so the puff keeps an edge on light ground. */
const SMOKE: Gradient = g([[0, '#66615b', 1], [0.5, '#958e86', 1], [1, '#c6bfb5', 1]]);
const SMOKE_SHADE: Gradient = g([[0, '#423d38', 1], [0.5, '#5a544e', 1], [1, '#7a736b', 1]]);

const look = (p: Palette): Record<string, Gradient> => {
  const tint = '#f0e8dc';
  const lit = '#ffe2bc';
  return {
    puff_shade: g([[0, lit, 0], [0.05, tint, 0.72], [0.4, tint, 0.55], [0.75, tint, 0.25], [1, tint, 0]]),
    puff: g([[0, lit, 0], [0.04, lit, 0.8], [0.14, tint, 0.7], [0.45, tint, 0.48], [0.8, tint, 0.16], [1, tint, 0]]),
    vents: g([[0, lit, 0], [0.06, lit, 0.7], [0.25, tint, 0.55], [0.6, tint, 0.3], [1, tint, 0]]),
    haze: g([[0, '#ffffff', 0], [0.12, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    // The burst atlas carries its own colour (ramp); this only fades it before its dark frames grow into a disc.
    burst: g([[0, '#ffffff', 1], [0.25, '#ffffff', 0.95], [0.36, '#f0e6da', 0.3], [0.46, '#f0e6da', 0]]),
    core: g([[0, '#ffffff', 1], [0.35, p[4], 0.9], [1, p[3], 0]]),
    sparks: g([[0, '#fffaf0', 1], [0.12, p[3], 1], [0.35, '#d88a3a', 1], [0.65, '#9a5424', 1], [1, '#5a3a24', 0]]),
    chips: g([[0, '#5e5044', 1], [0.85, '#463a30', 1], [1, '#463a30', 0]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const l = look(p);
  l.burst_up = l.burst!;
  l.burst_dn = l.burst!;
  return [k, l];
}));
const BASE = ELEMENTS.physical!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** The shot (the rendered peak frame sits ~3 frames after). */
const T = 0.0;
/** Grit chip: a small flat three-sided shard. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.6, radiusTop: 0, height: 0.3, segments: 3 };

/** One squat burst lobe of the flash: thrown out at `v`, a beat after the shot. */
const lobe = (id: string, v: [number, number], size: [number, number], dt: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
  lifetime: [0.26, 0.32], speed: [0.05, 0.2], size, rotation: [0, 360], bursts: [{ time: T + dt, count: 2 }],
  shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [v[0], v[1], 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.65], [0.15, 1], [1, 1.05]], textureSheet: SHEET,
  render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'dust_flash', order: 1 },
});

// Draw order: the puff shade (-2) under the lit puff and vents (-1); haze at 0; burst lobes, sparks and chips at 1; the
// hot core on top (2).
const emitters: Emitter[] = [
  {
    // Puff shade: the darker body of the fat puff, pushed forward off the barrel, swelling and slowing.
    id: 'puff_shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [1.3, 1.5], speed: [0.1, 0.45], size: [1.25, 1.55], rotation: [-50, 50],
    bursts: [{ time: T + 0.01, count: 2 }, { time: T + 0.04, count: 2 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [1.25, 0.0, 0], gravity: -0.2, colorOverLifetime: [],
    noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.35], [0.1, 0.85], [0.5, 1.2], [1, 1.4]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke_shade', order: -2 },
  },
  {
    // Puff: lit lumps over the shade at mixed speeds and turns, so the puff is one fat irregular mass, not a ball.
    id: 'puff', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 7,
    lifetime: [1.25, 1.45], speed: [0.15, 0.6], size: [0.95, 1.3], rotation: [-70, 70],
    bursts: [{ time: T + 0.01, count: 3 }, { time: T + 0.03, count: 2 }, { time: T + 0.06, count: 2 }], shape: { type: 'sphere', radius: 0.22 }, space: 'world',
    velocity: [1.6, 0.08, 0], gravity: -0.3, colorOverLifetime: [],
    noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.35], [0.1, 0.85], [0.5, 1.2], [1, 1.4]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
  },
  {
    // Vents: two short spurts of tan gas squeezed up and down out of the mouth, drifting and thinning.
    id: 'vents', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.7, 0.9], speed: [0.5, 0.8], size: [0.6, 0.8], rotation: [-40, 40],
    bursts: [{ time: T + 0.01, count: 4 }], shape: { type: 'circle', radius: 0.05 }, space: 'local',
    velocity: [1.1, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.5]], textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
  },
  {
    // Heat haze at the mouth.
    id: 'haze', phase: 'impact', ...at, ...once(T), space: 'world',
    lifetime: 0.5, size: 1.2, velocity: [0.6, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // The squat flash: a central lobe barely moving forward, two squeezed up and down, so it is wider than long.
  lobe('burst', [2.2, 0], [1.4, 1.7], 0),
  lobe('burst_up', [1.6, 6.5], [1.2, 1.45], 0),
  lobe('burst_dn', [1.6, -5.8], [1.1, 1.35], 0.004),
  {
    // Sparks: a few short metal sparks spat ahead, arcing down.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.25, 0.45], speed: [0.3, 1.2], size: [0.04, 0.055], bursts: [{ time: T, count: 12 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [3.6, 0.5, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Chips: wad and grit chips tossed out ahead, arcing down, bouncing once and settling.
    id: 'chips', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.7, 1.0], speed: [0.4, 1.2], size: [0.06, 0.1], bursts: [{ time: T + 0.01, count: 6 }], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [2.2, 1.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Core: the hot heart of the thump at the mouth, squat (barely stretched), the brightest value, two frames.
    id: 'core', phase: 'impact', ...at, ...once(T + 0.01), space: 'local',
    lifetime: 0.1, size: 0.5, velocity: [4, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/grenade_launcher',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.13 },
    { name: 'dissipation', start: 0.13, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  // The atlases are white: their brightness picks a dust-flash or smoke ramp; the particle colour only fades it.
  materials: {
    smoke: { nodes: [
      { node: 'flipbook', blend: true }, { node: 'noise', scale: 1.3, scroll: [0.05, 0.08], octaves: 3, seed: 41 },
      { node: 'ramp', input: 'luma', gradient: SMOKE },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.35, edgeColor: '#a39c92' },
      { node: 'soft', distance: 0.3 },
    ] },
    smoke_shade: { nodes: [
      { node: 'flipbook', blend: true }, { node: 'noise', scale: 1.1, scroll: [0.05, 0.06], octaves: 3, seed: 43 },
      { node: 'ramp', input: 'luma', gradient: SMOKE_SHADE },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.35, edgeColor: '#6a635c' },
      { node: 'soft', distance: 0.3 },
    ] },
    dust_flash: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_FLASH }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.0], [0.4, 0.6], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 18, seconds: 0.12 }] },
});
