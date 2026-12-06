// smoke_cloud/steam, realistic (water; basic): a puff of steam hissing up from a spot, like water thrown on hot stone.
// A hiss of short fast vapour streaks jets up first; then the billow: generated smoke puffs (Kandinsky 6 Lite,
// textures/flipbooks/k6lite/smoke_puff_s21.png and s22, kept white, their brightness mapped onto a pale cool steam
// ramp) shoot up fast, slow down and swell, and thin into wisps that drift off; a low vapour skirt rolls out at the
// base; condensed droplets spit out, arc and skip once; a dark wet stain darkens the spot and dries out; a subtle
// heat-haze quad shimmers over the spot. Steam is lighter and cooler than smoke, never pure white, and gone after
// ~3 s. No rings. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;
const PUFF_A = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
const PUFF_B = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;

/** taxonomy/element.yaml water ramp (#08224a #1650b0 #2f8fe6 #8ed0f7 #eefaff), washed almost to grey: shaded folds a
 * cool blue-slate, lit tops a pale blue-white. */
const STEAM_RAMP: Gradient = g([0, '#34506c', 1], [0.4, '#6488a8', 1], [0.75, '#8aaac2', 1], [1, '#b6cee2', 1]);
/** Thin vapour (wisps, skirt, hiss): a pale cool grey-blue that still reads on a light ground. */
const VAPOUR = '#a8c2d4';
const VAPOUR_HI = '#dceaf2';

/** A puff of the billow: one clip particle shot up and slowed by gravity, so it decelerates as it swells. */
const puff = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'lifetime' | 'velocity' | 'bursts'>, tex = PUFF_A): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1, rotation: [-15, 15],
  shape: { type: 'point' }, space: 'world', gravity: 0.5,
  // Alpha reaches 0 before the end of life: the lifetime clip wraps back to its first frame at the very end.
  colorOverLifetime: w([0, 0], [0.05, 0.95], [0.35, 0.9], [0.6, 0.75], [0.8, 0.3], [0.92, 0], [1, 0]),
  sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 1.4]],
  textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material: 'steam' },
  ...o,
});

const emitters: Emitter[] = [
  {
    // Wet stain: the spot darkens where the water hit, then dries out (noise-eroded, so it is a damp patch, not a disc).
    id: 'wet', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 3.1, size: 1.1, bursts: [{ time: 0, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: g([0, '#2c3c4a', 0], [0.05, '#2c3c4a', 0.55], [0.6, '#344654', 0.4], [1, '#3a4a58', 0]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [1, 0.9]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  {
    // Skirt: a flat layer of thin vapour spreading out low along the ground at the base of the billow.
    id: 'skirt', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [1.8, 2.1], size: [1.5, 1.8], bursts: [{ time: 0.03, count: 2 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: g([0, VAPOUR, 0], [0.1, VAPOUR, 0.3], [0.5, VAPOUR, 0.18], [1, VAPOUR, 0]),
    sizeOverLifetime: [[0, 0.3], [0.35, 0.85], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist' },
  },
  // Billow: four overlapping puffs, the first dense and central, the others later, smaller and leaning off it so the
  // mass is lobed but stays one cloud.
  puff('puff_back', { size: 1.25, lifetime: 2.5, velocity: [-0.15, 0.95, -0.2], bursts: [{ time: 0.06, count: 1 }] }, PUFF_B),
  puff('puff', { size: 1.5, lifetime: 2.7, velocity: [0.05, 1.25, 0], bursts: [{ time: 0.02, count: 1 }] }),
  puff('puff_side', { size: 1.05, lifetime: 2.3, velocity: [0.2, 0.75, 0.15], bursts: [{ time: 0.12, count: 1 }], rotation: [10, 40] }, PUFF_B),
  // Base: a low puff that stays near the spot, so the billow stays rooted to where the steam comes from.
  puff('puff_base', { size: 0.9, lifetime: 2.0, velocity: [-0.05, 0.4, 0.1], gravity: 0.2, bursts: [{ time: 0.08, count: 1 }], rotation: [-40, -10] }),
  {
    // Hiss: short fast vapour streaks jetting straight up out of the spot, slowing as they climb (the peak beat).
    id: 'hiss', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    lifetime: [0.25, 0.45], speed: [0.2, 0.7], size: [0.05, 0.09], bursts: [{ time: 0, count: 16 }, { time: 0.08, count: 10 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 4.2, 0], gravity: 5,
    colorOverLifetime: g([0, VAPOUR_HI, 0.85], [0.4, VAPOUR, 0.55], [1, VAPOUR, 0]),
    sizeOverLifetime: [[0, 0.6], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Wisps: thin curls of vapour torn off the top of the billow, drifting up and off to the side and thinning out.
    id: 'wisps', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [1.5, 2], speed: [0.1, 0.3], size: [0.45, 0.7], bursts: [{ time: 0, count: 4 }, { time: 0.35, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0.2, 1.05, 0],
    noise: { strength: 0.35, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 },
    colorOverLifetime: g([0, VAPOUR, 0], [0.15, VAPOUR, 0.4], [0.6, VAPOUR, 0.2], [1, VAPOUR, 0]),
    sizeOverLifetime: [[0, 0.6], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist' },
  },
  {
    // Droplets: condensed water spat out of the burst, arcing down and skipping once on the ground.
    id: 'drops', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.7, 0.95], speed: [0.8, 1.5], size: [0.022, 0.032], bursts: [{ time: 0.02, count: 12 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 2.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: g([0, '#e2f0f8', 1], [0.6, '#7e9fb8', 0.9], [1, '#5e7e98', 0]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Heat haze: one large subtle refraction quad over the spot while the steam is hot.
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.6, size: 1.6, bursts: [{ time: 0.02, count: 1 }], velocity: [0, 0.6, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: w([0, 0], [0.15, 0.7], [0.6, 0.5], [1, 0]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 2 },
  },
];

export default defineEffect({
  id: 'smoke_cloud/steam',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 3.2,
  seed: 4,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.9 },
    { name: 'linger', start: 0.9, end: 2.2 },
    { name: 'dissipation', start: 2.2, end: 3.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  materials: {
    // The billow: the clip's brightness picks the steam ramp; depth-faded where it meets the ground.
    steam: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: STEAM_RAMP }, { node: 'soft', distance: 0.4 }] },
    // Thin vapour: softly warped edges, depth-faded.
    mist: { nodes: [{ node: 'distortion', strength: 0.08, scale: 0.8, scroll: [0.03, 0.1] }, { node: 'soft', distance: 0.3 }] },
    // Wet stain: noise-eroded edges.
    stain: { nodes: [
      { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 3, seed: 6 },
      { node: 'dissolve', from: 0.3, to: 0.45, edge: 0.25, edgeColor: '#46586a' },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters,
});
