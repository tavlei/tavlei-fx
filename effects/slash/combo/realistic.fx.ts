// slash/combo, realistic: a three-cut sword combo on one target. Cut 1 sweeps left to right across the front of the
// target, cut 2 comes back right to left lower down, cut 3 is the finisher: an overhead chop straight down through the
// target, wider, brighter and with the big contact (more sparks, element burst, light peak, dust that lingers). Each
// cut is a heated-steel streak (texture `streak` on a crescent mesh, head leading, noise-eroded) over a thin dark body
// so it reads on a light background, a ragged air smear, a short glint at contact and velocity-stretched sparks thrown
// along the cut that fall and skip on the ground. Elements change the tint and add their own layer on the finisher:
// fire licks and embers (generated torch-flame flipbook), lightning arcs (generated lightning-impact flipbook), an
// ice shatter (generated flipbook, first frames) with falling shards and frost mist, physical grit chips. A layer that belongs to
// another element is fully transparent. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['physical', 'fire', 'lightning', 'ice'];
type V3 = [number, number, number];

/** Per element: blade (hot, light, mid, low), body (dark steel / element dark), air smear, sparks, smoke/dust. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; air: string; spark: [string, string, string, string]; smoke: [string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps drive each entry; smoke is the desaturated version (style guide: smoke grey-brown)
  physical: { hot: '#fff6e4', light: '#f6dcb0', mid: '#e0a868', low: '#a86a38', dark: ['#3a3530', '#4a423a'], air: '#8a847c', spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#8c7e70', '#665c50'] },
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', dark: ['#3a0a08', '#5a1a0c'], air: '#8a6a58', spark: ['#fff2c8', '#ffb23a', '#ee5a14', '#a3200c'], smoke: ['#6a5c54', '#4a403a'] },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dark: ['#1e1a44', '#2a2660'], air: '#7a809a', spark: ['#fbfcff', '#cfe0ff', '#8fa8ff', '#5148c8'], smoke: ['#767a8c', '#565a6c'] },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', low: '#2a6f9c', dark: ['#0c2438', '#1a3a52'], air: '#8ab0c4', spark: ['#f2fcff', '#b5ebf7', '#5ec4e6', '#2a6f9c'], smoke: ['#90a8b4', '#70889a'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
// white at zero alpha: hidden, and atlas layers keep the white tint the flipbook test requires
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

/** Looks per element; an emitter picks one by `look`. */
const LOOKS: Record<string, (p: Pal) => Gradient> = {
  lead: (p) => g([0, p.light, 0.7], [0.5, p.mid, 0.45], [1, p.low, 0]),
  wind: (p) => g([0, p.light, 0], [0.4, p.light, 0.35], [1, p.mid, 0]),
  lead_body: (p) => g([0, p.dark[0], 0.55], [0.5, p.dark[1], 0.4], [1, p.dark[1], 0]),
  blade: (p) => g([0, p.hot, 1], [0.3, p.light, 0.9], [0.65, p.mid, 0.5], [1, p.low, 0]),
  body: (p) => g([0, p.dark[0], 0.95], [0.5, p.dark[1], 0.85], [1, p.dark[1], 0]),
  smear: (p) => g([0, p.dark[1], 0], [0.08, p.dark[1], 0.5], [0.45, p.dark[1], 0.25], [1, p.dark[1], 0]),
  glint: (p) => g([0, p.hot, 1], [0.5, p.light, 0.6], [1, p.mid, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 0.9], [1, p.spark[3], 0]),
  dust: (p) => g([0, p.smoke[1], 0.45], [0.1, p.smoke[1], 0.5], [0.45, p.smoke[0], 0.22], [1, p.smoke[0], 0]),
  air: () => white([0, 0], [0.1, 0.9], [0.5, 0.6], [1, 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.45], [1, 0]),
  // element layers: the generated clips keep their own colour (white tint)
  clip: () => white([0, 0], [0.08, 1], [0.6, 0.85], [1, 0]),
  // the shatter clip shows its first half only: its later frames fill the cell to the edges
  clip_soft: () => white([0, 0], [0.08, 0.9], [0.3, 0.6], [0.5, 0], [1, 0]),
  lick: () => g([0, '#fff2c8', 0.9], [0.2, '#ffb23a', 0.9], [0.55, '#ee5a14', 0.6], [1, '#a3200c', 0]),
  lick_body: () => g([0, '#e2601a', 0.85], [0.35, '#b8380e', 0.7], [1, '#5a2a1c', 0]),
  soot: () => g([0, '#4a3a32', 0], [0.12, '#4a3a32', 0.55], [0.5, '#5a4c44', 0.3], [1, '#6a5c54', 0]),
  embers: () => g([0, '#fff2c8', 1], [0.3, '#ffb23a', 1], [0.7, '#ee5a14', 0.8], [1, '#a3200c', 0]),
  crackle: () => g([0, '#fbfcff', 1], [0.4, '#cfe0ff', 1], [1, '#8fa8ff', 0]),
  shards: () => g([0, '#f2fcff', 0.95], [0.6, '#b5ebf7', 0.9], [1, '#5ec4e6', 0]),
  mist: () => g([0, '#a8c4d0', 0], [0.2, '#8cacbc', 0.14], [1, '#7896a6', 0]),
  chips: () => g([0, '#8a7866', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
};

type Layer = Emitter & { look: string; only?: El };

// --- orientation: a crescent lies in local XZ, centred on +X, u (and the streak head) toward +Z ---
const norm = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const DEG = 180 / Math.PI;
/** Euler XYZ (degrees) that turns the crescent so its middle points along `c` and its head sweeps along `d`. */
function orient(c: V3, d: V3): V3 {
  const x = norm(c);
  const z = norm(d.map((v, i) => v - dot(d, x) * x[i]!) as V3);
  const y = cross(z, x);
  // rotation matrix columns x, y, z; three.js Euler 'XYZ' decomposition
  const m13 = z[0], m23 = z[1], m33 = z[2], m12 = y[0], m11 = x[0];
  const ry = Math.asin(Math.max(-1, Math.min(1, m13)));
  return [Math.atan2(-m23, m33) * DEG, ry * DEG, Math.atan2(-m12, m11) * DEG].map((a) => Math.round(a * 10) / 10) as V3;
}
/** Screen-plane direction at angle deg (x right, y up), pushed `depth` toward the camera (+z). */
const dir = (deg: number, depth = 0): V3 => norm([Math.cos(deg / DEG), Math.sin(deg / DEG), depth]);
/** Turn (c, d) inside their plane by deg (negative = back along the sweep). */
const turn = (c: V3, d: V3, deg: number): [V3, V3] => {
  const a = deg / DEG, ca = Math.cos(a), sa = Math.sin(a);
  return [norm(c.map((v, i) => v * ca + d[i]! * sa) as V3), norm(d.map((v, i) => v * ca - c[i]! * sa) as V3)];
};

const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const crescent = (radius: number, width: number, arc: number) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 64 });

interface Cut {
  k: number; t: number; anchor: 'source' | 'target'; radius: number; c: V3; d: V3; arc: number; width: number;
  /** blade hold (s) */ life: number; power: number; sparks: number; spray: V3;
}
/** One cut: a fast lead streak further back on the arc, then the blade held a few frames and eroded, its dark body,
 * the air smear, the contact glint and sparks flung along the sweep. */
function cut(s: Cut): Layer[] {
  const [lc, ld] = turn(s.c, s.d, -32);
  const rotLead = orient(lc, ld), rot = orient(s.c, s.d);
  const [sc, sd] = turn(s.c, s.d, -4);
  const rotSmear = orient(sc, sd);
  const tc = s.t + 0.035; // contact: the blade is on the target
  const base = { phase: 'impact' as const, anchor: s.anchor, aim: true, size: 1, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
  return [
    { ...base, id: `smear_${s.k}`, look: 'smear', ...once(s.t + 0.02), lifetime: s.life + 0.14, rotation3d: rotSmear,
      sizeOverLifetime: [[0, 0.97], [0.3, 1], [1, 1.03]],
      render: { mode: 'mesh', mesh: crescent(s.radius + 0.06, s.width * 2.1, s.arc + 10), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear' } },
    { ...base, id: `lead_body_${s.k}`, look: 'lead_body', ...once(s.t), lifetime: 0.05, rotation3d: rotLead,
      render: { mode: 'mesh', mesh: crescent(s.radius, s.width, s.arc * 0.6), texture: 'streak', blend: 'alpha', intensity: 1 } },
    { ...base, id: `lead_${s.k}`, look: 'lead', ...once(s.t), lifetime: 0.05, rotation3d: rotLead,
      render: { mode: 'mesh', mesh: crescent(s.radius - 0.03, s.width * 0.6, s.arc * 0.56), texture: 'streak', blend: 'additive', intensity: 1.1 * s.power } },
    { ...base, id: `body_${s.k}`, look: 'body', ...once(s.t + 0.035), lifetime: s.life, rotation3d: rot,
      render: { mode: 'mesh', mesh: crescent(s.radius + 0.06, s.width * 1.8, s.arc + 4), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'body_erode' } },
    { ...base, id: `blade_${s.k}`, look: 'blade', ...once(s.t + 0.035), lifetime: s.life, rotation3d: rot,
      sizeOverLifetime: [[0, 0.98], [0.3, 1], [1, 1.01]],
      render: { mode: 'mesh', mesh: crescent(s.radius - 0.03, s.width * 0.62, s.arc - 4), texture: 'streak', blend: 'additive', intensity: 1.2 * s.power, material: 'blade_erode' } },
    {
      // contact glint: a few soft hot spots clustered unevenly, 2-3 frames, no star shape
      id: `glint_${s.k}`, look: 'glint', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
      bursts: [{ time: tc, count: 3 }], lifetime: [0.04, 0.08 * s.power], speed: 0, size: [0.12 * s.power, 0.32 * s.power], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.04 }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4 },
    },
    {
      // hot sparks thrown along the sweep, falling and skipping off the ground
      id: `sparks_${s.k}`, look: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: s.sparks + 4,
      bursts: [{ time: tc, count: s.sparks }], lifetime: [0.25, 0.5], speed: [1.2, 3.2], size: [0.018, 0.032],
      shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: s.spray, gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
      render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
    },
  ];
}

const SHATTER = { file: 'textures/flipbooks/k6lite/ice_shatter_s51.png' } as const;

/** Finisher contact time (impact phase seconds). */
const T3 = 0.43;
const F = T3 + 0.035;

/** Fire on the finisher: carriers fly from the hand to points along the finisher's arc and die there just as the
 * blade lands; each fires flame licks streaming along the sweep (hot additive over a deeper alpha body, so they read on
 * both backgrounds) and a puff of soot. No flipbook: nothing with square edges. */
const LICK_N = 12;
const LICK_R = 2.15;
const LICK_C = dir(15, 0.12), LICK_D = dir(-75, 0);
/** Carrier flight (s): long enough that the sim's last step does not cut it short. */
const CARRY = 0.12;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const licks: Layer[] = Array.from({ length: LICK_N }, (_, k) => {
  const f = k / (LICK_N - 1);
  const th = (-0.55 + 1.3 * f) * 40 / DEG; // from the back of the arc to its head
  const p: V3 = LICK_C.map((c, i) => LICK_R * (Math.cos(th) * c + Math.sin(th) * LICK_D[i]!)) as V3;
  const tg: V3 = LICK_C.map((c, i) => -Math.sin(th) * c + Math.cos(th) * LICK_D[i]!) as V3;
  // uneven: alternate carriers land a beat later, so the licks never line up like teeth
  const t0 = r3(F - CARRY + 0.02 * f + (k % 3) * 0.018);
  const sub = { sub: true, anchor: 'source' as const, aim: true, loop: false, rate: 0, space: 'world' as const, colorOverLifetime: [], only: 'fire' as const };
  const vel = (k1: number, up: number): V3 => [r3(tg[0] * k1 + 0.1), r3(tg[1] * k1 + up), r3(tg[2] * k1)];
  return [
    { id: `carrier_${k}`, look: 'lick', only: 'fire', phase: 'impact', anchor: 'source', aim: true, ...once(t0), lifetime: CARRY, size: 0.01,
      shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: p.map((x) => r3(x / CARRY)) as V3,
      subEmitters: ['lickb', 'lick', 'soot'].map((e) => ({ trigger: 'death' as const, emitter: `${e}_${k}` })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 } },
    { ...sub, id: `lickb_${k}`, look: 'lick_body', maxParticles: 3, bursts: [{ time: 0, count: 2 }], lifetime: [0.18, 0.34], speed: [0.1, 0.4],
      size: [0.06, 0.14], shape: { type: 'sphere', radius: 0.16 }, noise: { strength: 0.7, frequency: 3, scrollSpeed: 2, octaves: 2 }, velocity: vel(1.4, 0.9), sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.4]],
      render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1 } },
    { ...sub, id: `lick_${k}`, look: 'lick', maxParticles: 4, bursts: [{ time: 0, count: 2 }], lifetime: [0.12, 0.3], speed: [0.1, 0.5],
      size: [0.035, 0.09], shape: { type: 'sphere', radius: 0.16 }, noise: { strength: 0.7, frequency: 3, scrollSpeed: 2, octaves: 2 }, velocity: vel(1.6, 1.0), sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'additive', intensity: 1.8 } },
    { ...sub, id: `soot_${k}`, look: 'soot', maxParticles: 2, bursts: [{ time: 0.05, count: 1 }], lifetime: [0.6, 0.85], speed: [0.05, 0.15],
      size: [0.16, 0.24], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, velocity: vel(0.3, 0.45), sizeOverLifetime: [[0, 0.6], [1, 1.8]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' } },
  ] as Layer[];
}).flat();

const layers: Layer[] = [
  {
    // dust off the cuts: element-tinted, soft-faded, drifting and growing; outlives everything else
    id: 'dust', look: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0.07, count: 4 }, { time: F, count: 10 }], lifetime: [1.0, 1.3], speed: [0.05, 0.3], size: [0.18, 0.45], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.22 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 1.9]],
    velocity: [0.1, 0.18, 0.05], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  {
    // anticipation: the first swing on its way in, a faint streak far back on cut 1's arc
    id: 'wind', look: 'wind', phase: 'anticipation', anchor: 'target', aim: true, ...once(0.01), lifetime: 0.08, size: 1,
    rotation3d: orient(...turn(dir(118, 0.6), dir(28, 0), -50)), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: crescent(0.88, 0.2, 80), texture: 'streak', blend: 'additive', intensity: 1 },
  },
  ...cut({ k: 1, t: 0.035, anchor: 'target', radius: 0.88, c: dir(118, 0.6), d: dir(28, 0), arc: 104, width: 0.3, life: 0.16, power: 0.85, sparks: 7, spray: [0.9, 0.6, 0] }),
  ...cut({ k: 2, t: 0.165, anchor: 'target', radius: 0.82, c: dir(-72, 0.6), d: dir(-162, 0), arc: 110, width: 0.3, life: 0.16, power: 0.9, sparks: 8, spray: [-1.6, 0.3, 0] }),
  ...cut({ k: 3, t: T3, anchor: 'source', radius: 2.15, c: dir(15, 0.12), d: dir(-75, 0), arc: 80, width: 0.48, life: 0.28, power: 1.15, sparks: 22, spray: [0.3, -1.2, 0] }),
  {
    // air bent by the finisher (style recipe: blade streak + air distortion)
    id: 'air', look: 'air', phase: 'impact', anchor: 'source', aim: true, ...once(T3 + 0.03), lifetime: 0.32, size: 1,
    rotation3d: orient(dir(17, 0.12), dir(-73, 0)), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: crescent(2.2, 0.8, 86), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'air_bend' },
  },
  {
    // heat over the finisher's contact: one large, subtle quad
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(F), lifetime: 0.6, size: 1.5,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // ---- element layers on the finisher ----
  // fire: flame licks along the finisher's arc (carriers, below)
  ...licks,
  {
    id: 'embers', look: 'embers', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: F + 0.02, count: 16 }], lifetime: [0.6, 1.0], speed: [0.4, 1.2], size: [0.015, 0.028],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.7, 0], gravity: -0.3,
    noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // lightning: short jagged discharges jump off each contact in uneven directions (no flipbook star)
    id: 'arcs', look: 'crackle', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: 0.07, count: 6 }, { time: 0.2, count: 6 }, { time: F, count: 10 }], lifetime: [0.05, 0.12], speed: [1.6, 3.2], size: [0.012, 0.022],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', colorOverLifetime: [],
    noise: { strength: 1.4, frequency: 7, scrollSpeed: 4, octaves: 3 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
  {
    id: 'crackle', look: 'crackle', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: F, count: 14 }], lifetime: [0.1, 0.22], speed: [1.2, 2.6], size: [0.015, 0.03],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    noise: { strength: 0.4, frequency: 4, scrollSpeed: 2, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // ice: a burst of thin shards off the finisher (generated clip, played once)
    // (only the first frames: the clip's later frames fill the cell to its edges)
    id: 'shatter', look: 'clip_soft', only: 'ice', phase: 'impact', anchor: 'target', ...once(F), lifetime: 0.7, size: 0.65,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SHATTER, blend: 'alpha', intensity: 1.1, material: 'clip' },
  },
  {
    id: 'shards', look: 'shards', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: F + 0.01, count: 12 }], lifetime: [0.5, 0.8], speed: [1.4, 3], size: [0.03, 0.06],
    shape: { type: 'cone', angle: 60, radius: 0.1 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.2 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'mist', look: 'mist', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    bursts: [{ time: F + 0.04, count: 5 }], lifetime: [0.9, 1.2], speed: [0.2, 0.5], size: [0.5, 0.8], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0, -0.1, 0],
    sizeOverLifetime: [[0, 0.6], [1, 1.5]], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist' },
  },
  {
    // physical: grit knocked loose, small dark chips tumbling down and settling
    id: 'chips', look: 'chips', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    bursts: [{ time: F + 0.01, count: 8 }], lifetime: [0.7, 1.0], speed: [1.5, 3], size: [0.04, 0.075], rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', colorOverLifetime: [], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/combo',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.08 },
    { name: 'impact', start: 0.08, end: 0.75 },
    { name: 'dissipation', start: 0.75, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // flipbook clips keep their colour for the effect's own elements
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 3, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.08, edgeColor: '#fff4e4' },
      ],
    },
    // the dark body thins out as it fades: a broad, very soft noise dissolve (wide edge, no hard chunks)
    body_erode: {
      nodes: [
        { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 2, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.55, edge: 0.4, edgeColor: '#4a423a' },
      ],
    },
    // ragged motion smear: warped uvs rag the clean crescent outline; noise eats it as it fades
    smear: {
      nodes: [
        { node: 'distortion', strength: 0.16, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'soft', distance: 0.3 },
      ],
    },
    mist: { nodes: [{ node: 'distortion', strength: 0.3, scale: 1.5, scroll: [0.02, 0.05] }, { node: 'soft', distance: 0.5 }] },
    air_bend: { nodes: [{ node: 'refraction', strength: 0.012, scale: 6, scroll: [0, 0.3], source: 'noise' }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.5, scroll: [0, 0.04], octaves: 3, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.6, edge: 0.01, edgeColor: '#ffffff' },
        { node: 'soft', distance: 0.5 },
      ],
    },
  },
  lights: [
    // three flicks of light, the finisher the strongest
    { id: 'contact', anchor: 'target', phase: 'impact', color: 'element', range: 1.5,
      intensity: [[0, 0], [0.12, 0], [0.16, 0.7], [0.26, 0.1], [0.36, 0.8], [0.46, 0.1], [0.72, 0.1], [0.76, 1.6], [0.9, 0.4], [1, 0.1]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.5 }], hitstop: { seconds: 0.04 } },
});
