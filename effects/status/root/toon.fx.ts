// status/root, toon (nature; basic): a rooted unit, held by the feet. Intro: the root cage, vines and stain spring out of
// the ground, overshoot and settle. Loop: a cage of roots grips the legs, a short tapered cylinder cut by noise into
// upright tendrils (dark outline, green band, light highlight band), over a flat ring of thorny crescent vines and a
// dark ground stain; the tendrils creep slowly round the legs, a ring squeezes in along the ground once per beat and a
// few small leaves pop off. Proc (the root lands or is refreshed): a dark crack ring snaps out and dirt puffs kick up.
// Outro: the cage burns away in hard noise steps and sinks, the vines shrink.
// Loop layers repeat identical copies (constant colour and size, whole count per loop period), so the loop has no seam.
// Small and low saturation (basic tier). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

/** Nature ramp of taxonomy/element.yaml, dark to light. */
const N = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'] as const;
/** Earth for the dirt and the ground stain (physical ramp, taxonomy/element.yaml). */
const EARTH = ['#2a2420', '#6e5a4a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

/** Intro: the roots spring out of the ground, overshoot and settle; the loop starts when they stand. */
const INTRO = 0.6;
const LOOP_END = 2.6;
const END = 3.2;

/** Cage bands: one noise field, a lower threshold is a wider tendril (outline outside, highlight inside). */
const CUTS = { outline: 0.56, fill: 0.62, light: 0.74 } as const;
type Band = keyof typeof CUTS;
const BANDS: Band[] = ['outline', 'fill', 'light'];
const COLOR: Record<Band, string> = { outline: N[0], fill: N[1], light: N[2] };
const noise = { node: 'noise' as const, scale: 3, scroll: [0.05, 0] as [number, number], octaves: 1 as const, seed: 12 };
const materials: Record<string, MaterialStack> = Object.fromEntries(
  BANDS.flatMap((b) => [
    [`cage_${b}`, { nodes: [{ node: 'distortion', strength: 0.08, scale: 1.5, scroll: [0, 0] }, noise, { node: 'dissolve', from: CUTS[b], to: CUTS[b], edge: 0, edgeColor: '#000000' }] }],
    [`wither_${b}`, { nodes: [{ node: 'distortion', strength: 0.08, scale: 1.5, scroll: [0, 0] }, noise, { node: 'dissolve', from: CUTS[b], to: 1, edge: 0, edgeColor: '#000000' }] }],
  ]),
);

/** One thin middle row of the `disc` mask, held: opaque round the cage; the noise uvs span 1/15 of the height, so the
 * noise cells are tall and narrow on the cage: upright tendrils. */
const sheet = { cols: 1, rows: 15, mode: 'fps' as const, fps: 0.0001, startFrame: 7 };
const cage = (grow: number, mat: string) => ({
  textureSheet: sheet,
  render: {
    mode: 'mesh' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, material: mat, cull: 'none' as const,
    mesh: { procedural: 'cone' as const, radiusBottom: 0.4 + grow, radiusTop: 0.14 + grow, height: 0.6, segments: 32 },
  },
});
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, speed: 0, size: 1, colorOverLifetime: [] };
/** Intro copies: one copy that grows out of the ground with an overshoot, overlapping the first loop copy a little. */
const intro = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: INTRO + 0.03 };
const GROW_IN: [number, number][] = [[0, 0.1], [0.55, 1.12], [0.8, 0.97], [1, 1]];
/** Loop copies: short-lived identical copies, 20 per second (40 per 2 s loop period). */
const held = { loop: true, rate: 20, bursts: [{ time: 0, count: 1 }], maxParticles: 3, lifetime: 0.1 };
const outro = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: END - LOOP_END };
const SINK: [number, number][] = [[0, 1], [0.15, 1.05], [1, 0.6]];
const GROW: Record<Band, number> = { outline: 0.012, fill: 0, light: -0.008 };

const cageLayers: Emitter[] = BANDS.flatMap((b) => [
  { id: `cage_${b}_in`, phase: 'intro' as const, ...at, ...intro, colorOverLifetime: flatC(COLOR[b], 1), sizeOverLifetime: GROW_IN, ...cage(GROW[b], `cage_${b}`) },
  { id: `cage_${b}`, phase: 'loop' as const, ...at, ...held, colorOverLifetime: flatC(COLOR[b], 1), ...cage(GROW[b], `cage_${b}`) },
  { id: `cage_${b}_out`, phase: 'outro' as const, ...at, ...outro, colorOverLifetime: flatC(COLOR[b], 1), sizeOverLifetime: SINK, ...cage(GROW[b], `wither_${b}`) },
]);

const vine = (id: string, phase: 'intro' | 'loop' | 'outro', color: string, a: number, size: number, rot: number): Emitter => ({
  id, phase, ...at, ...(phase === 'loop' ? held : phase === 'intro' ? intro : outro), size, rotation: rot,
  colorOverLifetime: flatC(color, a), sizeOverLifetime: phase === 'outro' ? [[0, 1], [1, 0.3]] : phase === 'intro' ? GROW_IN : undefined,
  render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1 },
});

export default defineEffect({
  id: 'status/root',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  materials,
  emitters: [
    // Dark ground stain under the feet (flat, alpha).
    { id: 'stain_in', phase: 'intro', ...at, ...intro, size: 1.5, colorOverLifetime: flatC(EARTH[1], 0.7), sizeOverLifetime: [[0, 0.3], [0.5, 1], [1, 1]], render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 } },
    { id: 'stain', phase: 'loop', ...at, ...held, size: 1.5, colorOverLifetime: flatC(EARTH[1], 0.7), render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 } },
    { id: 'stain_out', phase: 'outro', ...at, ...outro, size: 1.5, colorOverLifetime: [{ t: 0, color: EARTH[1], a: 0.7 }, { t: 1, color: EARTH[1], a: 0 }], sizeOverLifetime: [[0, 1], [1, 0.7]], render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 } },
    // Proc: a dark crack ring snaps out along the ground.
    {
      id: 'crack', phase: 'proc', ...at, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: 0.4, size: 1.9,
      colorOverLifetime: bandsAt([[0, N[2], 1], [0.25, N[1], 0.9], [0.5, N[0], 0.6], [0.8, N[0], 0.25]]),
      sizeOverLifetime: [[0, 0.2], [0.3, 0.95], [1, 1.1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    // Thorny vines lying in a ring around the feet: two crescents, outlined.
    vine('vines_back_in', 'intro', N[0], 1, 1.3, 0),
    vine('vines2_back_in', 'intro', N[0], 1, 1.1, 150),
    vine('vines_in', 'intro', N[1], 1, 1.2, 0),
    vine('vines2_in', 'intro', N[2], 1, 1.0, 150),
    vine('vines_back', 'loop', N[0], 1, 1.3, 0),
    vine('vines2_back', 'loop', N[0], 1, 1.1, 150),
    vine('vines', 'loop', N[1], 1, 1.2, 0),
    vine('vines2', 'loop', N[2], 1, 1.0, 150),
    vine('vines_back_out', 'outro', N[0], 1, 1.3, 0),
    vine('vines_out', 'outro', N[1], 1, 1.2, 0),
    ...cageLayers,
    {
      // A ring pulse squeezes in along the ground once per beat (1 s, two per loop period): the grip tightening.
      id: 'squeeze_back', phase: 'loop', ...at, loop: true, rate: 1, bursts: [{ time: 0, count: 1 }], maxParticles: 2, lifetime: 0.5, size: 1.75,
      colorOverLifetime: bandsAt([[0, N[0], 0.9], [0.6, N[0], 0.6]]), sizeOverLifetime: [[0, 1], [0.7, 0.55], [1, 0.5]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      id: 'squeeze', phase: 'loop', ...at, loop: true, rate: 1, bursts: [{ time: 0, count: 1 }], maxParticles: 2, lifetime: 0.5, size: 1.65,
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.3, N[2], 1], [0.6, N[1], 0.8]]), sizeOverLifetime: [[0, 1], [0.7, 0.55], [1, 0.5]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Proc: dirt puffs kicked up with the roots.
      id: 'dirt', phase: 'proc', anchor: 'source', loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0.02, count: 5 }],
      lifetime: [0.45, 0.55], speed: [0.6, 1], size: [0.24, 0.3], shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 0.6, 0], gravity: 1.5, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, EARTH[1], 0.9], [0.45, EARTH[0], 0.75], [0.8, EARTH[0], 0.35]]),
      sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    },
    {
      // Small leaves popping off the cage now and then (2 per second, 4 per loop period).
      id: 'leaves', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, rate: 2, bursts: [{ time: 0, count: 1 }],
      lifetime: [0.7, 0.9], speed: [0.3, 0.6], size: [0.13, 0.16], shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0.2, 0.9, 0], gravity: 1, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.4, N[2], 1], [0.75, N[1], 0.8]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    },
  ],
  rigView: 'elevated',
});
