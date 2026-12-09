// smoke_cloud/signal, realistic (fire, neutral; basic): a signal canister on the ground pours a thick coloured column.
// A small olive canister stands on the ground with a lit rim. Its cap pops off with a short hiss of sparks, arcs up
// under gravity, lands beside it and lies there. A hot flare burns at the nozzle (fire: a small blackbody flame from
// the generated fire loop, textures/flipbooks/k6lite/fire_torch_a_s702.png; neutral: a hissing jet of clean sparks)
// and feeds the hero: a column of the pre-lit procedural smoke columns (textures/procedural/smoke_column_a.png and
// _b.png, mixed across sprites, each plays its clip once over its life: lobed body, lit tops, shaded undersides),
// their brightness mapped to a muted signal-red (fire) or slate-grey (neutral) ramp. The sprites shoot out of the
// nozzle, slow as they climb, swell and lean downwind, so the column shears into a drifting bank. A heat haze
// shimmers over the flare; a soot stain marks the ground. The tin draws over the feet of the flame, sparks and smoke.
// The flare dies first, the pour stops, the column keeps rolling up and thins out over the last seconds.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const flat = (color: string, a = 1): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

const COL_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COL_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;

/** Column brightness -> signal red as a value ramp: near-black maroon-brown cores and undersides, deep brown-red,
 * brick body, warm light tops (the lit side carries most of the hue; low saturation overall). */
const RED_SMOKE: Gradient = g([[0, '#261009', 1], [0.25, '#401a10', 1], [0.5, '#5e281a', 1], [0.72, '#96482e', 1], [0.88, '#c47a56', 1], [1, '#dca282', 1]]);
/** Column brightness -> slate signal smoke: dark blue-grey undersides, mid slate body, light grey tops (never white). */
const GREY_SMOKE: Gradient = g([[0, '#1a1c20', 1], [0.35, '#363940', 1], [0.7, '#5c6068', 1], [1, '#80848c', 1]]);
/** Flame brightness -> desaturated blackbody: soot edge, deep red, orange, pale yellow, white-yellow core. */
const BLACKBODY: Gradient = g([[0, '#2a1a14', 1], [0.12, '#5a2412', 1], [0.28, '#b0501e', 1], [0.45, '#e8923e', 1], [0.62, '#ffd08a', 1], [0.8, '#fff4dc', 1]]);

// Timing (s).
const T_POP = 0.3;
const T_POUR_END = 3.8;
/** After the full pour the canister sputters on: thinner, weaker puffs until T_TAPER_END. */
const T_TAPER_END = 4.8;
const END = 6.6;

/** Canister: an open olive tin standing on the ground (cone mesh: side surface along +Y from the ground). */
const CAN = { procedural: 'cone' as const, radiusBottom: 0.075, radiusTop: 0.07, height: 0.24, segments: 10 };
const CAN_RIM = { ...CAN, radiusBottom: 0.078, radiusTop: 0.073, height: 0.245 };
const CAP = { procedural: 'cone' as const, radiusBottom: 0.08, radiusTop: 0.02, height: 0.06, segments: 10 };
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` is wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const SHEET = { cols: 8, rows: 8, frames: 52, mode: 'lifetime' as const, cycles: 1 };

const look = (el: 'fire' | 'neutral'): Record<string, Gradient> => {
  const fire = el === 'fire';
  // Column alpha: in fast, dense while it climbs, thinning out; zero before the clip's last frame.
  const col = w([[0, 0], [0.04, 0], [0.12, 0.92], [0.5, 0.9], [0.72, 0.72], [0.88, 0], [1, 0]]);
  // Taper: the sputtering end of the pour, thinner and weaker, thinning into wisps.
  // Spill: thin smoke pooling and rolling out low along the ground round the tin.
  const spill = w([[0, 0], [0.18, 0.5], [0.55, 0.36], [0.92, 0], [1, 0]]);
  const tail = w([[0, 0], [0.04, 0], [0.11, 0.65], [0.5, 0.5], [0.72, 0.3], [0.88, 0], [1, 0]]);
  return {
    stain: g([[0, '#161210', 0], [0.06, '#161210', fire ? 0.6 : 0.4], [0.85, '#1a1614', fire ? 0.55 : 0.35], [1, '#1a1614', 0]]),
    can: g([[0, '#4c5242', 1], [0.94, '#4c5242', 1], [1, '#4c5242', 0]]),
    can_rim: fire
      ? g([[0, '#6a5a44', 0.5], [0.06, '#d07a3a', 0.8], [0.5, '#c06a30', 0.7], [0.55, '#8a6a4a', 0.45], [0.94, '#7a6a56', 0.4], [1, '#7a6a56', 0]])
      : g([[0, '#7a8288', 0.5], [0.06, '#c8d0d8', 0.75], [0.5, '#b0b8c0', 0.65], [0.55, '#8a9298', 0.45], [0.94, '#808890', 0.4], [1, '#808890', 0]]),
    cap: g([[0, '#7a806a', 1], [0.95, '#646a56', 1], [1, '#646a56', 0]]),
    col_ra: only(fire, col),
    col_rb: only(fire, col),
    col_ga: only(!fire, col),
    col_gb: only(!fire, col),
    tail_ra: only(fire, tail),
    tail_rb: only(fire, tail),
    tail_ga: only(!fire, tail),
    tail_gb: only(!fire, tail),
    core: fire
      ? g([[0, '#fff8e8', 0], [0.55, '#fff8e8', 0], [0.62, '#fff8e8', 1], [0.8, '#ffd890', 0.9], [1, '#e8903e', 0]])
      : g([[0, '#ffffff', 0], [0.55, '#ffffff', 0], [0.62, '#ffffff', 1], [0.8, '#e8ecf4', 0.9], [1, '#a8b0bc', 0]]),
    flame: only(fire, w([[0, 0], [0.25, 0], [0.35, 0.95], [0.7, 0.85], [1, 0]])),
    // Sparks stay hidden until they clear the rim: a stretched streak trails behind its head, so at birth it reached
    // down into the ground under the tin.
    sparks: fire
      ? g([[0, '#fff2c8', 0], [0.14, '#fff2c8', 0], [0.2, '#ffd890', 1], [0.35, '#ffb23a', 1], [0.65, '#c0461a', 0.95], [1, '#5a1a0c', 0]])
      : g([[0, '#ffffff', 0], [0.14, '#ffffff', 0], [0.2, '#ffffff', 1], [0.4, '#dcdce0', 1], [0.7, '#7a7a84', 0.9], [1, '#3a3a40', 0]]),
    spill_rl: only(fire, spill),
    spill_rr: only(fire, spill),
    spill_gl: only(!fire, spill),
    spill_gr: only(!fire, spill),
    haze: w([[0, 0], [0.15, 0.8], [0.8, 0.7], [1, 0]]),
  };
};
const ELEMENTS = { fire: look('fire'), neutral: look('neutral') };

/** The column: pre-lit smoke columns shot out of the nozzle, slowing as they climb, swelling and leaning downwind. */
const column = (id: string, tex: typeof COL_A, material: string, rate: number, gush: number, t0: number): Emitter => ({
  id, phase: 'hold', anchor: 'source', loop: true, maxParticles: 16,
  lifetime: [2.8, 3.3], speed: [0.03, 0.1], size: [1.05, 1.3], rate, bursts: [{ time: t0, count: gush }], rotation: [-8, 8],
  shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0.22, 0.85, 0.02], gravity: 0.12,
  noise: { strength: 0.08, frequency: 0.5, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.5, 1.05], [1, 1.3]],
  textureSheet: SHEET,
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** Taper: the same columns, thinner and smaller, at a low rate after the full pour, so the plume thins into wisps and
 * stays rooted to the tin instead of detaching as one blob. Same texture, material and order: batches with the column. */
const tail = (id: string, tex: typeof COL_A, material: string, rate: number): Emitter => ({
  ...column(id, tex, material, rate, 1, 0.1), phase: 'linger', maxParticles: 10, lifetime: [2.4, 2.8], size: [0.75, 1.0],
  velocity: [0.24, 0.95, 0.02], noise: { strength: 0.14, frequency: 0.6, scrollSpeed: 0.4, octaves: 2 },
});
/** Spill: low plume puffs rolling out along the ground to one side of the tin (dir -1 or 1), stretched along their
 * sideways drift so they stay flat and low, lifting a little and thinning out. */
const spill = (id: string, material: string, dir: number): Emitter => ({
  id, phase: 'hold', anchor: 'source', loop: true, maxParticles: 6,
  lifetime: [1.3, 1.6], speed: 0, size: [0.36, 0.46], rate: 1.7, bursts: [{ time: 0.1, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [dir * 0.4, 0.3, dir * 0.08], gravity: 0.3, rotation: [-8, 8],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.5, 1.1], [1, 1.5]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'stretched', stretch: 0.6, texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
const emitters: Emitter[] = [
  {
    // Soot stain: the ground darkens round the canister where the flare drips and scorches (noise-eroded, no disc).
    id: 'stain', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: END - 0.02, size: 0.75, bursts: [{ time: 0, count: 1 }], rotation: [0, 360], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.15, 0.7], [0.6, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -2 },
  },
  spill('spill_rl', 'red_spill', -1),
  spill('spill_rr', 'red_spill', 1),
  spill('spill_gl', 'grey_spill', -1),
  spill('spill_gr', 'grey_spill', 1),
  // Column, back to front: a and b sprites mixed (each element has its own ramp).
  column('col_ra', COL_A, 'red', 2.6, 1, 0),
  column('col_ga', COL_A, 'grey', 2.6, 1, 0),
  column('col_rb', COL_B, 'red', 2.4, 1, 0.12),
  column('col_gb', COL_B, 'grey', 2.4, 1, 0.12),
  tail('tail_ra', COL_A, 'red', 2.0),
  tail('tail_ga', COL_A, 'grey', 2.0),
  tail('tail_rb', COL_B, 'red', 1.7),
  tail('tail_gb', COL_B, 'grey', 1.7),
  {
    // Flare (fire): small flames of the fire loop licking up out of the nozzle, copies of different size and frame.
    id: 'flame', phase: 'hold', anchor: 'source', loop: true, maxParticles: 12,
    lifetime: [0.35, 0.55], speed: 0, size: [0.16, 0.24], rate: 14, bursts: [{ time: 0, count: 3 }], rotation: [-8, 8],
    shape: { type: 'point' }, space: 'world', velocity: [0.05, 0.9, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.7]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 28.981, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'flame' },
  },
  {
    // Sparks: a hiss off the pop and a thin jet out of the nozzle while it pours, arcing over and falling.
    id: 'sparks', phase: 'hold', anchor: 'source', loop: true, maxParticles: 40,
    lifetime: [0.4, 0.7], speed: [0.2, 0.6], size: [0.05, 0.08], rate: 22, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [0.2, 2.3, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'spark', blend: 'alpha', intensity: 1.3 },
  },
  {
    // Flare core: the burning composition at the nozzle, a small sputtering near-white point. Each sprite is shot up out
    // of the tin and only shows over its last part, so it flickers just above the rim, never inside the tin.
    id: 'core', phase: 'hold', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.12, 0.16], speed: 0, size: [0.09, 0.15], rate: 60, bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [0.03, 2.0, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
  },
  {
    // Canister: olive tin, on screen from the first frame to the last.
    id: 'can', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: END - 0.02, size: 1, bursts: [{ time: 0, count: 1 }], rotation3d: [0, 0, 0], shape: { type: 'point' }, space: 'local',
    textureSheet: FLAT, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: CAN, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Lit rim: a fresnel shell a hair over the tin, brightened by the flare while it burns.
    id: 'can_rim', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: END - 0.02, size: 1, bursts: [{ time: 0, count: 1 }], rotation3d: [0, 0, 0], shape: { type: 'point' }, space: 'local',
    textureSheet: FLAT, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: CAN_RIM, texture: 'disc', blend: 'additive', intensity: 1, cull: 'back', material: 'rim' },
  },
  {
    // Cap: pops off the nozzle, arcs up and over under gravity, lands beside the tin and lies there.
    id: 'cap', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: END - T_POP - 0.05, size: 1, bursts: [{ time: T_POP, count: 1 }], rotation3d: [[20, 40], [0, 360], [-50, -30]],
    shape: { type: 'point' }, space: 'world', velocity: [-0.55, 2.4, 0.15], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.85, lifetimeLoss: 0 },
    textureSheet: FLAT, colorOverLifetime: [],
    render: { mode: 'mesh', mesh: CAP, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  },
  {
    // Heat haze: one subtle shimmer quad over the nozzle while the flare burns.
    id: 'haze', phase: 'hold', anchor: 'source', loop: true, maxParticles: 4, lifetime: 1.2, speed: 0, size: 0.8,
    rate: 2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0.1, 0.5, 0],
    colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 2 },
  },
];

export default defineEffect({
  id: 'smoke_cloud/signal',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 2,
  phases: [
    { name: 'anticipation', start: 0, end: T_POP },
    { name: 'hold', start: T_POP, end: T_POUR_END },
    { name: 'linger', start: T_POUR_END, end: T_TAPER_END },
    { name: 'dissipation', start: T_TAPER_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: ELEMENTS.fire }, neutral: { gradients: ELEMENTS.neutral } },
  materials: {
    red: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: RED_SMOKE }, { node: 'soft', distance: 0.3 }] },
    grey: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: GREY_SMOKE }, { node: 'soft', distance: 0.3 }] },
    red_spill: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: RED_SMOKE }, { node: 'soft', distance: 0.3 }] },
    grey_spill: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: GREY_SMOKE }, { node: 'soft', distance: 0.3 }] },
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.1 }] },
    rim: { nodes: [{ node: 'fresnel', power: 2.5, bias: 0 }] },
    stain: { nodes: [
      { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 3, seed: 4 },
      { node: 'dissolve', from: 0.3, to: 0.45, edge: 0.25, edgeColor: '#2a2420' },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.7], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'flare', anchor: 'source', phase: 'hold', color: 'element', intensity: [[0, 1.2], [0.2, 0.8], [0.4, 1.3], [0.6, 0.9], [0.85, 1.1], [1, 0.1]], range: 1.0 },
  ],
});
