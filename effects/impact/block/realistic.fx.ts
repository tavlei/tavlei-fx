// impact/block, realistic (basic, physical): a blow stopped dead on a guard or shield. The story is a flat stop: an
// irregular hot flash (a few ragged blobs and flecks), then hot sparks that skate off along the face of the guard in two low, wide fans to the
// left and right (the deflecting plane), one uneven cloud of dust shoved out low along the ground from a generated
// smoke puff (Kandinsky 6 Lite video -> 4x4 flipbook, textures/flipbooks/k6lite/smoke_puff_s22.png, played untinted
// over a warm dust cast), a few faceted grit chips (tiny pyramid meshes) that tumble out, and a faint haze that hangs after. Wide and flat, never round; no
// rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Dust: warm, low-saturation greys (below the ramp's amber), dark to light. */
const DUST = ['#4a4440', '#7a726a', '#a49c92', '#c8c0b6'] as const;
/** Spark cooling: white-hot, amber, deep orange (blackbody, moderate saturation). */
const HOT = ['#fff4e0', '#f6c27a', '#d0702c', '#8a3a14'] as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
const one = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

/** One fan of sparks skating off the guard face to one side (`dir` = -1 left, +1 right). */
const fan = (id: string, dir: -1 | 1, count: number, time: number, up: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4,
  lifetime: [0.25, 0.5], speed: [0.6, 2.0], size: [0.02, 0.03], bursts: [{ time, count }],
  shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [dir * 3.0, up, 0.3], gravity: 7,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
  colorOverLifetime: [{ t: 0, color: HOT[0], a: 1 }, { t: 0.12, color: HOT[1], a: 1 }, { t: 0.5, color: HOT[2], a: 0.95 }, { t: 1, color: HOT[3], a: 0 }],
  sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.15 },
});

/** One shove of dust pushed out along the ground to one side: the untinted flipbook (the atlas carries its colour)
 * over a ragged soft body in the warm dust colour that moves with it, slightly larger, so the dust has a darker
 * warm mass under its pale billows and reads on a light ground too. */
const shove = (id: string, dir: -1 | 1, speed: number, size: number, time: number, rise: number): Emitter[] => {
  const motion = {
    phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: 1,
    lifetime: 1.0, speed: 0, bursts: [{ time, count: 1 }], rotation: dir < 0 ? 15 : -25,
    shape: { type: 'point' as const }, space: 'world' as const, velocity: [dir * speed, rise, 0] as [number, number, number], gravity: 0.3,
    sizeOverLifetime: [[0, 0.4], [0.3, 0.85], [1, 1.2]] as [number, number][],
  };
  return [
    {
      ...motion, id: `${id}_body`, size: size * 1.7,
      colorOverLifetime: [{ t: 0, color: DUST[1], a: 0.95 }, { t: 0.3, color: DUST[0], a: 0.9 }, { t: 0.55, color: DUST[0], a: 0.6 }, { t: 1, color: DUST[0], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
    },
    {
      ...motion, id, size,
      // pale billows at half strength over the darker body: the body shows through as the dust's shadowed mass
      colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0.35 }, { t: 0.3, color: '#ffffff', a: 0.2 }, { t: 0.55, color: '#ffffff', a: 0.05 }, { t: 1, color: '#ffffff', a: 0 }],
      textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
      render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
    },
  ];
};

/** Chip mesh: a small three-sided pyramid, so each chip shows hard facets and turns a different face to the camera. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 };

const emitters: Emitter[] = [
  {
    // Haze: faint low dust that hangs over the spot and drifts after the rest is gone.
    id: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2,
    lifetime: [1.0, 1.2], speed: [0.05, 0.1], size: [0.9, 1.1], bursts: [{ time: 0.1, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.1, 0.18, 0],
    colorOverLifetime: [{ t: 0, color: DUST[1], a: 0 }, { t: 0.25, color: DUST[1], a: 0.16 }, { t: 0.65, color: DUST[0], a: 0.1 }, { t: 1, color: DUST[0], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  // one uneven cloud: a big shove off to the left and a small late lump rising beside it, not a mirrored pair
  ...shove('shove_left', -1, 0.7, 1.0, 0.02, 0.3),
  ...shove('shove_right', 1, 0.3, 0.5, 0.06, 0.5),
  {
    // Grit: a few chips knocked off the guard, skittering sideways low over the ground.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.6, 0.85], speed: [1.2, 2.0], size: [0.06, 0.1], bursts: [{ time: 0, count: 6 }], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 1.5, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    colorOverLifetime: [{ t: 0, color: P[1], a: 1 }, { t: 0.85, color: P[1], a: 1 }, { t: 1, color: P[1], a: 0 }],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Blaze: the flash itself, a few small ragged hot blobs scattered off the contact (never one round disc).
    id: 'blaze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.09, 0.15], speed: [0.3, 0.8], size: [0.16, 0.3], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.35, color: P[3], a: 0.85 }, { t: 0.7, color: P[2], a: 0.4 }, { t: 1, color: P[1], a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'dust_breakup', order: 1 },
  },
  {
    // Flecks: short hot flecks knocked off the contact in uneven directions, one to two frames.
    id: 'flecks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.05, 0.1], speed: [1.5, 3.2], size: [0.026, 0.04], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.4, color: P[3], a: 1 }, { t: 1, color: P[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  fan('sparks_left', -1, 18, 0, 1.2),
  fan('sparks_right', 1, 12, 0.02, 2.0),
  {
    // Core: the white-hot contact point itself, the brightest thing in the first frame.
    id: 'core', phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: 0.1, size: 0.2,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.5, color: P[3], a: 0.55 }, { t: 1, color: P[2], a: 0 }],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 1 },
  },
];

export default defineEffect({
  id: 'impact/block',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'hold', start: 0.12, end: 0.4 },
    { name: 'linger', start: 0.4, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
  materials: {
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    // warped uvs break the round sprite into a ragged wisp (no ramp: the gradient keeps its dust tint)
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.15, scale: 1.2, scroll: [0.03, 0.05] },
        { node: 'soft', distance: 0.15 },
      ],
    },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 3.5], [0.5, 1], [1, 0]], range: 2.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 28, seconds: 0.1 }], hitstop: { seconds: 0.05 } },
});
