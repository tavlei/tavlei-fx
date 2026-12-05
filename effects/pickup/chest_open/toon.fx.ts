// pickup/chest_open, toon, holy: a treasure chest opens. Loop (idle, the chest still shut): a thin slit of light leaks
// along the lid crack and pulses, with a small glint and a few motes seeping up. Proc (the lid opens): the slit widens
// (anticipation), flashes near-white, and a fan of flat golden rays bursts up from the opening with a scale pop, a flat
// shock ring spreads across the lid plane, a halo rises out of the chest and hangs above it, sparkles fly up and slow,
// and pale motes drift up last. Basic tier: small, low saturation. Numbers are art, tuned by eye on the factory renders;
// none is a target.
//
// Rays and slit are flat meshes: a procedural crescent with radius ~0 and width 1 folds through its centre into a thin
// petal whose base sits on the particle, so every ray starts at the opening. `FLAT` holds the inner cell of `disc` so a
// mesh is one solid colour.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of holy, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral: the taxonomy neutral ramp shifted one band darker in the middle (rim #3a3a40, body #a8a8b0), so the grey heart and rays read on light ground. */
const NEUTRAL: Palette = ['#26262b', '#3a3a40', '#6b6b73', '#a8a8b0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;
const PROC_END = 0.8;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const RAY_ARC = 9;

/** A flat petal mesh, base on the particle, pointing up and turned `turn` degrees off vertical. */
const petal = (arc: number, turn: number, blend: 'alpha' | 'additive' = 'alpha') => ({
  textureSheet: FLAT,
  rotation3d: [90, -90 - turn, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: 0.001, width: 1, arc, segments: 24 },
    texture: 'disc' as const, blend, intensity: 1, cull: 'none' as const,
  },
});
/** A flat ring (or disc, inner 0) lying on the lid plane, tipped `tilt` degrees toward the camera: an ellipse. */
const flatRing = (tilt: number, inner: number) => ({
  textureSheet: FLAT,
  rotation3d: [tilt, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer: 1, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  },
});

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', ...o,
});

/** Burst time of the lid opening (after the slit anticipation). */
const OPEN = 0.12;
const RAY_POP: [number, number][] = [[0, 0.15], [0.12, 1.18], [0.26, 1], [0.75, 0.92], [1, 0]];

/** The ray fan: long outer rays (mid gold) and thin near-white cores on the same angles, plus short rays between. */
const LONG = [-54, -27, 0, 27, 54];
const SHORT = [-40, -13, 13, 40];

const build = (p: Palette): Emitter[] => [
  // Bloom: a low additive glow over the opening during the burst (the only soft layer).
  em({
    id: 'bloom', phase: 'proc', lifetime: 0.45, size: 1.4, bursts: [{ time: OPEN, count: 1 }],
    colorOverLifetime: [{ t: 0, color: p[3], a: 0.25 }, { t: 0.4, color: p[3], a: 0.12 }, { t: 1, color: p[2], a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.05], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Short rays between the long ones (random angles): pale gold, shorter lived (they die first).
  em({
    id: 'ray_short', phase: 'proc', maxParticles: 5, lifetime: [0.4, 0.46], size: [0.62, 0.78],
    bursts: [{ time: OPEN + 0.02, count: 4 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 0.8]]),
    sizeOverLifetime: RAY_POP, ...petal(RAY_ARC, 0), rotation3d: [90, [-135, -45], 0],
  }),
  // Long rays: the fan's silhouette, mid gold stepping down to dark gold as they retract.
  ...LONG.map((turn, i) => em({
    id: `ray_l${i}`, phase: 'proc', lifetime: 0.6 - 0.04 * Math.abs(i - 2), size: 1.15 - 0.1 * Math.abs(i - 2),
    bursts: [{ time: OPEN, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.62, p[1], 1]]),
    sizeOverLifetime: RAY_POP, ...petal(RAY_ARC, turn),
  })),
  // Anticipation: the lid crack widens, a flat slit of light, then it flashes near-white as the lid opens.
  em({
    id: 'crack', phase: 'proc', lifetime: OPEN + 0.1, size: 0.5, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[4], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.5, 0.85], [0.55, 1.35], [1, 0.4]], ...flatRing(3.5, 0),
  }),
  // Shock ring: a thin flat ring spreads across the lid plane from the opening and thins away.
  em({
    id: 'shock', phase: 'proc', lifetime: 0.4, size: 0.78, bursts: [{ time: OPEN, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[2], 1], [0.55, p[1], 0.75]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 0.9], [1, 1.1]], ...flatRing(16, 0.9),
  }),
  // Halo: a gold ring rises out of the chest, slows and hangs above it, then fades (gravity bends the rise).
  em({
    id: 'halo', phase: 'proc', lifetime: 0.6, size: 0.34, bursts: [{ time: OPEN + 0.04, count: 1 }],
    velocity: [0, 3.2, 0], gravity: 7, space: 'world',
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[2], 1], [0.7, p[2], 0.65]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.35, 1], [0.85, 1], [1, 0]], ...flatRing(22, 0.82),
  }),
  // Sparkles: stars thrown up out of the opening; they slow and step down in value.
  em({
    id: 'sparkles', phase: 'proc', maxParticles: 12, lifetime: [0.45, 0.6], size: [0.09, 0.14], speed: [0.5, 1.1],
    bursts: [{ time: OPEN + 0.03, count: 9 }], shape: { type: 'cone', angle: 35, radius: 0.15 },
    space: 'world', velocity: [0, 1.6, 0], gravity: 1.4, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.3, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Residue: pale motes drift up after the rays are gone, lower value and opacity.
  em({
    id: 'motes', phase: 'proc', maxParticles: 10, lifetime: [0.45, 0.55], size: [0.05, 0.07], rate: 0,
    bursts: [{ time: OPEN + 0.12, count: 6 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.55, 0],
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0], [0.15, 1], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Idle: light leaks along the shut lid: a thin flat slit that swells on a slow beat.
  em({
    id: 'leak', phase: 'loop', loop: true, maxParticles: 3, lifetime: 0.82, size: 0.42, rate: 1.3,
    bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1]]),
    sizeOverLifetime: [[0, 0.85], [0.15, 1.1], [0.35, 0.95], [1, 0.85]], ...flatRing(2.5, 0),
  }),
  // Idle: short faint rays peek out of the crack now and then (light pressing to get out).
  em({
    id: 'peek', phase: 'loop', loop: true, maxParticles: 4, lifetime: [0.4, 0.5], size: [0.3, 0.42], rate: 3.75,
    bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.8], [0.5, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [0.45, 1], [1, 0]],
    ...petal(RAY_ARC, 0), rotation3d: [90, [-130, -50], 0],
  }),
  // Idle: a small glint pops on the crack between swells.
  em({
    id: 'glint', phase: 'loop', loop: true, maxParticles: 2, lifetime: 0.3, size: 0.2, rate: 1.25,
    bursts: [{ time: 0.45, count: 1 }], shape: { type: 'sphere', radius: 0.16 }, rotation: [-10, 10],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Idle: a few motes seep up from the crack.
  em({
    id: 'seep', phase: 'loop', loop: true, maxParticles: 6, lifetime: [0.9, 1.2], size: [0.045, 0.065], rate: 5,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.4, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.55, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0], [0.15, 1], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/chest_open',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: PROC_END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: grads(HOLY) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(HOLY),
});
