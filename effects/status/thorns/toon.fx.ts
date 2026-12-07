// status/thorns, toon (nature; basic): a thorns buff. Loop (from t = 0, no intro): one solid tapered vine body round
// the unit (a dark outline cone a size up, a solid green fill, pale vine strands and dark twist lines on top) with
// thorns poking out on both sides (pale green spikes tapering outward, each on a dark outline a size up); on each beat
// two thorn tips flick a pale glint, and a small leaf drops off now and then. Proc (the unit is hit): thorns jab back
// at the attacker (+x, the `to` side): a pale star pops on the body at the hit, a hard 2-band green ring snaps out and a
// short fan of thorn darts jabs out of the hit side and shrinks close to the body. Outro: the body and thorns hold in
// place, then shrink away in the last ~15% of the outro. Loop layers are held identical short copies (constant colour
// and size), so the loop has no seam. Small and low saturation (basic tier). Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Nature ramp of taxonomy/element.yaml, dark to light; the middle bands muted for the basic tier. */
const N = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'].map((c, i) => (i > 0 && i < 4 ? mute(c, 0.25) : c)) as
  [string, string, string, string, string];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a = 1): Gradient => bandsAt([[0, color, a]]);
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

// Round 2: no intro phase. The vine is on the body from frame 1 (the hit flare is a proc one-shot on top of it), and the
// outro layers hold past the last sampled frame, then shrink away, so f12 -> f1 has no seam.
const LOOP_END = 2.4;
const END = LOOP_END + 0.6;
const SEED = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const bill = (texture: 'puff' | 'ring_hard' | 'star' | 'crescent', order: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order,
});
/** An unseen carrier that flies to `at` and fires `subs` there on death. */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('puff', 0), ...o,
});

type Mode = 'hold' | 'out';
const MODES: Mode[] = ['hold', 'out'];
const timing = (m: Mode, delay = 0): Partial<Emitter> => (m === 'hold'
  ? { phase: 'loop', loop: true, rate: 20, bursts: [{ time: 0, count: 1 }], maxParticles: 3 }
  : { phase: 'outro', bursts: [{ time: delay, count: 1 }], maxParticles: 1 });
const LIFE: Record<Mode, number> = { hold: 0.1, out: END - LOOP_END - SEED };
/** Outro: hold at full size under the last sampled frame, then shrink away over the last few frames. */
const FADE_OUT: Curve = [[0, 1], [0.84, 1], [0.92, 0.6], [1, 0]];

// ---- The vine body: one solid tapered cone in flat bands (round 2: it was noise-cut strands with holes). A dark
// outline cone a size up behind a solid green cone, then pale vine strands (noise-cut) and dark twist lines on the
// front only, so the body is one bold silhouette with vine texture inside it.
type Band = 'outline' | 'fill' | 'light' | 'twist';
const BANDS: Band[] = ['outline', 'fill', 'light', 'twist'];
const COLOR: Record<Band, string> = { outline: N[0], fill: N[1], light: N[2], twist: N[0] };
/** Radius added to the cone, and a nudge toward the camera so the inner bands draw over the fill. */
const GROW: Record<Band, number> = { outline: 0.045, fill: 0, light: -0.035, twist: -0.03 };
const LIFT: Record<Band, number> = { outline: -0.1, fill: 0, light: 0.05, twist: 0.06 };
/** Draw order per band: the web batches do not depth-sort these, so the stack is set by order. */
const ORDER: Record<Band, number> = { outline: 1, fill: 2, light: 3, twist: 3 };
const distort = { node: 'distortion' as const, strength: 0.1, scale: 1.5, scroll: [0, 0] as [number, number] };
const cut = (seed: number, at: number, scale: number): MaterialStack => ({
  nodes: [distort, { node: 'noise' as const, scale, scroll: [0, 0] as [number, number], octaves: 1 as const, seed },
    { node: 'dissolve', from: at, to: at, edge: 0, edgeColor: '#000000' }],
});
const materials: Record<string, MaterialStack> = { vine_light: cut(21, 0.7, 4), vine_twist: cut(7, 0.8, 3) };
const MATERIAL: Partial<Record<Band, string>> = { light: 'vine_light', twist: 'vine_twist' };
/** One thin middle row of the `disc` mask, held: opaque round the shell; noise cells tall and narrow (upright vines). */
const STRIP = { cols: 1, rows: 15, mode: 'fps' as const, fps: 0.0001, startFrame: 7 };
const FEET: Vec3 = [0, -0.95, 0];
/** The body narrows from the feet to a bundle over the shoulders (a vine cocoon). */
const SHELL_R0 = 0.42;
const SHELL_R1 = 0.12;
const SHELL_H = 1.65;
const shell = (b: Band, m: Mode): Emitter => em({
  id: `shell_${b}_${m}`, sub: true, lifetime: LIFE[m], size: 1, maxParticles: 3, bursts: [{ time: 0, count: 1 }],
  textureSheet: STRIP, colorOverLifetime: flatC(COLOR[b]), sizeOverLifetime: m === 'out' ? FADE_OUT : undefined,
  render: {
    mode: 'mesh', texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: ORDER[b],
    ...(MATERIAL[b] ? { material: MATERIAL[b] } : {}),
    mesh: { procedural: 'cone', radiusBottom: SHELL_R0 + GROW[b], radiusTop: SHELL_R1 + GROW[b], height: SHELL_H + 2 * Math.max(GROW[b], 0), segments: 32 },
  },
});
const shellSeeds = (m: Mode): Emitter[] => BANDS.map((b) =>
  carrier(`shell_${b}_seed_${m}`, [FEET[0], FEET[1], FEET[2] + LIFT[b]], [`shell_${b}_${m}`], timing(m)));

// ---- Thorns: pale spikes poking out of the shell. A stretched `streak` is drawn with its point at the particle (the
// front, along the velocity) and its round end behind it, so each thorn sits at its tip and drifts slowly outward: the
// round end hides in the vines. The outline band is fired a little further out (its own carrier) and is longer, so it
// shows round the point as well as along the sides.
type Thorn = { base: Vec3; dir: [number, number]; len: number };
const THORNS: Thorn[] = [
  { base: [-0.34, 0.42, 0], dir: [-1, 0.55], len: 0.28 },
  { base: [0.33, 0.32, 0], dir: [1, 0.35], len: 0.3 },
  { base: [-0.37, -0.02, 0], dir: [-1, 0.1], len: 0.32 },
  { base: [0.38, -0.14, 0], dir: [1, -0.05], len: 0.28 },
  { base: [-0.4, -0.52, 0], dir: [-1, -0.25], len: 0.24 },
  { base: [0.4, -0.6, 0], dir: [1, -0.3], len: 0.24 },
  { base: [-0.12, 0.6, 0.05], dir: [-0.35, 1], len: 0.24 },
  { base: [0.14, 0.6, 0.05], dir: [0.4, 1], len: 0.22 },
];
const DRIFT = 0.1;
/** How far the round end reaches inside the shell. */
const SINKS = 0.26;
/** Thorn bands: [size (the streak's visible width is a quarter of it), reach past the point, colour, order]. */
const THORN_BANDS = { ol: [0.46, 0.03, N[0], -1], body: [0.26, 0, N[3], 0] } as const;
const unit = (d: [number, number]): Vec3 => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l, 0]; };
const thornBand = (i: number, t: Thorn, m: Mode, part: 'ol' | 'body'): Emitter => {
  const u = unit(t.dir);
  const [size, reach, color, order] = THORN_BANDS[part];
  const len = t.len + SINKS + 2 * reach;
  if (len <= size) throw new Error(`thorn ${i} ${part}: length ${len} must exceed size ${size} (a negative stretch flips the sprite)`);
  return em({
    id: `thorn${i}_${part}_${m}`, sub: true, lifetime: LIFE[m], size, maxParticles: 3, bursts: [{ time: 0, count: 1 }],
    velocity: [u[0] * DRIFT, u[1] * DRIFT, 0], colorOverLifetime: flatC(color),
    sizeOverLifetime: m === 'out' ? FADE_OUT : undefined,
    render: { mode: 'stretched', stretch: (len - size) / DRIFT, texture: 'streak', blend: 'alpha', intensity: 1, order },
  });
};
const thornAt = (t: Thorn, past: number): Vec3 => {
  const u = unit(t.dir);
  return [t.base[0] + u[0] * (t.len + past), t.base[1] + u[1] * (t.len + past), t.base[2]];
};
const thornEmitters = (i: number, t: Thorn, m: Mode): Emitter[] => {
  const tm = timing(m);
  return (['ol', 'body'] as const).flatMap((part) => [
    carrier(`thorn${i}_${part}_seed_${m}`, thornAt(t, THORN_BANDS[part][1]), [`thorn${i}_${part}_${m}`], tm),
    thornBand(i, t, m, part),
  ]);
};
const thornTip = (t: Thorn): Vec3 => { const p = thornAt(t, 0.01); return [p[0], p[1], p[2] + 0.02]; };

/** Tip glint: a pale star pops on a thorn tip and shrinks away over several frames, two per beat. */
const glint = em({
  id: 'glint', sub: true, lifetime: 0.24, size: 0.16, maxParticles: 4, bursts: [{ time: 0, count: 1 }], rotation: 15,
  colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1]]), sizeOverLifetime: [[0, 0.2], [0.2, 1.25], [0.45, 0.9], [1, 0]], render: bill('star', 4),
});
const GLINTS: [number, number][] = [[1, 0.2], [2, 0.2], [0, 1.2], [3, 1.2]];

/** Leaves: a small green crescent drops off the shell now and then, spinning, and shrinks away. */
const leaves = em({
  id: 'leaves', phase: 'loop', loop: true, lifetime: [0.8, 0.9], size: [0.13, 0.15], maxParticles: 4, rate: 1.5, bursts: [{ time: 0, count: 1 }],
  speed: [0.2, 0.4], shape: { type: 'sphere', radius: 0.42 }, velocity: [0, -0.2, 0], gravity: 0.8, rotation: [0, 360],
  colorOverLifetime: bandsAt([[0, N[2], 1], [0.6, N[1], 1]]), sizeOverLifetime: [[0, 0.2], [0.15, 1.15], [0.3, 1], [0.75, 0.8], [1, 0]],
  render: bill('crescent', 4),
});

// ---- Proc: thorns burst back at the attacker (+x).
const HIT: Vec3 = [0.38, 0.22, 0.12];
/** Round 2: darts stay short (they were far off the body in frame 2); they jab out of the hit side and shrink. */
const DART_V = 1.8;
const DART_DIRS: [number, number][] = [[1, 0.5], [1, 0.18], [1, -0.12], [1, -0.42], [0.75, 0.85]];
/** Darts: tapered streaks flying out head first; the outline band is fired a little ahead (its own carrier) so it shows
 * round the head as well as behind the point. */
const DART_BANDS = { ol: [0.34, 0.022, N[0], 4], body: [0.22, 0, N[3], 5] } as const;
const DART_SIZE: Curve = [[0, 0.5], [0.12, 1.2], [0.3, 1], [0.65, 0.8], [0.85, 0.45], [1, 0]];
const darts: Emitter[] = DART_DIRS.flatMap((d, k) => {
  const u = unit(d);
  return (['ol', 'body'] as const).flatMap((part) => {
    const [size, ahead, color, order] = DART_BANDS[part];
    const at: Vec3 = [HIT[0] + u[0] * ahead, HIT[1] + u[1] * ahead, HIT[2]];
    const id = `dart${k}_${part}`;
    return [
      carrier(`${id}_seed`, at, [id], { phase: 'proc', bursts: [{ time: 0.02, count: 1 }], maxParticles: 1 }),
      em({
        id, sub: true, lifetime: 0.26, size, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
        velocity: [u[0] * DART_V, u[1] * DART_V, 0], colorOverLifetime: part === 'ol' ? flatC(color) : bandsAt([[0, N[4], 1], [0.2, color, 1]]),
        sizeOverLifetime: DART_SIZE,
        render: { mode: 'stretched', stretch: (0.36 + 2 * ahead - size) / DART_V, texture: 'streak', blend: 'alpha', intensity: 1, order },
      }),
    ];
  });
});
const procParts: Emitter[] = [
  em({
    id: 'hit_ring_back', sub: true, lifetime: 0.24, size: 1.55, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, N[0], 1], [0.86, N[0], 0.5]]),
    sizeOverLifetime: [[0, 0.35], [0.35, 1.05], [1, 1.15]], render: bill('ring_hard', 4),
  }),
  em({
    id: 'hit_ring', sub: true, lifetime: 0.24, size: 1.44, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.3, N[3], 1], [0.86, N[3], 0.5]]),
    sizeOverLifetime: [[0, 0.35], [0.35, 1.05], [1, 1.15]], render: bill('ring_hard', 5),
  }),
  em({
    id: 'hit_star_back', sub: true, lifetime: 0.22, size: 0.62, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 10,
    colorOverLifetime: flatC(N[0]), sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.55, 0.85], [1, 0]], render: bill('star', 6),
  }),
  em({
    id: 'hit_star', sub: true, lifetime: 0.22, size: 0.46, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 10,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.55, 0.85], [1, 0]], render: bill('star', 7),
  }),
];

const emitters: Emitter[] = [
  // Thorn outlines (order -1) and bodies (0) under the shell (1), so their heads hide in the vines.
  ...MODES.flatMap((m) => THORNS.flatMap((t, i) => thornEmitters(i, t, m))),
  ...MODES.flatMap((m) => [...shellSeeds(m), ...BANDS.map((b) => shell(b, m))]),
  leaves,
  ...GLINTS.map(([i, t], k) => carrier(`glint_seed${k}`, thornTip(THORNS[i]!), ['glint'], { phase: 'loop', loop: true, bursts: [{ time: t, count: 1 }] })),
  glint,
  carrier('hit_seed', HIT, procParts.map((e) => e.id), { phase: 'proc', bursts: [{ time: 0, count: 1 }], maxParticles: 1 }),
  procParts[0]!, procParts[1]!,
  ...darts,
  procParts[2]!, procParts[3]!,
];

export default defineEffect({
  id: 'status/thorns',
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
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  materials,
  emitters,
});
