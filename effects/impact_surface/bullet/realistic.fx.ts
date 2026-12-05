// impact_surface/bullet, realistic (basic, physical): a bullet hitting the ground. A pinpoint white-hot flash and a
// tiny fan of hot sparks for two frames; a small jet of dust kicked up off the surface from a generated smoke puff
// (Kandinsky 6 Lite video -> 4x4 flipbook, textures/flipbooks/k6lite/smoke_puff_s22.png, tinted warm grey-brown); a few
// debris chunks thrown up at an angle that fall and bounce; a faint ragged dust haze that hangs and drifts for a second
// after the rest; and a small soft dark mark where it hit. Small, low saturation, no rings. Numbers are art, tuned by
// eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Dust: warm, low-saturation greys (below the ramp's amber), dark to light. */
const DUST = ['#4a4440', '#7a726a', '#a49c92'] as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

const emitters: Emitter[] = [
  {
    // Mark: a small soft dark scuff where it hit, under everything, outlasting the rest.
    id: 'mark', phase: 'impact', anchor: 'target', ...once, space: 'world',
    lifetime: 1.6, size: 0.4, rotation: [0, 360],
    colorOverLifetime: [{ t: 0, color: P[0], a: 0 }, { t: 0.03, color: P[0], a: 0.55 }, { t: 0.7, color: P[0], a: 0.45 }, { t: 1, color: P[0], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.05, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Haze: faint ragged dust that hangs low over the hit and drifts, the last thing to go.
    id: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [1.2, 1.45], speed: [0.05, 0.12], size: [0.6, 0.75], bursts: [{ time: 0.06, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0.12, 0.22, 0],
    colorOverLifetime: [{ t: 0, color: DUST[2], a: 0 }, { t: 0.2, color: DUST[2], a: 0.45 }, { t: 0.6, color: DUST[1], a: 0.3 }, { t: 1, color: DUST[1], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  {
    // Shade: the smoke's darker body under the flipbook (same launch), so it reads on light ground.
    id: 'dust_shade', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.95, 1.15], speed: [0.1, 0.25], size: [0.84, 1.02], bursts: [{ time: 0, count: 2 }], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [-0.15, 1.05, 0], gravity: 0.9,
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.3, color: '#ffffff', a: 1 }, { t: 0.7, color: '#ffffff', a: 0.562 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.85], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke_shade' },
  },
  {
    // Dust jet: the generated puff, two copies kicked up and slightly back off the surface, slowing as they billow.
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.95, 1.15], speed: [0.1, 0.25], size: [0.7, 0.85], bursts: [{ time: 0, count: 2 }], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [-0.15, 1.05, 0], gravity: 0.9,
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0.275 }, { t: 0.25, color: '#ffffff', a: 0.231 }, { t: 0.7, color: '#ffffff', a: 0.11 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.85], [1, 1.15]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Debris: a few chunks of the surface thrown up at an angle, falling under gravity and bouncing to rest.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.75, 1.0], speed: [0.9, 1.6], size: [0.04, 0.07], bursts: [{ time: 0, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.05 },
    colorOverLifetime: [{ t: 0, color: P[1], a: 1 }, { t: 0.8, color: P[0], a: 1 }, { t: 1, color: P[0], a: 0 }],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a tiny fan of short hot streaks (metal on stone), gone in a few frames.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.14, 0.26], speed: [1.5, 2.8], size: [0.022, 0.032], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [0, 3, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.3 },
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.5, color: P[3], a: 1 }, { t: 1, color: P[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  },
  {
    // Flash: a pinpoint white-hot pop at the hole, fading over three frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, space: 'local',
    lifetime: 0.12, size: 0.28,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.45, color: P[3], a: 0.6 }, { t: 1, color: P[2], a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.25, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
];

export default defineEffect({
  id: 'impact_surface/bullet',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
  materials: {
    // smoke body under a flipbook: warped soft sprite, noise-shaded warm greys (the flipbook on top adds the lit detail)
    smoke_shade: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 1.4, scroll: [0.02, 0.05] },
        { node: 'noise', scale: 1.6, scroll: [0, 0.04], octaves: 3, seed: 9 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#2e2a26', a: 1 }, { t: 0.5, color: '#46403a', a: 1 }, { t: 1, color: '#625a52', a: 1 },
        ] },
        { node: 'soft', distance: 0.4 },
      ],
    },
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    // warped uvs break the round sprite into a ragged wisp; the noise mask shades it light and dark
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.25, scale: 1.2, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.5, scroll: [0, 0.04], octaves: 3, seed: 5 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#5a524a', a: 1 }, { t: 0.5, color: '#7e746a', a: 1 }, { t: 1, color: '#a49a8e', a: 1 },
        ] },
        { node: 'soft', distance: 0.5 },
      ],
    },
  },
  lights: [{ id: 'flash', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 3], [1, 0]], range: 1.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.01, frequency: 30, seconds: 0.06 }] },
  rigView: 'elevated',
});
