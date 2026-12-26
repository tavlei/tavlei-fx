// environment_loop/lava_flow, realistic (fire; idle): a slow, mostly crusted lava stream lying on the ground, crossing
// the frame from left to right, seen from the elevated rig view. Bottom to top: scorched black rock along both banks
// (the code-drawn ragged coat sheet, textures/procedural/zone_surface_coat.png, tinted near black); the molten stream
// (overlapping smooth blobs, textures/procedural/zone_puddle_pool.png, whose noise is mapped onto a muted blackbody ramp
// and warped, scrolling slowly downstream); a dark crust over it (the coat sheet again, its own noise cut into plates
// with a red-orange glowing edge where it cracks open onto the melt), scrolling at the same speed so the plates ride
// the current. Over the surface: a dull warm glow breathing on the banks, small flames licking up from the hottest
// cracks (generated fire loop, textures/flipbooks/k6lite/fire_torch_a_s702.png, on a blackbody ramp), thin dark fumes
// curling up (pre-lit procedural smoke columns a and b on a soot ramp), molten spatter that pops off the surface, arcs,
// lands, cools to dark chips and shrinks away, a few embers, a heat haze over the stream and a soft flickering light.
// Seamless loop: one loop phase of P s. Surface pieces are laid by hidden carriers each period at fixed spots, sizes
// and turns (so each period is identical) and the surface noise scrolls whole noise tiles per period. Fumes are
// prewarmed (carriers place puffs of every age at time 0). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

const COAT = { file: 'textures/procedural/zone_surface_coat.png' } as const;
const POOL = { file: 'textures/procedural/zone_puddle_pool.png' } as const;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const COL_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COL_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
/** The fire atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

type G = [t: number, color: string, a: number][];
const g = (keys: G): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const flat = (color: string, a = 1): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

/** Loop period (s) = the whole effect; 12 review frames, one every P / 12 s. */
const P = 16;
const STEP = 1 / 60;
/** The rig plays a loop at y = 1 m; the stream lies on the ground just above y = 0. */
const GROUND = -0.98;
const PLACE_LIFE = 0.05;

/** Stream centre line: a gentle meander across x. */
const mid = (x: number) => 0.17 * Math.sin(x * 1.7 + 0.4) - 0.05;
/** Stream half-width profile: swells and pinches, narrows to a rounded toe at the downstream (right) end. */
const half = (x: number) => (0.27 + 0.05 * Math.sin(x * 2.9 + 1.1)) * Math.min(1, Math.max(0.35, (1.75 - x) / 0.6));
const at = (x: number, dz = 0, up = 0.01): [number, number, number] => [x, GROUND + up, mid(x) + dz];

/** A hidden carrier that hops to `to` and fires `subs` there: at `times` each period, or steadily at `rate`. */
const hop = (id: string, subs: string[], to: [number, number, number], o: { times?: number[]; rate?: number; once?: boolean }): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: !o.once, maxParticles: 6, lifetime: PLACE_LIFE, speed: 0, size: 0.01,
  rate: o.rate ?? 0, bursts: (o.times ?? []).map((time) => ({ time, count: 1 })), shape: { type: 'point' }, space: 'world',
  velocity: carry(to, PLACE_LIFE), colorOverLifetime: flat('#000000', 0),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

// ---- the surface: pieces laid once per period at fixed spots, sizes and turns ----
/** Surface noise scroll: one whole noise period (8 cells) per loop period, so the flow has no seam. */
const FLOW = 16 / P;
/** Piece sizes: the noise scale is matched to each size so melt and crust flow at the same world speed. */
const MOLTEN_SIZE = 0.82;
const CRUST_SIZE = 0.78;
const MOLTEN_SCALE = 1.7;
const CRUST_SCALE = (MOLTEN_SCALE * CRUST_SIZE) / MOLTEN_SIZE;

type Piece = { x: number; dz: number; size: number; rot: number };
const piece = (id: string, p: Piece, render: Emitter['render'], color: Gradient): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2, lifetime: P + 1 / 60, speed: 0, size: p.size, rotation: p.rot,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  velocity: [0, 0, 0], colorOverLifetime: color, render: { ...render, mode: 'horizontal' },
});
/** Stream spots along x (deterministic jitter: no two pieces share size or turn). */
const XS = [-1.55, -1.12, -0.7, -0.28, 0.14, 0.56, 0.98, 1.4];
const jit = (k: number, a: number) => Math.sin(k * 12.9898 + a * 78.233) * 0.5;
const BANK: Piece[] = XS.map((x, k) => ({ x: x + 0.1 * jit(k, 1), dz: 0.06 * jit(k, 2), size: 1.2 + 0.2 * jit(k, 3), rot: (k * 67) % 360 }));
const MOLTEN: Piece[] = XS.map((x, k) => ({ x, dz: 0.04 * jit(k, 4), size: MOLTEN_SIZE, rot: 90 + 12 * jit(k, 5) }));
const CRUST: Piece[] = XS.map((x, k) => ({ x: x + 0.06 * jit(k, 6), dz: 0.05 * jit(k, 7), size: CRUST_SIZE, rot: 90 + 14 * jit(k, 8) }));
/** Levees: cooled, cracked rims along both banks (they do not flow). */
const LEVEE: Piece[] = [-1, 1].flatMap((side, s) =>
  XS.map((x, k) => ({ x: x + 0.2 * s + 0.08 * jit(k, 9 + s), dz: side * (half(x + 0.2 * s) + 0.03 * jit(k, 11 + s)), size: (0.45 + 0.1 * jit(k, 13 + s)) * Math.min(1, half(x + 0.2 * s) / 0.22), rot: (k * 97 + s * 40) % 360 })));
/** Glow breathing on the banks over one period: uneven beats, same value at both ends. */
const GLOW: Gradient = g([[0, '#7a3a1c', 0.24], [0.13, '#7a3a1c', 0.32], [0.3, '#6a3218', 0.2], [0.48, '#7a3a1c', 0.34], [0.66, '#6a3218', 0.22], [0.83, '#7a3a1c', 0.3], [1, '#7a3a1c', 0.24]]);

/** One carrier per period. Keep each piece through the wrap step until its replacement arrives. */
const lay = (e: Emitter, p: Piece): Emitter[] => [hop(`lay_${e.id}`, [e.id], at(p.x, p.dz), { times: [0] }), e];
const surface: Emitter[] = [
  ...BANK.flatMap((p, k) => lay(piece(`bank_${k}`, p, { mode: 'horizontal', texture: COAT, blend: 'alpha', intensity: 1, order: -3 }, flat('#16110f', 1)), p)),
  ...XS.filter((_, k) => k % 2 === 0).flatMap((x, k) => {
    const p = { x: x + 0.2, dz: 0, size: 2.1, rot: k * 40 };
    return lay(piece(`glow_${k}`, p, { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -3 }, GLOW), p);
  }),
  ...MOLTEN.flatMap((p, k) => lay(piece(`molten_${k}`, p, { mode: 'horizontal', texture: POOL, blend: 'alpha', intensity: 1, order: -2, material: 'molten' }, flat('#ffffff')), p)),
  ...CRUST.flatMap((p, k) => lay(piece(`crust_${k}`, p, { mode: 'horizontal', texture: COAT, blend: 'alpha', intensity: 1, order: -1, material: 'crust' }, flat('#ffffff')), p)),
  ...LEVEE.flatMap((p, k) => lay(piece(`levee_${k}`, p, { mode: 'horizontal', texture: COAT, blend: 'alpha', intensity: 1, order: -1, material: 'levee' }, flat('#ffffff')), p)),
];

// ---- above the surface ----
/** Flame licks from the hottest cracks: [x, dz, rate (/s)]. */
const LICKS: [number, number, number][] = [[-1.05, 0.04, 1.1], [-0.15, -0.06, 0.8], [0.62, 0.05, 1.3], [1.22, -0.03, 0.7]];
const flames: Emitter = {
  id: 'flame', sub: true, anchor: 'source', loop: false, maxParticles: 24, lifetime: [0.7, 1.2], speed: 0,
  size: [0.22, 0.4], rotation: [-8, 8], rate: 0, bursts: [{ time: 0, count: 1 }, { time: 0.18, count: 1 }],
  shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0.03, 0.14, 0],
  colorOverLifetime: white([[0, 0], [0.2, 0.85], [0.65, 0.7], [1, 0]]),
  sizeOverLifetime: [[0, 0.35], [0.3, 1], [1, 0.6]],
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
  render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'flame' },
};

/** Fumes: thin dark columns curling off the crust. Each spot alternates atlas a / b. */
const FUME_SPOTS: [x: number, dz: number, rate: number][] = [[-1.2, 0.05, 0.66], [-0.62, -0.06, 0.77], [-0.05, 0.04, 0.58], [0.42, -0.03, 0.81], [0.88, 0.06, 0.62], [1.3, -0.02, 0.72]];
const FUME_V: [number, number, number] = [0.1, 0.32, 0.02];
const FUME_SIZE: Curve = [[0, 0.5], [0.4, 1], [1, 1.45]];
const FUME_ALPHA: [number, number][] = [[0, 0], [0.2, 0.22], [0.6, 0.18], [0.88, 0.07], [1, 0]];
const fume = (id: string, tex: { file: string }, life: [number, number], sizeCurve: Curve, alpha: [number, number][], startFrame = 0, cycles = 1): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 16, lifetime: life, speed: [0, 0.04], size: [0.85, 1.15],
  rotation: [-8, 8], rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
  velocity: FUME_V, noise: { strength: 0.04, frequency: 0.5, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: white(alpha), sizeOverLifetime: sizeCurve,
  textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles, startFrame },
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material: 'fumes', order: 0 },
});
const FUME_LIFE: [number, number] = [3.6, 4.2];
const curveAt = (c: [number, number][], f: number): number => {
  if (f <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
const tail = (c: [number, number][], f: number, norm: boolean): [number, number][] => {
  const v0 = curveAt(c, f);
  const k = norm ? 1 / (v0 || 1) : 1;
  return [[0, v0 * k], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v * k])];
};
const fumes: Emitter[] = FUME_SPOTS.flatMap(([x, dz, rate], k) => {
  const tex = k % 2 ? COL_B : COL_A;
  // Each spot has its own lifetime and rate, so their puffs never fall into step.
  const LIFE: [number, number] = [FUME_LIFE[0] - 0.2 + 0.23 * (k % 4), FUME_LIFE[1] - 0.2 + 0.23 * (k % 4)];
  const base = fume(`fume_${k}`, tex, LIFE, FUME_SIZE, FUME_ALPHA);
  // Prewarm: puffs at the steady-state ages (one per 1 / rate s) placed at time 0 where they would be, mid-clip.
  const life = (LIFE[0] + LIFE[1]) / 2;
  const ages = Array.from({ length: Math.floor(life * rate + 0.5) }, (_, j) => (j + 0.15 + 0.13 * k) / rate).filter((a) => a < life - 0.3);
  const pre = ages.flatMap((a, j): Emitter[] => {
    const f = a / life;
    const c = curveAt(FUME_SIZE, f);
    const id = `fume_${k}_pre${j}`;
    const sub = fume(id + '_p', j % 2 ? (k % 2 ? COL_A : COL_B) : tex, [LIFE[0] - a, LIFE[1] - a], tail(FUME_SIZE, f, true), tail(FUME_ALPHA, f, false), Math.floor(52 * f), 1 - f);
    sub.size = [0.85 * c, 1.15 * c];
    return [hop(id, [sub.id], [x + FUME_V[0] * a, GROUND + FUME_V[1] * a, mid(x) + dz + FUME_V[2] * a], { times: [0], once: true }), sub];
  });
  return [hop(`fumes_${k}`, [base.id, 'fume_under'], at(x, dz, 0.05), { rate }), base, ...pre];
});

/** Underlight: the foot of each fume lit from below by the lava, warm plume shapes added over the soot that cool to
 * nothing within about half a metre (the lit tops stay the plume's own). */
const fumeUnder: Emitter = {
  ...fume('fume_under', COL_A, [1.2, 1.5], [[0, 0.5], [1, 0.95]], [[0, 0], [0.2, 0.32], [0.55, 0.16], [1, 0]]),
  maxParticles: 24, noise: undefined,
  render: { mode: 'billboard', texture: COL_A, blend: 'additive', intensity: 1, material: 'underlit', order: 0 },
};

/** Hot channels: one near-white thread of melt meandering down the middle of the stream, and a second, dimmer one along
 * part of it, drawn over the crust as additive streaks that run downstream; spots are close enough that the streaks
 * join into a continuous line. Each channel wanders around the stream's centre line by its own `wob`. */
const STREAK_V = 0.42;
type Channel = { id: string; x0: number; x1: number; wob: (x: number) => number; rate: number; size: [number, number]; color: Gradient };
const CHANNELS: Channel[] = [
  { id: 'hot', x0: -1.6, x1: 1.45, wob: (x) => 0.05 * Math.sin(x * 3.1 + 0.7) + 0.035 * Math.sin(x * 7.3 + 2), rate: 7, size: [0.09, 0.19],
    color: g([[0, '#fff6e0', 0], [0.15, '#fff2d0', 0.6], [0.5, '#ffd690', 0.48], [0.8, '#f89848', 0.28], [1, '#d85a1c', 0]]) },
  { id: 'warm', x0: -0.75, x1: 0.95, wob: (x) => -0.13 + 0.05 * Math.sin(x * 2.3 + 2.1), rate: 4.5, size: [0.08, 0.14],
    color: g([[0, '#ffe0a8', 0], [0.2, '#ffc878', 0.45], [0.6, '#f08a3a', 0.3], [1, '#c8501a', 0]]) },
];
const streaks: Emitter[] = CHANNELS.flatMap((c) => {
  const n = Math.round((c.x1 - c.x0) / 0.22);
  return Array.from({ length: n + 1 }, (_, k): Emitter[] => {
    const x = c.x0 + ((c.x1 - c.x0) * k) / n;
    const h = 0.01;
    const dzdx = (mid(x + h) + c.wob(x + h) - mid(x - h) - c.wob(x - h)) / (2 * h);
    const len = Math.hypot(1, dzdx);
    const sub: Emitter = {
      id: `${c.id}_${k}`, sub: true, anchor: 'source', loop: false, maxParticles: 10, lifetime: [0.45, 0.65], speed: 0,
      size: c.size, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.035 }, space: 'world',
      velocity: [STREAK_V / len, 0, (STREAK_V * dzdx) / len], colorOverLifetime: c.color,
      render: { mode: 'stretched', stretch: 0.45, texture: 'streak', blend: 'additive', intensity: 1, order: -1 },
    };
    return [hop(`${c.id}_lay${k}`, [sub.id], at(x, c.wob(x), 0.015), { rate: c.rate * (0.45 + 0.75 * (((k * 5) % 7) / 6)), times: [0.03 * k] }), sub];
  }).flat();
});

/** Spatter: a gas pocket pops, molten drops arc up, land, cool to dark chips and shrink away. [x, dz, times]. */
const POPS: [number, number, number[]][] = [
  [-0.5, 0.03, [0.4, 3.1, 6.8, 9.5, 13.2]],
  [0.85, -0.04, [1.6, 5.0, 8.3, 11.9, 14.6]],
];
const spatter: Emitter = {
  id: 'spatter', sub: true, anchor: 'source', loop: false, maxParticles: 24, lifetime: [1.3, 1.8], speed: [0.5, 0.9],
  size: [0.035, 0.06], rate: 0, bursts: [{ time: 0, count: 5 }], shape: { type: 'cone', angle: 35, radius: 0.04 },
  space: 'world', velocity: [0, 0.6, 0], gravity: 4,
  collision: { plane: 'ground', bounce: 0.15, dampen: 0.85, lifetimeLoss: 0 },
  colorOverLifetime: g([[0, '#fff0c8', 1], [0.08, '#ffb24a', 1], [0.22, '#d2561c', 1], [0.4, '#6a2410', 1], [0.6, '#2a1a14', 1], [1, '#221713', 1]]),
  sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
};
const popGlow: Emitter = {
  // The opened pocket: a short hot bloom on the surface where it burst.
  id: 'pop_glow', sub: true, anchor: 'source', loop: false, maxParticles: 4, lifetime: 0.7, speed: 0, size: 0.4,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', rotation: [0, 360],
  colorOverLifetime: g([[0, '#ffc870', 0.7], [0.25, '#e0702a', 0.45], [1, '#7a2a10', 0]]),
  sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
};

const EMBER: Gradient = g([[0, '#ffe2a8', 0], [0.06, '#ffd08a', 1], [0.25, '#e8823a', 1], [0.6, '#a83e18', 1], [1, '#3a160a', 0]]);
const embers: Emitter = {
  id: 'embers', sub: true, anchor: 'source', loop: false, maxParticles: 48, lifetime: [0.9, 1.5], speed: [0.1, 0.3],
  size: [0.026, 0.04], rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
  velocity: [0.1, 0.85, 0], gravity: 0.2, noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
  colorOverLifetime: EMBER,
  render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'alpha', intensity: 1.3, order: 1 },
};
const haze: Emitter = {
  id: 'haze', sub: true, anchor: 'source', loop: false, maxParticles: 10, lifetime: 2.4, speed: 0, size: 1.8,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 0.18, 0],
  colorOverLifetime: white([[0, 0], [0.3, 1], [0.75, 1], [1, 0]]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
};

const above: Emitter[] = [
  ...fumes, fumeUnder,
  ...LICKS.map(([x, dz, rate], k) => hop(`licks_${k}`, ['flame'], at(x, dz, 0.12), { rate, times: [k * 0.2] })),
  flames,
  ...[-0.9, 0.25, 1.15].map((x, k) => hop(`hazes_${k}`, ['haze'], at(x, 0, 0.55), { rate: 0.8, times: [0.05 * k, 1.2 + 0.05 * k] })),
  haze,
  ...POPS.map(([x, dz, times], k) => hop(`pops_${k}`, ['pop_glow', 'spatter'], at(x, dz, 0.03), { times })),
  popGlow, spatter,
  ...[-1.3, -0.55, 0.1, 0.7, 1.25].map((x, k) => hop(`ember_${k}`, ['embers'], at(x, 0.04 * (k % 2 ? 1 : -1), 0.05), { rate: 2.2 + 0.5 * (k % 3), times: [0.1 * k] })),
  embers,
];

/** Light: a slow uneven flicker over the period, same value at both ends. */
const flicker: [number, number][] = [
  [0, 1.1], [0.07, 0.95], [0.15, 1.25], [0.24, 1.0], [0.33, 1.2], [0.42, 0.9], [0.5, 1.15], [0.6, 0.98],
  [0.68, 1.28], [0.77, 1.0], [0.86, 1.18], [0.93, 0.96], [1, 1.1],
];

/** Melt brightness by noise: dark red skin, deep red, muted orange, yellow, white-yellow at the hottest (idle: muted). */
const MELT: Gradient = g([[0, '#2a0804', 1], [0.35, '#661806', 1], [0.5, '#a0300c', 1], [0.62, '#cc5016', 1], [0.75, '#e27a2a', 1], [1, '#eea050', 1]]);
/** Crust plates: charred near-black with lighter, ash-grey high points. */
const CRUST_RAMP: Gradient = g([[0, '#120c0a', 1], [0.5, '#2a211e', 1], [0.75, '#3e3430', 1], [1, '#4a403b', 1]]);
const BLACKBODY: Gradient = g([[0, '#1a0504', 1], [0.3, '#4e1006', 1], [0.48, '#8e220a', 1], [0.6, '#c84212', 1], [0.68, '#ea7a1e', 1], [0.75, '#fbb446', 1], [0.81, '#ffe2a0', 1], [1, '#fff8ec', 1]]);
const SOOT: Gradient = g([[0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]]);

export default defineEffect({
  id: 'environment_loop/lava_flow',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    molten: {
      nodes: [
        { node: 'distortion', strength: 0.1, scale: 1.5, scroll: [0, FLOW] },
        { node: 'noise', scale: MOLTEN_SCALE, scroll: [0, FLOW], octaves: 2, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: MELT },
      ],
    },
    crust: {
      nodes: [
        { node: 'noise', scale: CRUST_SCALE, scroll: [0, FLOW], octaves: 3, seed: 3 },
        { node: 'ramp', input: 'mask', gradient: CRUST_RAMP },
        { node: 'dissolve', from: 0.45, to: 0.45, edge: 0.07, edgeColor: '#b8401a' },
      ],
    },
    levee: {
      nodes: [
        { node: 'noise', scale: 1.3, scroll: [0, 0], octaves: 3, seed: 11 },
        { node: 'ramp', input: 'mask', gradient: CRUST_RAMP },
        { node: 'dissolve', from: 0.36, to: 0.36, edge: 0.05, edgeColor: '#8a3014' },
      ],
    },
    underlit: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([[0, '#000000', 1], [0.4, '#3a1608', 1], [1, '#a4501e', 1]]) }, { node: 'soft', distance: 0.3 }] },
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.2 }] },
    fumes: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.03, scale: 3, scroll: [0, 0.8], source: 'noise' }] },
  },
  emitters: [...surface, ...streaks, ...above],
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: '#d89060', intensity: flicker, range: 2.2 }],
});