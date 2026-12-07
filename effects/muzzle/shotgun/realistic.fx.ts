// muzzle/shotgun, realistic (basic, physical): the firing blast of a shotgun at the barrel, pointing at `to`. The
// silhouette is WIDE and short (wider than long). Layers:
// - core: a white-hot slit at the mouth, stretched along the bore, the brightest value for one frame, gone over three;
// - blast: a fan of short, ragged flash tongues splayed wide (about +-75 degrees) and only a little forward, white-yellow
//   at birth, cooling to dull amber and dust in two or three frames (noise-eroded cloud material, no round petals);
// - pellets: a dense spray of hot metal sparks in a narrow cone forward, mixed lengths, with darker warm tails so they hold
//   on a light background, dropping under gravity and skipping on the ground;
// - wad: two dark angular chips (the wad and a card) tumbling out ahead, arcing down, bouncing once;
// - smoke: a thick, irregular powder cloud: a darker eroded shade mass blown out first, then a dozen overlapping
//   procedural plume flipbooks (textures/procedural/smoke_plume.png on a warm-grey luma ramp) fading in over it, so it
//   reads as one mass; it drifts forward, climbs, turbulates and thins out over about two seconds;
// - haze: a subtle heat-shimmer quad over the mouth.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> warm powder-smoke greys (low saturation, darker than the flash, holds on light ground). */
const POWDER: Gradient = g([[0, '#3a342e', 1], [0.35, '#554c44', 1], [0.7, '#7a7066', 1], [1, '#9e948a', 1]]);
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const SHEET = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };
/** Chip mesh: a small flat three-sided wedge. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.7, radiusTop: 0, height: 0.35, segments: 3 };

/** Blast tongues: angle (deg from the bore), speed, size. Uneven on purpose so the fan is ragged, not a symmetric crown. */
const TONGUES: [deg: number, v: number, size: number][] = [
  [-72, 5.8, 0.42], [-50, 6.4, 0.5], [-27, 5.4, 0.5], [-7, 4.6, 0.52], [13, 4.9, 0.5], [35, 6.2, 0.5], [55, 6.6, 0.46], [76, 5.2, 0.4],
];
const tongue = ([deg, v, size]: (typeof TONGUES)[number], i: number): Emitter => {
  const r = (deg * Math.PI) / 180;
  return {
    id: `blast${i}`, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.15, 0.19], speed: [0.2, 0.9], size: [size * 0.75, size], rotation: [0, 360],
    bursts: [{ time: 0, count: 2 }, { time: 0.02, count: 1 }], shape: { type: 'sphere', radius: 0.04 }, space: 'local',
    velocity: [v * Math.cos(r) + 0.5, v * Math.sin(r), 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.25, material: 'flash', order: 1 },
  };
};

const BLAST: Gradient = g([[0, P[4], 1], [0.25, '#ffd88a', 1], [0.55, '#d8954e', 0.85], [0.8, '#8a6a50', 0.4], [1, '#5a4c40', 0]]);

const emitters: Emitter[] = [
  {
    // Smoke shade: the darker eroded body of the cloud under the plume flipbooks, so it reads on a light background.
    id: 'smoke_shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [1.5, 1.9], speed: [0.1, 0.4], size: [0.75, 1.05], rotation: [0, 360],
    bursts: [{ time: 0.005, count: 6 }, { time: 0.03, count: 4 }], shape: { type: 'sphere', radius: 0.22 }, space: 'world',
    velocity: [0.75, 0.12, 0], gravity: -0.25, noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: g([[0, '#5a4e44', 0], [0.03, '#4e443c', 0.62], [0.4, '#4a4039', 0.36], [0.75, '#463d36', 0.14], [1, '#463d36', 0]]),
    sizeOverLifetime: [[0, 0.45], [0.12, 0.9], [1, 1.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Smoke: many overlapping plume flipbooks pushed out along the bore, varied size, turn and speed, fading in over the
    // first frames so the shade binds them into one irregular mass; each plays its whole clip once and thins out.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [1.6, 2.0], speed: [0.1, 0.5], size: [0.9, 1.35], rotation: [0, 360],
    bursts: [{ time: 0.01, count: 5 }, { time: 0.03, count: 4 }, { time: 0.06, count: 3 }],
    shape: { type: 'sphere', radius: 0.32 }, space: 'world', velocity: [0.75, 0.15, 0], gravity: -0.3,
    noise: { strength: 0.2, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: white([[0, 0], [0.1, 0], [0.24, 0.72], [0.5, 0.64], [0.85, 0.3], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.35]],
    textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // Heat haze over the mouth.
    id: 'haze', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.45, size: 1.1, shape: { type: 'point' }, space: 'world', velocity: [0.6, 0.3, 0],
    colorOverLifetime: white([[0, 0], [0.15, 0.8], [1, 0]]), sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Wad: two dark angular chips tumbling out ahead, arcing down, bouncing once and dying.
    id: 'wad', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.7, 0.9], speed: [0.3, 0.8], size: [0.08, 0.12], bursts: [{ time: 0.01, count: 2 }],
    rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
    velocity: [3.4, 1.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.5 },
    colorOverLifetime: g([[0, '#6e5a4a', 1], [0.85, '#4a3c30', 1], [1, '#4a3c30', 0]]),
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pellets: a dense spray of hot metal sparks in a narrow cone, mixed lengths, darker warm tails, dropping.
    id: 'pellets', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 80,
    lifetime: [0.2, 0.42], speed: [0.3, 1.6], size: [0.022, 0.04],
    bursts: [{ time: 0, count: 40 }, { time: 0.02, count: 22 }, { time: 0.05, count: 12 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [6, 0.3, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: g([[0, P[4], 1], [0.15, P[3], 1], [0.5, P[2], 1], [0.8, '#8a4a20', 0.9], [1, '#5a3018', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, order: 1 },
  },
  ...TONGUES.map(tongue),
  {
    // Glow: a low additive bloom behind the fan, one beat.
    id: 'glow', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.16, size: 1.2, shape: { type: 'point' }, space: 'local', velocity: [2, 0, 0],
    colorOverLifetime: g([[0, P[3], 0.25], [1, P[2], 0]]), sizeOverLifetime: [[0, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 1 },
  },
  {
    // Core: the white-hot slit at the mouth, brightest for one frame.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.15, size: 0.26, shape: { type: 'point' }, space: 'local', velocity: [3.5, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.55, P[4], 0.95], [0.8, P[3], 0.6], [1, P[2], 0]]), sizeOverLifetime: [[0, 1], [0.3, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/shotgun',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: Object.fromEntries(TONGUES.map((_, i) => [`blast${i}`, BLAST])) },
  },
  materials: {
    // Flash tongues: a soft blob with warped, noise-eroded edges, so each tongue is ragged.
    flash: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.2, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.6, scroll: [0.3, 0], octaves: 2, seed: 7 },
      { node: 'dissolve', from: 0.05, to: 0.35, edge: 0.2, edgeColor: '#c8874a' },
    ] },
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.8, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.05], octaves: 2, seed: 11 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.25, edgeColor: '#5a5048' },
      { node: 'soft', distance: 0.3 },
    ] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: POWDER }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: e.colorOverLifetime.length ? e.colorOverLifetime : BLAST })),
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.4], [0.5, 0.7], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 25, seconds: 0.08 }] },
});
