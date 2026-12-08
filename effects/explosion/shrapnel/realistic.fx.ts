// explosion/shrapnel, realistic (damage; physical): a fragmentation charge goes off on the ground. The read is the
// spray, not the fire. Anticipation: a hot pinpoint glint on the ground for a few frames. Peak: a white-hot flash of a
// ragged small core (one or two frames), a short fireball (big lumpy lobes plus torn stretched sheets of the procedural
// volumetric clip textures/procedural/fireball_burst.png kept white, its brightness mapped to a desaturated blackbody
// ramp) that holds hot for about half a second. The spray: a hard burst of fast metal sparks in five uneven jets (one
// skimming low along the ground), white-hot when flung, cooling through orange to a dark rust body so they read on a
// light ground too, arcing down and skipping; dark faceted steel fragments (a small cone mesh) that tumble out, arc
// under gravity, bounce, settle, then shrink and fade; Residue: low tan-brown
// dust rolling out along the ground, a grey-brown smoke and dust
// column (textures/procedural/smoke_plume.png, pre-lit, mapped to mid-dark soot) that rises, shears downwind and
// outlives the rest by seconds, one subtle heat-haze quad, and a soft scorch that stays. No rings, no star.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const PHYS: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Fireball brightness -> desaturated blackbody: soot shell, red-brown, dull orange, pale yellow, white-hot core. */
const BLACKBODY: Gradient = g([[0, '#2e2622', 1], [0.05, '#4a2c22', 1], [0.1, '#8a4426', 1], [0.16, '#d88a48', 1], [0.24, '#f4c888', 1], [0.36, '#fff0d4', 1], [0.5, '#ffffff', 1]]);
/** Plume brightness -> grey-brown soot and dust: shaded undersides dark, lit tops mid-grey (never near white). */
const SOOT: Gradient = g([[0, '#221e1b', 1], [0.35, '#2e2926', 1], [0.7, '#3e3834', 1], [1, '#58504a', 1]]);
/** Fragment mesh: a small flat-ish faceted cone, so each piece shows hard facets and turns a different face. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.35, segments: 4 };

const T_IMPACT = 0.1;
const T_HOLD = 0.45;
const T_LINGER = 1.1;
const T_DISS = 2.6;
const END = 3.8;

const p = PHYS;
const GRADS: Record<string, Gradient> = {
  glint: g([[0, '#ffffff', 0], [0.3, p[4], 0.9], [1, '#ffffff', 1]]),
  scorch: g([[0, '#1a1613', 0], [0.02, '#1a1613', 0.8], [0.85, '#1a1613', 0.65], [1, '#1a1613', 0]]),
  // Smoke and dust: the material ramps on the flipbook; alpha only sets density, fading smoothly.
  // Tinted below white so the soot stays mid-dark on the dark sheet (the fireball stays clearly brightest).
  smoke: g([[0, '#bab4ae', 0], [0.15, '#bab4ae', 0.72], [0.5, '#bab4ae', 0.64], [0.75, '#bab4ae', 0.3], [1, '#bab4ae', 0]]),
  kick: g([[0, '#8a7660', 0], [0.06, '#7a6854', 0.75], [0.5, '#5e5246', 0.5], [1, '#5a524c', 0]]),
  haze: w([[0, 0], [0.2, 1], [1, 0]]),
  // Little fire: hot for a few frames, then the clip's soot shell fades out under the smoke.
  fireball: w([[0, 1], [0.3, 0.9], [0.5, 0.3], [0.7, 0]]),
  // The fireball body (meteor lobes): holds hot for about half a second, then hands over to the smoke.
  lobes: w([[0, 1], [0.32, 1], [0.5, 0.4], [0.64, 0]]),
  flash: g([[0, '#ffffff', 1], [0.35, p[4], 0.85], [1, p[3], 0]]),
  // Metal sparks: white-hot, then orange, cooling to a dark rust body (reads on the light sheet).
  sparks: g([[0, '#ffffff', 1], [0.06, '#ffdc98', 1], [0.2, '#e8842e', 1], [0.45, '#a8461a', 1], [0.8, '#5e260c', 0.95], [1, '#401a08', 0]]),
  // The white-yellow heart inside the fireball sheets, cooling to orange and gone before the sheets.
  heart: g([[0, '#ffffff', 1], [0.35, '#fff2cc', 1], [0.7, '#ffc060', 0.8], [1, '#d06a20', 0]]),
  // Steel fragments: a brief hot glow on the edge, then dark lit steel; fade only at the very end (after landing).
  fragments: g([[0, '#d89a60', 1], [0.06, '#6a5a50', 1], [0.2, '#4a4440', 1], [0.85, '#3e3a37', 1], [1, '#3e3a37', 0]]),
};
const withJets = (l: Record<string, Gradient>) => ({ ...l, ...Object.fromEntries(['sparks_b', 'sparks_c', 'sparks_d', 'sparks_e'].map((id) => [id, l.sparks!])) });
const ALLGRADS = withJets(GRADS);

const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** A jet of fast metal sparks flung from the blast, arcing down and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
});
/** The smoke and dust column: the pre-lit plume clip rising out of the blast and shearing downwind (+x). */
const column: Emitter = {
  id: 'smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
  bursts: [{ time: 0.12, count: 4 }, { time: 0.3, count: 3 }, { time: 0.5, count: 3 }, { time: 0.75, count: 2 }],
  lifetime: [2.6, 3.0], speed: [0.05, 0.18], size: [1.2, 1.6], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.3 },
  space: 'world', velocity: [0.15, 0.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
};

const emitters: Emitter[] = [
  // ---- residue under everything ----
  {
    id: 'scorch', phase: 'impact', anchor: 'target', ...one(0.02), lifetime: END - T_IMPACT - 0.05, size: 1.5, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.04, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  column,
  {
    // Ground dust: ragged sheets kicked out low and sideways, stretched along their throw, eroded, settling and thinning.
    id: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16, bursts: [{ time: 0.01, count: 9 }, { time: 0.07, count: 5 }],
    lifetime: [1.1, 1.5], speed: [0.6, 1.3], size: [0.35, 0.6], shape: { type: 'circle', radius: 0.12 },
    space: 'world', velocity: [0, 0.18, 0], noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  },
  {
    // Heat haze: one large subtle quad over the blast.
    id: 'haze', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.9, size: 1.6, shape: { type: 'point' }, space: 'world',
    velocity: [0.05, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // The small fireball: two lobes and a third a beat later, lumpy, burning out fast into the smoke.
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    bursts: [{ time: 0, count: 5 }, { time: 0.04, count: 3 }],
    lifetime: [0.8, 1.1], speed: [0.6, 1.4], size: [0.45, 0.8], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0.05, 0.45, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'stretched', stretch: 0.28, texture: BURST, blend: 'alpha', intensity: 1.15, material: 'burst', order: 0 },
  },
  {
    // The fireball body: two big lumpy lobes of the clip and a third boiling up a beat later (as in sky_strike/meteor).
    id: 'lobes', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    bursts: [{ time: 0, count: 2 }, { time: 0.1, count: 1 }],
    lifetime: [1.4, 1.6], speed: [0, 0.08], size: [1.35, 1.6], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0.05, 0.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 0 },
  },
  {
    // Hot heart: a few warped white-yellow blobs inside the sheets, so the fire has a hot core, not a flat orange blob.
    id: 'heart', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.01, count: 3 }],
    lifetime: [0.6, 0.8], speed: [0.1, 0.3], size: [0.4, 0.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    velocity: [0.05, 0.45, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'glow', order: 0 },
  },
  // ---- the spray ----
  jet('sparks', 34, [2.1, 2.0, 0.4], [1.5, 3.2], [0.45, 0.7], [0.045, 0.065]),
  jet('sparks_b', 26, [-2.3, 2.4, -0.5], [1.3, 3.0], [0.45, 0.7], [0.042, 0.06]),
  jet('sparks_c', 18, [0.5, 3.8, 0.8], [1.0, 2.6], [0.4, 0.65], [0.04, 0.055]),
  jet('sparks_d', 16, [2.6, 0.6, -0.6], [1.0, 2.4], [0.4, 0.7], [0.04, 0.055]),
  jet('sparks_e', 12, [-1.2, 1.6, 1.6], [1.0, 2.6], [0.4, 0.7], [0.038, 0.05]),
  {
    // Dark faceted steel fragments flung out, tumbling, arcing down, bouncing, settling, then shrinking and fading.
    id: 'fragments', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22, bursts: [{ time: 0.005, count: 20 }],
    lifetime: [1.4, 1.9], speed: [1.6, 3.4], size: [0.06, 0.11], rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0.2, 2.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.15 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.95], [1, 0.2]],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- flash on top ----
  {
    // Anticipation: a hot pinpoint glint on the ground, swelling for a few frames.
    id: 'glint', phase: 'anticipation', anchor: 'target', ...one(0), lifetime: T_IMPACT, size: 0.18, shape: { type: 'point' },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, material: 'glow', order: 2 },
  },
  {
    // A small white-hot core, gone in two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.08, size: 0.75, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, material: 'glow', order: 2 },
  },
];

export default defineEffect({
  id: 'explosion/shrapnel',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: ALLGRADS } },
  materials: {
    // Tintable cloud (the scorch): a soft blob with warped, noise-eroded edges.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.12, scale: 0.9, scroll: [0, 0] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.02], octaves: 3, seed: 13 },
      { node: 'soft', distance: 0.4 },
    ] },
    // Hot glows (glint, flash, heart): warped and ragged, no erosion.
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.4 }] },
    // Ground dust sheets: warped soft quads, noise-eroded so their edges tear as they thin.
    dust: { nodes: [
      { node: 'distortion', strength: 0.26, scale: 1.1, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.9, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0.05, to: 0.4, edge: 0.3, edgeColor: '#4a3e34' },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.006, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ALLGRADS[e.id]! })),
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffd2a0', intensity: [[0, 5], [0.3, 1.6], [1, 0]], range: 4 }],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.2 }] },
});
