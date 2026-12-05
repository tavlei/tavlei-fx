// status/charm, toon, arcane: a charmed unit. Loop: small pink hearts pop out above the head one after another, left
// then right, bob over the top of a slow arc (rise, hang, sink) and shrink away, with tiny sparkles twinkling around
// them. Proc (the charm lands or is re-applied): a big heart pops above the head with a scale overshoot, a near-white
// flash heart inside it, a thin ring snaps out and sparkles burst. Outro: one last pale heart drifts up and deflates.
// Basic tier: small, two flat bands (magenta rim, pale pink face). Numbers are art, tuned by eye on the factory
// renders; none is a target.
//
// Hearts are flat meshes: a procedural crescent with radius ~0 and width 1 folds through its centre into a petal whose
// tip sits on the particle; two petals leaning +-LEAN make a heart. Both petals of a heart are separate emitters with
// the same deterministic motion (fixed launch velocity and gravity, no randomness), so they stay together. A heart is
// launched from the body centre hidden (size 0) and shows only near the top of its arc, above the head.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of arcane, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;
const LEAN = 20;
const ARC = 76;
const RIM_ARC = 90;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** A flat petal mesh, tip on the particle, pointing up and turned `turn` degrees off vertical. */
const petal = (arc: number, turn: number) => ({
  textureSheet: FLAT,
  rotation3d: [90, -90 - turn, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: 0.001, width: 1, arc, segments: 40 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  },
});

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

type HeartDef = {
  id: string; phase: 'loop' | 'proc' | 'outro'; size: number; tilt: number; life: number; velocity: Vec3; gravity: number;
  sizeCurve: Curve; rim: Gradient; face: Gradient; loop?: Partial<Emitter>;
};
/** A heart: rim petals (wider, a little larger) under face petals, all with the same motion. */
const heart = (h: HeartDef): Emitter[] => {
  const base = {
    phase: h.phase, lifetime: h.life, velocity: h.velocity, gravity: h.gravity, sizeOverLifetime: h.sizeCurve,
    bursts: [{ time: 0, count: 1 }], ...h.loop,
  };
  return [
    em({ id: `${h.id}_rim_l`, ...base, size: h.size * 1.12, colorOverLifetime: h.rim, ...petal(RIM_ARC, h.tilt + LEAN) }),
    em({ id: `${h.id}_rim_r`, ...base, size: h.size * 1.12, colorOverLifetime: h.rim, ...petal(RIM_ARC, h.tilt - LEAN) }),
    em({ id: `${h.id}_l`, ...base, size: h.size, colorOverLifetime: h.face, ...petal(ARC, h.tilt + LEAN) }),
    em({ id: `${h.id}_r`, ...base, size: h.size, colorOverLifetime: h.face, ...petal(ARC, h.tilt - LEAN) }),
  ];
};

/** Loop hearts: one every 0.6 s per side, launched from the body centre; hidden on the way up, pop in near the top of
 * the arc (y ~0.6), hang (bob) and sink a little while shrinking away. */
const HEART_LIFE = 0.95;
const BOB: Curve = [[0, 0], [0.24, 0], [0.32, 1.25], [0.42, 0.95], [0.52, 1.03], [0.62, 1], [0.86, 0.9], [1, 0]];
const loopHeart = (p: Palette, id: string, side: number, delay: number): Emitter[] => heart({
  id, phase: 'loop', size: 0.24, tilt: -16 * side, life: HEART_LIFE, velocity: [0.55 * side, 2.75, 0], gravity: 4.4,
  sizeCurve: BOB,
  rim: bandsAt([[0, p[2], 1]]),
  face: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  loop: { loop: true, rate: 1 / 0.6, maxParticles: 3, bursts: [{ time: delay, count: 1 }] },
});

const build = (p: Palette): Emitter[] => [
  ...loopHeart(p, 'heart_a', -1, 0),
  ...loopHeart(p, 'heart_b', 1, 0.3),
  // Sparkles: tiny four-point stars twinkle around the hearts (launched hidden from the body, shown near the head).
  em({
    id: 'sparkles', phase: 'loop', loop: true, maxParticles: 8, lifetime: [0.5, 0.6], size: [0.07, 0.1], rate: 7,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 1.8, 0], rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.45, 0], [0.55, 1.25], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Proc anticipation: a short pink streak shoots up from the body to where the big heart pops.
  em({
    id: 'pop_rise', phase: 'proc', lifetime: 0.17, size: 0.13, bursts: [{ time: 0, count: 1 }], velocity: [0, 5.4, 0], gravity: 18,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.6, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Proc: a big heart pops above the head (overshoot, settle, shrink away); its face flashes near-white first.
  ...heart({
    id: 'pop', phase: 'proc', size: 0.46, tilt: 0, life: 0.5, velocity: [0, 5.4, 0], gravity: 18,
    sizeCurve: [[0, 0], [0.26, 0], [0.34, 1.4], [0.46, 0.92], [0.56, 1.05], [0.66, 1], [1, 0]],
    rim: bandsAt([[0, p[2], 1], [0.7, p[1], 1]]),
    face: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.75, p[2], 1]]),
  }),
  // Proc: a thin ring snaps out behind the big heart as it pops (launched the same way, shown at the top).
  em({
    id: 'pop_ring', phase: 'proc', lifetime: 0.5, size: 0.9, bursts: [{ time: 0, count: 1 }], velocity: [0, 6.2, 0], gravity: 18,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.62, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.34, 0.35], [0.55, 1], [0.8, 1.15], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Proc: sparkles burst out from the pop and fall (launched hidden with the heart, shown from its pop).
  em({
    id: 'pop_sparkles', phase: 'proc', maxParticles: 10, lifetime: [0.55, 0.62], size: [0.09, 0.13], speed: [1.4, 2],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 6.2, 0], gravity: 16,
    rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1], [0.82, p[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.4, 0], [0.48, 1.25], [0.62, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Outro: the charm wears off: one last pale heart drifts up slowly and deflates (lower value and opacity).
  ...heart({
    id: 'fade', phase: 'outro', size: 0.22, tilt: 0, life: 0.6, velocity: [0, 3.2, 0], gravity: 5,
    sizeCurve: [[0, 0], [0.3, 0], [0.4, 1.05], [0.55, 1], [1, 0]],
    rim: bandsAt([[0, p[2], 0.7], [0.6, p[2], 0.45]]),
    face: bandsAt([[0, p[3], 0.7], [0.6, p[3], 0.45]]),
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/charm',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: grads(ARCANE) } },
  emitters: build(ARCANE),
});
