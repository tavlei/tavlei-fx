// impact_surface/footstep, realistic (basic, physical): a boot landing on dry ground. No flash, no light, no sparks:
// the whole effect stays low and close to the ground. A flat skirt of grey-brown dust pushed out sideways from under the
// sole and kicked back along the step (to the left), a low generated dust puff (Kandinsky 6 Lite video -> 4x4 flipbook,
// textures/flipbooks/k6lite/smoke_puff_s21.png, white, over the plain dust body) rolling back and settling, a spray of
// fine grit and a few small pebbles flicked back that drop within a hand's height and skip once, a faint haze that
// settles last, and a soft dark print pressed into the ground. Small, low saturation, no rings. Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Dust: warm, low-saturation browns, dark to light (the lit top of fresh dust is the lightest value). */
const DUST = ['#54463a', '#84725f', '#ac9a84'] as const;
const HAZE = '#62564a';
/** The print: packed earth, a little darker and warmer than the dust. */
const PRINT = '#463a30';
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, shape: { type: 'point' as const } };

/** The step goes to the right; the dust is kicked back to the left. */
const BACK = -1;

const emitters: Emitter[] = [
  {
    // Scuff: a soft dark print pressed into the ground where the sole lands, under everything, outlasting the rest.
    id: 'scuff', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0.02, count: 1 }], space: 'world',
    lifetime: 1.6, size: 0.95, rotation: [0, 360],
    colorOverLifetime: [{ t: 0, color: PRINT, a: 0 }, { t: 0.05, color: PRINT, a: 0.4 }, { t: 0.7, color: PRINT, a: 0.32 }, { t: 1, color: PRINT, a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.06, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Haze: faint dust that hangs just over the ground behind the step and settles; the last thing to go.
    id: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [1.15, 1.4], speed: [0.05, 0.12], size: [0.8, 1.0], bursts: [{ time: 0.1, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [BACK * 0.3, 0.08, 0],
    colorOverLifetime: [{ t: 0, color: HAZE, a: 0 }, { t: 0.25, color: HAZE, a: 0.32 }, { t: 0.65, color: HAZE, a: 0.2 }, { t: 1, color: HAZE, a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Skirt: the dust squeezed out from under the sole, a flat band of soft lumps rolling out low and backwards, with
    // a few going forward; gravity pulls it back down, so it stays flat and wide rather than a dome.
    id: 'skirt', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.8, 1.05], speed: [0.15, 0.55], size: [0.36, 0.56], bursts: [{ time: 0, count: 9 }, { time: 0.04, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.12 }, space: 'world', velocity: [BACK * 0.75, 0.25, 0], gravity: 0.6,
    colorOverLifetime: [{ t: 0, color: DUST[1], a: 0.6 }, { t: 0.25, color: DUST[0], a: 0.45 }, { t: 0.7, color: DUST[0], a: 0.2 }, { t: 1, color: DUST[0], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.25, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Kick: the generated puff, three copies rolling back and low off the heel at different speeds, so the dust has a
    // ragged, billowing edge that trails behind the step.
    id: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0.01, count: 3 }],
    lifetime: [0.95, 1.15], speed: [0.1, 0.45], size: [0.7, 0.95], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [BACK * 0.85, 0.4, 0], gravity: 0.7,
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0.07 }, { t: 0.25, color: '#ffffff', a: 0.055 }, { t: 0.7, color: '#ffffff', a: 0.025 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.85], [1, 1.15]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Lit tops: the light upper side of the fresh dust right at the kick, the lightest value, gone by mid-life.
    id: 'lit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.3, 0.42], speed: [0.2, 0.5], size: [0.22, 0.32], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.06 }, space: 'world', velocity: [BACK * 0.7, 0.5, 0], gravity: 1.2,
    colorOverLifetime: [{ t: 0, color: DUST[2], a: 0.7 }, { t: 0.4, color: DUST[2], a: 0.45 }, { t: 1, color: DUST[1], a: 0 }],
    sizeOverLifetime: [[0, 0.75], [0.4, 0.95], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Grit: fine sand flicked back off the heel in a low fan, dropping within a hand's height and skidding.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    lifetime: [0.4, 0.6], speed: [0.4, 1.3], size: [0.022, 0.034], bursts: [{ time: 0, count: 14 }, { time: 0.03, count: 8 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [BACK * 1.9, 1.5, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.3 },
    colorOverLifetime: [{ t: 0, color: DUST[2], a: 1 }, { t: 0.3, color: DUST[1], a: 1 }, { t: 0.8, color: P[1], a: 1 }, { t: 1, color: P[0], a: 0 }],
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Pebbles: a few small angular stones flicked back, which skip once and stop.
    id: 'pebbles', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.65, 0.85], speed: [0.3, 0.7], size: [0.06, 0.09], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [BACK * 1.4, 1.8, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.1 },
    colorOverLifetime: [{ t: 0, color: DUST[1], a: 1 }, { t: 0.3, color: P[1], a: 1 }, { t: 0.85, color: P[0], a: 1 }, { t: 1, color: P[0], a: 0 }],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'impact_surface/footstep',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'linger', start: 0.2, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
  materials: {
    // soft particles only: no uv warp (small warped lumps read as stars)
    soft: { nodes: [{ node: 'soft', distance: 0.15 }] },
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
  },
  rigView: 'elevated',
});
