// impact/punch, realistic (basic, physical): a bare fist landing on a body or a wall, the blow travelling along +x.
// The story: a two-frame pinch of air tightening on the contact, then a ragged hot flash squashed flat against the
// struck face (tall and thin, never round), a white-hot point at its heart as the brightest thing; a few short air and
// grit streaks that shoot on along the blow; a lumpy dust puff knocked out of the far side and pushed back along the
// blow (a generated smoke puff, Kandinsky 6 Lite video -> 4x4 flipbook, textures/flipbooks/k6lite/smoke_puff_s22.png,
// over a warm dust body); a handful of short sparks and a few faceted grit chips that arc out and drop under gravity;
// one faint heat shimmer; and a thin low haze that thins and drifts for a couple of seconds after. Small and quick so
// rapid hits do not pile up; no rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Dust: warm, low-saturation greys below the ramp's amber, dark to light. */
const D = ['#3e3430', '#5e5248', '#82766a', '#a89c90'] as const;
/** Spark cooling: white-hot, amber, deep orange, ember (blackbody, moderate saturation). */
const H = ['#fff4e0', '#f6c27a', '#d0702c', '#8a3a14'] as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
/** Anticipation: the pinch runs this long before the blow lands. */
const AT = 0.04;
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const one = (time: number) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
const base = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, space: 'world' as const };

type Motion = Pick<Emitter, 'lifetime' | 'size' | 'rotation' | 'bursts' | 'velocity' | 'gravity' | 'sizeOverLifetime'>;
/** A dust lump: the flipbook played untinted (alpha keys only) over a ragged soft body in the dust colour that moves
 * with it, a little larger, so the dust has a darker mass under its pale billows and reads on a light ground too. */
const lump = (id: string, m: Motion, alpha: [number, number][], body: Gradient, bodyScale = 1.3): Emitter[] => {
  const b = { ...base, maxParticles: 1, speed: 0, shape: { type: 'point' as const }, ...m };
  return [
    { ...b, id: `${id}_body`, size: (m.size as number) * bodyScale, colorOverLifetime: body,
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' } },
    { ...b, id, colorOverLifetime: alpha.map(([t, a]) => ({ t, color: '#ffffff', a })),
      textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
      render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' } },
  ];
};

/** Chip mesh: a small three-sided pyramid, so each chip shows hard facets and turns a different face to the camera. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 };

const emitters: Emitter[] = [
  {
    // Haze: a thin low dust veil left hanging after the hit; it thins and drifts on along the blow, the last to go.
    ...base, id: 'haze', maxParticles: 3,
    lifetime: [1.95, 2.05], speed: [0.04, 0.1], size: [1.0, 1.3], bursts: [{ time: AT + 0.03, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.22 }, velocity: [0.08, 0.12, 0],
    colorOverLifetime: g([0, D[2], 0], [0.12, D[2], 0.34], [0.4, D[1], 0.26], [0.75, D[1], 0.16], [1, D[0], 0]),
    sizeOverLifetime: [[0, 0.55], [0.35, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  // Puff: the main lump knocked out of the far side and pushed back along the blow, braking hard; lit warm by the hit
  // for its first moment.
  ...lump('puff', {
    lifetime: 1.7, size: 1.1, rotation: -20, bursts: [{ time: AT + 0.01, count: 1 }], velocity: [0.6, 0.22, 0], gravity: 0.15,
    sizeOverLifetime: [[0, 0.3], [0.18, 0.8], [1, 1.3]],
  }, [[0, 0.3], [0.15, 0.22], [0.4, 0.12], [0.7, 0.05], [1, 0]],
  g([0, P[2], 0.75], [0.1, D[2], 0.9], [0.35, D[1], 0.75], [0.7, D[1], 0.4], [1, D[0], 0])),
  // Two smaller, later lumps beside it, one higher and one lower, so the cloud is uneven.
  ...lump('puff_hi', {
    lifetime: 1.4, size: 0.65, rotation: 35, bursts: [{ time: AT + 0.03, count: 1 }], velocity: [0.45, 0.45, 0.1], gravity: 0.1,
    sizeOverLifetime: [[0, 0.3], [0.25, 0.85], [1, 1.25]],
  }, [[0, 0.22], [0.2, 0.15], [0.5, 0.05], [1, 0]],
  g([0, D[3], 0.8], [0.3, D[1], 0.6], [0.7, D[1], 0.25], [1, D[0], 0])),
  ...lump('puff_lo', {
    lifetime: 1.2, size: 0.55, rotation: 80, bursts: [{ time: AT + 0.05, count: 1 }], velocity: [0.35, -0.1, -0.1], gravity: 0,
    sizeOverLifetime: [[0, 0.3], [0.25, 0.9], [1, 1.2]],
  }, [[0, 0.2], [0.2, 0.14], [0.5, 0.05], [1, 0]],
  g([0, D[2], 0.8], [0.3, D[1], 0.55], [0.7, D[0], 0.2], [1, D[0], 0])),
  {
    // Heat: one faint shimmer over the contact, a large slow quad of refraction (no colour of its own).
    ...base, id: 'heat', ...one(AT), lifetime: 0.45, size: 0.9, velocity: [0.3, 0.15, 0],
    colorOverLifetime: g([0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Chips: a few faceted grit chips knocked loose, arcing out along the blow at ~45 degrees, dropping under gravity
    // and bouncing to rest before they fade.
    ...base, id: 'chips', maxParticles: 7,
    lifetime: [0.75, 1.0], speed: [0.5, 1.0], size: [0.05, 0.085], bursts: [{ time: AT, count: 5 }], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [1.7, 1.7, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    colorOverLifetime: g([0, P[2], 1], [0.08, P[1], 1], [0.85, P[1], 1], [1, P[1], 0]),
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Grit: fine dust grains spat forward out of the puff, falling out fast.
    ...base, id: 'grit', maxParticles: 14,
    lifetime: [0.3, 0.5], speed: [0.6, 1.4], size: [0.018, 0.03], bursts: [{ time: AT + 0.01, count: 10 }],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [2.0, 0.9, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.9, lifetimeLoss: 0.6 },
    colorOverLifetime: g([0, D[2], 1], [0.7, D[1], 1], [1, D[0], 0]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Streaks: the speed lines, a few short pale streaks of displaced air and dust shooting on along the blow,
    // gone in a few frames; uneven lengths, a loose fan, not a ring.
    ...base, id: 'streaks', maxParticles: 7,
    lifetime: [0.07, 0.12], speed: [0.6, 1.6], size: [0.025, 0.04], bursts: [{ time: AT, count: 6 }],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [4.2, 0.3, 0],
    colorOverLifetime: g([0, D[3], 0], [0.15, '#e8dccb', 0.75], [0.6, D[3], 0.4], [1, D[2], 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Sparks: a handful of short hot streaks (metal studs, grit on grit), thrown along the blow and falling.
    ...base, id: 'sparks', maxParticles: 8,
    lifetime: [0.15, 0.3], speed: [1.0, 2.6], size: [0.022, 0.03], bursts: [{ time: AT, count: 6 }],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [2.4, 1.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, H[0], 1], [0.25, H[1], 1], [0.65, H[2], 0.9], [1, H[3], 0]),
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Pinch (anticipation): a dim warm glint tightening on the contact for two frames before the blow lands.
    ...base, id: 'pinch', ...one(0), lifetime: AT + 0.01, size: 0.34,
    colorOverLifetime: g([0, P[2], 0], [0.6, P[3], 0.35], [1, P[4], 0.7]),
    sizeOverLifetime: [[0, 1.4], [1, 0.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, material: 'dust_breakup', order: 1 },
  },
  {
    // Squash: the flash, a few ragged hot blobs flattened against the struck face: they spread up and down across the
    // blow (stretched along y), so the flash is tall and thin, then cool to amber and go.
    ...base, id: 'squash', maxParticles: 5,
    lifetime: [0.1, 0.15], speed: [0.3, 0.6], size: [0.16, 0.26], bursts: [{ time: AT, count: 4 }],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [0.15, 0, 0], gravity: 0,
    colorOverLifetime: g([0, P[4], 1], [0.35, P[3], 0.85], [0.7, P[2], 0.35], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'dust_breakup', order: 1 },
  },
  {
    // Fist: the round body of the burst, one wide ragged warm blob just past the contact, squashed back by the blow.
    ...base, id: 'fist', ...one(AT), lifetime: 0.16, size: 0.6, rotation: 20, velocity: [0.6, 0, 0],
    colorOverLifetime: g([0, P[3], 0.75], [0.4, P[2], 0.45], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'dust_breakup', order: 1 },
  },
  {
    // Core: the white-hot contact point, the brightest thing in the first frames.
    ...base, id: 'core', ...one(AT), lifetime: 0.1, size: 0.26,
    colorOverLifetime: g([0, P[4], 1], [0.45, P[3], 0.5], [1, P[2], 0]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.5, order: 1 },
  },
];

export default defineEffect({
  id: 'impact/punch',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'hold', start: 0.15, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.2 },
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
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 3], [0.5, 0.9], [1, 0]], range: 2.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 24, seconds: 0.12 }], hitstop: { seconds: 0.05 } },
});
