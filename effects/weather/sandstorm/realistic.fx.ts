// weather/sandstorm, realistic (earth; idle): a steady sandstorm blowing left to right across the whole view. Back to
// front: a faint ochre pall that fills the sky; long soft streamers through the whole view height; sheets of blown dust (generated dust atlas
// textures/flipbooks/k6lite/dust_kick_r6_s802.png, a low wide band that thins and settles, kept white; its brightness picks
// a desaturated ochre ramp, drawn out along the wind) low along the ground; rolling billows kicked up off the floor
// (textures/flipbooks/k6lite/smoke_puff_r6_s802.png on a darker ochre ramp); fast horizontal grit streaks in a dark and a
// pale tone (so they read on dark and light ground alike); and grains that skip along the ground under gravity
// (saltation), bouncing lower each time. Colour stays a desaturated ochre (earth ramp as a restrained tint), values low:
// it sets the mood and gameplay stays readable through it (idle).
// Loop: steady rates, random positions, every particle alike, so frames one period apart match. Intro: a prewarm burst
// of every layer with lifetimes spread over the whole life (so they die off as the loop takes over) and no fade-in, so
// the first frame already looks like a storm in progress. Outro: the storm keeps blowing at the loop rate.
// Ground layers spawn in a volume and drop to the floor hidden (no size, no alpha) in under a fifth of a second, then show.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const DUST = { file: 'textures/flipbooks/k6lite/dust_kick_r6_s802.png' } as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
/** Dust brightness -> desaturated ochre (earth ramp #2a1c10 .. #f7ecc8, pulled toward grey). */
const DUST_RAMP: Gradient = [
  { t: 0, color: '#34281a', a: 1 },
  { t: 0.3, color: '#5a4630', a: 1 },
  { t: 0.6, color: '#82694a', a: 1 },
  { t: 0.85, color: '#a68c66', a: 1 },
  { t: 1, color: '#c4ae88', a: 1 },
];
/** Billows: the same ramp a step darker, so they read as heavier dust rolling under the sheets. */
const BILLOW_RAMP: Gradient = [
  { t: 0, color: '#3a2a18', a: 1 },
  { t: 0.35, color: '#6a4e2e', a: 1 },
  { t: 0.7, color: '#9a7a4c', a: 1 },
  { t: 1, color: '#c4a674', a: 1 },
];
const PALL = '#4e3c28';
const STREAM = '#58442e';
const GRIT_DARK = '#5a4228';
const GRIT_PALE = '#d6c08e';
const GRAIN = '#4a3620';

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

const flip = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };
const GROUND = { plane: 'ground' as const, bounce: 0, dampen: 0, lifetimeLoss: 0 };

const L_PALL = 5, L_SHEET = 2, L_BILLOW = 2.6, L_GRIT = 0.9, L_GRAIN = 1.6;
const H_SHEET = FALL / (L_SHEET * 0.85), H_BILLOW = FALL / (L_BILLOW * 0.85), H_GRAIN = FALL / (L_GRAIN * 0.85);

const layers: Layer[] = [
  // Pall: a faint ochre sky of long thin soft streaks behind everything, through the whole view height.
  { ...base('pall', L_PALL, {
    rate: 4, size: [0.8, 1.1], shape: { type: 'circle', radius: 4.2 }, velocity: [WIND * 0.45, 0, 0],
    colorOverLifetime: c(PALL, 0.22), sizeOverLifetime: [[0, 0.9], [1, 1.15]],
    render: { mode: 'stretched', stretch: 3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  }), life: L_PALL, drop: false },
  // Streamers: long soft dust veils drawn out along the wind through the whole view height (noise-broken, no outline).
  { ...base('streamer', L_SHEET, {
    rate: 22, size: [0.45, 0.7], shape: { type: 'sphere', radius: 3.8 }, velocity: [WIND, 0.05, 0],
    colorOverLifetime: c(STREAM, 0.13), sizeOverLifetime: [[0, 0.9], [1, 1.2]],
    render: { mode: 'stretched', stretch: 1.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  }), life: L_SHEET, drop: false },
  // Billows: heavier dust rolling up off the floor, growing as it goes.
  { ...base('billow', L_BILLOW, {
    rate: 1.2, size: [1, 1.4], shape: { type: 'sphere', radius: 3.2 }, velocity: [WIND * 0.8, DROP, 0],
    collision: GROUND, colorOverLifetime: w(0.18, H_BILLOW, 0.5), sizeOverLifetime: hiddenSize(H_BILLOW, [[0, 0.8], [1, 1.25]]), textureSheet: flip,
    render: { mode: 'stretched', stretch: 0.6, texture: PUFF, blend: 'alpha', intensity: 1, material: 'billow' },
  }), life: L_BILLOW, drop: true },
  // Low sheets: the main mass, long dust bands hugging the ground.
  { ...base('sheet_low', L_SHEET, {
    rate: 22, size: [0.7, 1], shape: { type: 'sphere', radius: 3.8 }, velocity: [WIND, DROP, 0],
    collision: GROUND, colorOverLifetime: w(0.2, H_SHEET), sizeOverLifetime: hiddenSize(H_SHEET, [[0, 0.9], [1, 1.2]]), textureSheet: flip,
    render: { mode: 'stretched', stretch: 1, texture: DUST, blend: 'alpha', intensity: 1, material: 'sheet' },
  }), life: L_SHEET, drop: true },
  // Grit: fast thin streaks through the whole view, a dark and a pale tone.
  { ...base('grit_dark', L_GRIT, {
    rate: 160, size: [0.018, 0.026], speed: [0, 0.6], shape: { type: 'sphere', radius: 3.2 }, velocity: [WIND * 3, -0.4, 0],
    colorOverLifetime: c(GRIT_DARK, 0.75),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }), life: L_GRIT, drop: false },
  { ...base('grit_pale', L_GRIT, {
    rate: 80, size: [0.02, 0.028], speed: [0, 0.6], shape: { type: 'sphere', radius: 3.2 }, velocity: [WIND * 3.2, -0.3, 0],
    colorOverLifetime: c(GRIT_PALE, 0.7),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }), life: L_GRIT, drop: false },
  // Grains: land, then skip along the floor in short hops under gravity, each lower than the last.
  { ...base('grain', L_GRAIN, {
    rate: 40, size: [0.03, 0.045], speed: [0, 1.2], shape: { type: 'sphere', radius: 3 }, velocity: [WIND * 1.4, DROP, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.14, dampen: 0.08, lifetimeLoss: 0 },
    colorOverLifetime: c(GRAIN, 0.9, H_GRAIN), sizeOverLifetime: hiddenSize(H_GRAIN, [[0, 1], [1, 0.8]]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }), life: L_GRAIN, drop: true, prewarm: false },
];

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
    // Pall: a soft blob, warped and broken by a scrolling noise along the wind.
    dust: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.8, scroll: [0.3, 0] },
      { node: 'noise', scale: 0.9, scroll: [0.4, 0], octaves: 3, seed: 13 },
      { node: 'soft', distance: 0.5 },
    ] },
    // Dust sheets: the generated dust atlas; its brightness picks the ochre ramp.
    sheet: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_RAMP }, { node: 'soft', distance: 1 }] },
    billow: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BILLOW_RAMP }, { node: 'soft', distance: 1 }] },
  },
  emitters: layers.flatMap(both),
});
