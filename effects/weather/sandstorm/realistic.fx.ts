// weather/sandstorm, realistic (earth; idle): a sandstorm blowing left to right across the whole view. Parallax, back
// to front: a faint pall of long streaks (slowest), soft dust veils through the whole height (mid), low dust masses on
// the ground with heavier billows torn along the wind under them (generated smoke atlas textures/flipbooks/k6lite/smoke_puff_r6_s802.png),
// then the fastest layer: torn puffs of stone grit (textures/procedural/rock_grit.png), thin grit lines in a dark and a
// pale tone, and cut stone chips (textures/procedural/rock_chips.png, one atlas chip each) skipping along the floor.
// Value: the dust masses take their colour from their own coverage (material ramp on alpha): dark umber cores, pale
// sand rims; a slow warp keeps every edge ragged (no straight sprite edges). Grit and chips are tinted by body tones.
// Rhythm: twice per loop period a gust front sweeps through and thins out (extra veils and grit streaks in rising,
// then falling bursts). Values stay low: it sets the mood and gameplay stays readable through it (idle).
// Loop: steady rates plus gust bursts that repeat every period, so frames one period apart match. Intro: a prewarm
// burst of every steady layer with lifetimes spread over the whole life and no fade-in, so the first frame already
// looks like a storm in progress. Outro: the storm keeps blowing at the loop rate.
// Ground layers spawn in a volume and drop to the floor hidden (no size, no alpha) in under a fifth of a second, then show.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
/** Billows: smoke-atlas brightness -> darker ochre, so they read as heavier dust rolling under the masses. */
const BILLOW_RAMP: Gradient = [
  { t: 0, color: '#4a2e12', a: 1 },
  { t: 0.35, color: '#7a5226', a: 1 },
  { t: 0.7, color: '#a87a40', a: 1 },
  { t: 1, color: '#d0a466', a: 1 },
];
/** Coverage -> colour for the soft dust masses (keys at the low alphas they use): thin edges warm ochre, dense cores dark
 * umber (saturated, so the storm stays sand-coloured on a light sky too), so every mass has a shadowed body and bright rims. */
const SAND_RAMP: Gradient = [
  { t: 0, color: '#8e5c20', a: 1 },
  { t: 0.05, color: '#7a4e1a', a: 1 },
  { t: 0.12, color: '#643e16', a: 1 },
  { t: 0.2, color: '#5a3814', a: 1 },
  { t: 1, color: '#482c10', a: 1 },
];
/** Vertex colour is replaced by the ramp; white keeps it readable. */
const W = '#ffffff';
/** Body tones for the grit and chips (they take their hue from these; the rock textures are grey). */
const GRIT_DARK = '#5a4228';
const GRIT_PALE = '#d6c08e';
const CHIP = '#6a5236';
const ROCK = {
  chips: { file: 'textures/procedural/rock_chips.png' },
  grit: { file: 'textures/procedural/rock_grit.png' },
} as const;

const INTRO = 0.5;
const P = 5;
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.6;
/** Wind (m/s, to the right). */
const WIND = 2.6;
/** Drop to the floor, hidden: the ground test stops a particle where it stands one step ahead, so a slow drop lands
 * within a step (about 0.5 m) of the floor. */
const DROP = -30;
/** Time (s) a ground particle spends hidden while it drops (the spawn volume reaches about 4.5 m up). */
const FALL = 0.17;

const w = (a: number, hide = 0, hold = 0.6): Gradient => [
  { t: 0, color: '#ffffff', a: 0 }, ...(hide > 0 ? [{ t: hide, color: '#ffffff', a: 0 }] : []),
  { t: hide + 0.12, color: '#ffffff', a }, { t: hold, color: '#ffffff', a }, { t: 1, color: '#ffffff', a: 0 },
];
const c = (color: string, a: number, hide = 0): Gradient => [
  { t: 0, color, a: 0 }, ...(hide > 0 ? [{ t: hide, color, a: 0 }] : []),
  { t: hide + 0.1, color, a }, { t: 0.7, color, a }, { t: 1, color, a: 0 },
];
/** Prewarm copies: already blowing (no fade-in), hidden only for the drop (`hide` of their life). */
const settled = (g: Gradient, hide: number): Gradient => {
  const color = g[0]!.color;
  const a = Math.max(...g.map((k) => k.a));
  return [{ t: 0, color, a: 0 }, ...(hide > 0 ? [{ t: hide, color, a: 0 }] : []), { t: hide + 0.02, color, a }, { t: 0.6, color, a }, { t: 1, color, a: 0 }];
};

type Layer = Emitter & { life: number; drop: boolean; prewarm?: false };
/** Prewarm buckets with geometric lifetime bounds (see weather/fog realistic). */
const BUCKETS = 6;
const MIN_LIFE = 0.12;

/** A loop layer, its prewarm copies (bursts whose lifetimes cover the whole life, already showing) and its outro copy. */
const both = ({ life, drop, prewarm, ...e }: Layer): Emitter[] => {
  // No burst prewarm: the layer just runs through the intro (prewarmed grains would all land and hop in step).
  if (prewarm === false) return [{ ...e, id: `${e.id}_in`, phase: 'intro' }, { ...e, phase: 'loop' }, { ...e, id: `${e.id}_out`, phase: 'outro', loop: false }];
  // Ground layers skip the shortest lives: a copy must outlive its hidden drop by a good margin.
  const min = drop ? Math.max(MIN_LIFE, (2.5 * FALL) / life) : MIN_LIFE;
  const intro = Array.from({ length: BUCKETS }, (_, k): Emitter => {
    const lo = life * min ** (1 - k / BUCKETS), hi = life * min ** (1 - (k + 1) / BUCKETS);
    const hide = drop ? FALL / lo : 0;
    return {
      ...e, id: `${e.id}_in${k}`, phase: 'intro', rate: 0, bursts: [{ time: 0, count: Math.max(1, Math.round(e.rate * (hi - lo))) }],
      lifetime: [lo, hi], colorOverLifetime: settled(e.colorOverLifetime, hide),
      ...(drop ? { sizeOverLifetime: [[0, 0], [hide, 0], [hide + 0.001, 0.95], [1, 1.1]] as [number, number][] } : {}),
    };
  });
  return [...intro, { ...e, phase: 'loop' }, { ...e, id: `${e.id}_out`, phase: 'outro', loop: false }];
};

const hiddenSize = (hide: number, c: [number, number][]): [number, number][] =>
  [[0, 0], [hide, 0], ...c.map(([t, v]) => [hide + 0.001 + t * (1 - hide - 0.001), v] as [number, number])];

const base = (id: string, life: number, o: Partial<Emitter> & Pick<Emitter, 'rate' | 'size' | 'shape' | 'velocity' | 'colorOverLifetime' | 'render'>): Emitter => ({
  id, anchor: 'source', loop: true, maxParticles: Math.ceil(o.rate * life * 1.5) + 4, lifetime: [life * 0.85, life], speed: 0,
  bursts: [], space: 'world', ...o,
});

const GROUND = { plane: 'ground' as const, bounce: 0, dampen: 0, lifetimeLoss: 0 };

const L_PALL = 5, L_STREAM = 2, L_MASS = 2.2, L_BILLOW = 2.6, L_GRIT = 0.9, L_STREAK = 1.2, L_CHIP = 1.6;
const H_MASS = FALL / (L_MASS * 0.85), H_BILLOW = FALL / (L_BILLOW * 0.85), H_CHIP = FALL / (L_CHIP * 0.85);
const flip = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };
/** One chip of the 4x4 atlas each, held (a cut chip, never animated). */
const cut = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: [0, 15.99] as [number, number] };

const layers: Layer[] = [
  // Far: a faint pall of long soft streaks behind everything, through the whole view height; the slowest layer.
  { ...base('pall', L_PALL, {
    rate: 4, size: [0.8, 1.1], shape: { type: 'circle', radius: 4.2 }, velocity: [WIND * 0.3, 0, 0],
    colorOverLifetime: c(W, 0.16), sizeOverLifetime: [[0, 0.9], [1, 1.15]],
    render: { mode: 'stretched', stretch: 3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  }), life: L_PALL, drop: false },
  // Mid: soft dust veils drawn out along the wind through the whole view height (noise-broken, no outline).
  { ...base('streamer', L_STREAM, {
    rate: 16, size: [0.45, 0.7], shape: { type: 'sphere', radius: 3.8 }, velocity: [WIND, 0.05, 0],
    colorOverLifetime: c(W, 0.17), sizeOverLifetime: [[0, 0.9], [1, 1.2]],
    render: { mode: 'stretched', stretch: 1.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  }), life: L_STREAM, drop: false },
  // Low masses: the main body of blown dust hugging the ground, warped so no edge is ever straight.
  { ...base('mass', L_MASS, {
    rate: 16, size: [0.7, 1], shape: { type: 'sphere', radius: 3.8 }, velocity: [WIND, DROP, 0],
    collision: GROUND, colorOverLifetime: c(W, 0.34, H_MASS), sizeOverLifetime: hiddenSize(H_MASS, [[0, 0.9], [1, 1.2]]),
    render: { mode: 'stretched', stretch: 1.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  }), life: L_MASS, drop: true },
  // Billows: heavier dust rolling up off the floor (generated smoke atlas on a darker ochre ramp), growing as it goes.
  { ...base('billow', L_BILLOW, {
    rate: 1.2, size: [1, 1.4], shape: { type: 'sphere', radius: 3.2 }, velocity: [WIND * 1.1, DROP, 0],
    collision: GROUND, colorOverLifetime: w(0.22, H_BILLOW, 0.5), sizeOverLifetime: hiddenSize(H_BILLOW, [[0, 0.8], [1, 1.25]]), textureSheet: flip,
    render: { mode: 'stretched', stretch: 2.4, texture: PUFF, blend: 'alpha', intensity: 1, material: 'billow' },
  }), life: L_BILLOW, drop: true },
  // Near: grit streaks, puffs of fine stone grit (procedural rock_grit) torn out along the wind, fastest of the masses.
  { ...base('streak', L_STREAK, {
    rate: 10, size: [0.2, 0.32], shape: { type: 'sphere', radius: 3.4 }, velocity: [WIND * 2.2, -0.2, 0], rotation: [0, 360],
    colorOverLifetime: [{ t: 0, color: GRIT_PALE, a: 0 }, { t: 0.12, color: GRIT_PALE, a: 0.55 }, { t: 0.6, color: GRIT_DARK, a: 0.45 }, { t: 1, color: GRIT_DARK, a: 0 }],
    render: { mode: 'stretched', stretch: 0.35, texture: ROCK.grit, blend: 'alpha', intensity: 1 },
  }), life: L_STREAK, drop: false },
  // Near: fast thin grit lines through the whole view, a dark and a pale tone.
  { ...base('grit_dark', L_GRIT, {
    rate: 150, size: [0.018, 0.026], speed: [0, 0.6], shape: { type: 'sphere', radius: 3.2 }, velocity: [WIND * 3.4, -0.4, 0],
    colorOverLifetime: c(GRIT_DARK, 0.75),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }), life: L_GRIT, drop: false },
  { ...base('grit_pale', L_GRIT, {
    rate: 70, size: [0.02, 0.028], speed: [0, 0.6], shape: { type: 'sphere', radius: 3.2 }, velocity: [WIND * 3.6, -0.3, 0],
    colorOverLifetime: c(GRIT_PALE, 0.7),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }), life: L_GRIT, drop: false },
  // Chips: cut stone chips (procedural rock_chips atlas) that land and skip along the floor, each hop lower.
  { ...base('chip', L_CHIP, {
    rate: 26, size: [0.05, 0.085], speed: [0, 1.2], shape: { type: 'sphere', radius: 3 }, velocity: [WIND * 1.4, DROP, 0], gravity: 9.8,
    rotation: [0, 360], collision: { plane: 'ground', bounce: 0.14, dampen: 0.08, lifetimeLoss: 0 }, textureSheet: cut,
    colorOverLifetime: c(CHIP, 1, H_CHIP), sizeOverLifetime: hiddenSize(H_CHIP, [[0, 1], [1, 0.85]]),
    render: { mode: 'billboard', texture: ROCK.chips, blend: 'alpha', intensity: 1 },
  }), life: L_CHIP, drop: true, prewarm: false },
];

/** Gust fronts: twice per loop period a dense front of dust veils and grit streaks sweeps through fast and thins out
 * (bursts that rise then fall, repeating every period; both fronts are gone at the seam frames, mid-period). */
const GUST_AT = [0.05, 2.65];
const L_GUST = 1.2;
const GUST: [number, number, number][] = [[0, 5, 3], [0.2, 10, 6], [0.4, 12, 7], [0.6, 7, 4], [0.8, 3, 2]];
const gusts: Emitter[] = GUST_AT.flatMap((at, g) => GUST.flatMap(([dt, veil, grit], i): Emitter[] => [
  { ...base(`gust${g}_veil_${i}`, L_GUST, {
    rate: 0, size: [0.55, 0.8], shape: { type: 'sphere', radius: 3.6 }, velocity: [WIND * 2, 0.05, 0],
    colorOverLifetime: c(W, 0.26), sizeOverLifetime: [[0, 0.9], [1, 1.25]],
    render: { mode: 'stretched', stretch: 1.8, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  }), phase: 'loop', maxParticles: veil + 2, bursts: [{ time: at + dt, count: veil }] },
  { ...base(`gust${g}_grit_${i}`, L_STREAK, {
    rate: 0, size: [0.22, 0.34], shape: { type: 'sphere', radius: 3.4 }, velocity: [WIND * 2.8, -0.2, 0], rotation: [0, 360],
    colorOverLifetime: [{ t: 0, color: GRIT_PALE, a: 0 }, { t: 0.12, color: GRIT_PALE, a: 0.6 }, { t: 0.6, color: GRIT_DARK, a: 0.5 }, { t: 1, color: GRIT_DARK, a: 0 }],
    render: { mode: 'stretched', stretch: 0.45, texture: ROCK.grit, blend: 'alpha', intensity: 1 },
  }), phase: 'loop', maxParticles: grit + 2, bursts: [{ time: at + dt, count: grit }] },
]));

export default defineEffect({
  id: 'weather/sandstorm',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 7,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: {} } },
  materials: {
    // Dust masses: a soft blob, warped and broken by a scrolling noise along the wind (ragged, never a straight edge);
    // its coverage picks the sand ramp (dark core, pale rim).
    dust: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 0.8, scroll: [0.3, 0] },
      { node: 'ramp', input: 'alpha', gradient: SAND_RAMP },
      { node: 'soft', distance: 0.5 },
    ] },
    // Billows: the smoke atlas drawn out along the wind, noise-eroded at the edges (no warp: it would pull in the neighbouring atlas cells) (no cut-out outline);
    // brightness picks the ochre ramp, so the lit tops are pale and the bodies dark.
    billow: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'noise', scale: 1.2, scroll: [0.6, 0], octaves: 3, seed: 17 },
      { node: 'ramp', input: 'luma', gradient: BILLOW_RAMP },
      { node: 'dissolve', from: 0.1, to: 0.45, edge: 0.3, edgeColor: '#a87a40' },
      { node: 'soft', distance: 1 },
    ] },
  },
  emitters: [...layers.flatMap(both), ...gusts],
});
