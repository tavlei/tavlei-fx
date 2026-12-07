// environment_loop/power_core, toon (fire, lightning; idle): a glowing energy core floats over a squat iron cradle. The
// core is a ball of flat bands (a dark rim, two mid bands stepped up to the left, a near-white heart,
// the brightest value); it beats four times a period with a small squash-and-stretch pop. Two iron prongs lean out of the
// cradle round it, and fat three-band arcs (navy edge, mid band, white core) keep jumping from the core to a prong
// tip or the cup lip, each held a moment and thinned out; a few motes drift round it; tiny crackle stars wink round it; a faint halo hums and the light pulses with the beat.
// Seamless loop: one loop phase of P s; the core, cradle and halo live one period with periodic curves (the same value
// at both ends); the crackle is a constant stream of short lives;
// every arc dies inside its period. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml ramps, dark to light, muted a little for the idle tier. */
const FIRE = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.15)) as unknown as Palette;
const LIGHTNING = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'].map((c) => mute(c, 0.15)) as unknown as Palette;
const IRON = ['#262230', '#4c4858', '#6c6878'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);

const P = 2.4; // loop period
const BEATS = 5; // core breaths per period (~0.5 s each)
const LIFE = P + 0.06; // one particle per period, overlapping the next a hair
const CL = 0.05; // carrier life
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const tube = (rb: number, rt: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: rb, radiusTop: rt, height: h, segments: 24 });
const boltTex = (layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_b_${layer}.png` });

/** A periodic breath over a life of LIFE (curve t in 0..1 of LIFE): from `low` a quick swell to `peak`, then an easy
 * settle back to `low`, BEATS times; the same value at both ends. */
const beat = (peak: number, low: number): Curve => {
  const pts: Curve = [[0, low]];
  const span = P / BEATS;
  for (let i = 0; i < BEATS; i++) {
    const t0 = (i * span + 0.05) / LIFE;
    const mid = (peak + low) / 2;
    pts.push([t0, low], [t0 + 0.07 / LIFE, peak], [t0 + 0.2 / LIFE, mid], [t0 + 0.4 / LIFE, low]);
  }
  pts.push([1, low]);
  return pts;
};

const loop = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  sub: true, anchor: 'source', loop: false, maxParticles: 3, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
const carrier = (id: string, offset: Vec3, subs: string[]): Emitter => loop({
  id, lifetime: CL, size: 0.01, velocity: carry(offset, CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const part = (id: string, mesh: ReturnType<typeof tube>, color: string): Emitter => sub({
  id, lifetime: LIFE, size: 1, textureSheet: FLAT, colorOverLifetime: bandsAt([[0, color, 1]]),
  render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'back', order: -1 },
});

// Prongs: iron claws rising from the cup and leaning out round the core; arcs jump from the core to their tips.
const PRONG_LEN = 0.95;
const PRONGS: [x: number, lean: number][] = [[-0.36, 24], [0.36, -24]];
/** Tip of a prong (from the core centre): its base sits on the cup rim at y = -0.56. */
const tipOf = ([x, lean]: [number, number]): Vec3 => {
  const r = (lean * Math.PI) / 180;
  return [x - Math.sin(r) * PRONG_LEN, -0.56 + Math.cos(r) * PRONG_LEN, 0];
};

/** Arc targets (from the core centre): the two prong tips and the cup lip below. */
const TARGETS: Vec3[] = [...PRONGS.map(tipOf), [0.2, -0.74, 0]];
/** Arcs: [time in the loop, target index]. Staggered so one or two arcs show in most frames; each is held ~2 frames
 * and shrinks out; the last dies before the seam. */
const ARCS: [number, number][] = [[0.18, 0], [0.55, 2], [0.62, 1], [0.95, 0], [1.3, 1], [1.38, 2], [1.7, 0]];
const ARC_LIFE = 0.45;
/** Carriers to the targets, one per target, firing that target's arcs. */
const arcCarriers = (): Emitter[] => TARGETS.map((p, k) => ({
  ...carrier(`at_tip${k}`, p, ['out', 'body', 'core'].map((b) => `arc${k}_${b}`)),
  maxParticles: 4, bursts: ARCS.filter(([, j]) => j === k).map(([time]) => ({ time: +(time - 2 / 60).toFixed(3), count: 1 })),
}));
/** Three bands of a bolt (dark navy edge, element mid, white core), head at the target, tail into the core. Fat; it
 * holds, then thins to nothing (size -> 0) at full opacity. */
const arcs = (L: Palette): Emitter[] => TARGETS.flatMap((tip, k) => {
  const d = Math.hypot(tip[0], tip[1]);
  const u: Vec3 = [tip[0] / d, tip[1] / d, 0];
  const from = 0.08; // starts inside the core, so the bolt reads as leaving it
  const len = d - from;
  const v = 0.12; // a slow drift along the arc: sets its axis; length = size + speed * stretch
  return (['out', 'body', 'core'] as const).map((layer, i) => {
    const color = layer === 'out' ? L[0] : layer === 'body' ? L[2] : L[4];
    const w = [0.58, 0.46, 0.28][i]!;
    return sub({
      id: `arc${k}_${layer}`, lifetime: ARC_LIFE, size: w, maxParticles: 4, velocity: [u[0] * v, u[1] * v, 0],
      colorOverLifetime: bandsAt([[0, color, 1]]),
      sizeOverLifetime: [[0, 0.7], [0.06, 1.1], [0.14, 1], [0.6, 1], [0.82, 0.55], [1, 0]],
      render: { mode: 'stretched', stretch: (len - w) / v, texture: boltTex(layer), blend: 'alpha', intensity: 1, order: 2 + i },
    });
  });
});

/** Core bands: [id, ramp stop, size, offset from the centre]. */
const CORE: [string, number, number, Vec3][] = [
  ['core_rim', 0, 0.9, [0, 0, 0]],
  ['core_body', 1, 0.8, [0, 0, 0]],
  ['core_mid', 2, 0.62, [-0.045, 0.045, 0]],
  ['core_hi', 3, 0.4, [-0.08, 0.08, 0]],
  ['core_heart', 4, 0.2, [-0.1, 0.1, 0]],
];

const build = (L: Palette): Emitter[] => [
  // Halo: the only soft layer, low alpha, beating with the core.
  loop({
    id: 'halo', lifetime: LIFE, size: 2.0, colorOverLifetime: bandsAt([[0, L[2], 0.03]]), sizeOverLifetime: beat(1.1, 0.92),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // The cradle under the core: a squat iron cup on a stem, with a lighter lip.
  carrier('at_stem', [0, -1.0, 0], ['stem']),
  carrier('at_cup', [0, -0.78, 0], ['cup', 'lip']),
  part('stem', tube(0.3, 0.14, 0.24), IRON[0]),
  part('cup', tube(0.18, 0.46, 0.24), IRON[1]),
  sub({
    id: 'lip', lifetime: LIFE, size: 1, textureSheet: FLAT, colorOverLifetime: bandsAt([[0, IRON[2], 1]]),
    render: { mode: 'mesh', mesh: tube(0.47, 0.47, 0.05), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'back', order: -1 },
  }),
  // Prongs (under the core): a dark shell tube and an iron tube each, leaning out.
  ...PRONGS.map(([x, lean], k) => carrier(`at_prong${k}`, [x, -0.56, 0], [`prong${k}`])),
  ...PRONGS.flatMap(([, lean], k) => [
    { ...part(`prong${k}`, tube(0.06, 0.035, PRONG_LEN), IRON[1]), rotation3d: [0, 0, lean] as [number, number, number] },
  ]),
  // The core: a toon-shaded ball of flat bands that beats. A dark rim and the body share the centre; the lighter bands
  // sit up and to the left in steps (a lit ball, not a target), each placed by a carrier.
  ...CORE.map(([id, , , off]) => carrier(`at_${id}`, off, [id])),
  ...CORE.map(([id, band, size]) => sub({
    id, lifetime: LIFE, size, colorOverLifetime: bandsAt([[0, L[band], 1]]),
    // The heart swells most, so the core flares brighter on every breath.
    sizeOverLifetime: band === 4 ? beat(1.5, 0.9) : band === 3 ? beat(1.2, 0.92) : beat(1.08, 0.92),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // Crackle: tiny stars winking round the core.
  loop({
    id: 'crackle', lifetime: [0.08, 0.1], size: [0.08, 0.11], rate: 14, bursts: [], maxParticles: 6,
    shape: { type: 'sphere', radius: 0.55 }, rotation: [0, 90],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.5, L[2], 1]]), sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Motes: two or three small sparks of the core drifting slowly round it; a steady stream, they shrink out.
  loop({
    id: 'motes', lifetime: [0.8, 1.0], size: [0.09, 0.12], rate: 3, bursts: [{ time: 0, count: 2 }], maxParticles: 5,
    shape: { type: 'sphere', radius: 0.62 }, speed: [0.12, 0.22], noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.4, L[3], 1], [0.75, L[2], 1]]), sizeOverLifetime: [[0, 0], [0.12, 1], [0.75, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  ...arcCarriers(),
  ...arcs(L),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

/** Light: beats with the core; the same value at both ends of the loop. */
const lightCurve = (): [number, number][] => {
  const pts: [number, number][] = [[0, 0.8]];
  for (let i = 0; i < BEATS; i++) {
    const t0 = ((i * P) / BEATS + 0.05) / P;
    pts.push([t0, 0.8], [t0 + 0.07 / P, 1.3], [t0 + 0.4 / P, 0.8]);
  }
  pts.push([1, 0.8]);
  return pts;
};

export default defineEffect({
  id: 'environment_loop/power_core',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 7,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: {
    lightning: { gradients: grads(LIGHTNING) },
    fire: { gradients: grads(FIRE) },
  },
  emitters: build(LIGHTNING),
  lights: [{ id: 'hum', anchor: 'source', phase: 'loop', color: 'element', intensity: lightCurve(), range: 2.4 }],
});
