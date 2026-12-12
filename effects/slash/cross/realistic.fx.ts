// slash/cross, realistic: two long, near-straight diagonal cuts that cross in an X on the target. Cut A (upper left to
// lower right) zips open from the target outward, cut B (lower left to upper right) follows a beat later, and where
// they cross a white-hot flare blooms. Each cut is built from velocity-stretched sprites: two halves that slide through
// each other along the cut line (hot core, element glow, a thin dark body so it reads on a light background, a wide
// air smear) plus a fast lead that shoots out to both tips. After the cut a thin scar of the X stays and cools (hot
// metal glow, embers, frost or a flicker of charge by element). Sparks fly along each cut line and fall under gravity;
// grit dust drifts. Element layers: fire a short blackbody burst at the crossing plus embers, lightning a generated
// arc starburst at the crossing, ice falling shards and a cold mist, physical grit chips. A layer that belongs to
// another element is fully transparent. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['physical', 'fire', 'lightning', 'ice'];
type V3 = [number, number, number];

/** Per element: blade (hot, light, mid, low), body (element dark), air smear, sparks, smoke/dust, cooling scar. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; air: string; spark: [string, string, string, string]; smoke: [string, string]; scar: [string, string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps drive each entry; smoke is the desaturated version (style guide: smoke grey-brown)
  physical: { hot: '#fff6e4', light: '#f6dcb0', mid: '#e0a868', low: '#a86a38', dark: ['#3a3530', '#4a423a'], air: '#8a847c', spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#8c7e70', '#665c50'], scar: ['#ffd8a0', '#e07a30', '#7a2a10'] },
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', dark: ['#3a0a08', '#5a1a0c'], air: '#8a6a58', spark: ['#fff2c8', '#ffb23a', '#ee5a14', '#a3200c'], smoke: ['#6a5c54', '#4a403a'], scar: ['#ffb23a', '#ee5a14', '#a3200c'] },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dark: ['#1e1a44', '#2a2660'], air: '#7a809a', spark: ['#fbfcff', '#cfe0ff', '#8fa8ff', '#5148c8'], smoke: ['#767a8c', '#565a6c'], scar: ['#cfe0ff', '#8fa8ff', '#5148c8'] },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', low: '#2a6f9c', dark: ['#0c2438', '#1a3a52'], air: '#8ab0c4', spark: ['#f2fcff', '#b5ebf7', '#5ec4e6', '#2a6f9c'], smoke: ['#6a8494', '#4e6878'], scar: ['#f2fcff', '#b5ebf7', '#5ec4e6'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
// white at zero alpha: hidden, and atlas layers keep the white tint the flipbook test requires
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

/** Looks per element; an emitter picks one by `look`. */
const LOOKS: Record<string, (p: Pal) => Gradient> = {
  tell: (p) => g([0, p.light, 0], [0.5, p.light, 0.3], [1, p.mid, 0]),
  lead: (p) => g([0, p.hot, 0.9], [0.5, p.light, 0.6], [1, p.mid, 0]),
  core: (p) => g([0, p.hot, 1], [0.3, p.light, 0.95], [0.65, p.mid, 0.55], [1, p.low, 0]),
  glow: (p) => g([0, p.light, 0.32], [0.3, p.mid, 0.2], [1, p.low, 0]),
  body: (p) => g([0, p.dark[0], 0.95], [0.5, p.dark[1], 0.85], [1, p.dark[1], 0]),
  smear: (p) => g([0, p.dark[1], 0], [0.08, p.dark[1], 0.55], [0.5, p.smoke[1], 0.3], [1, p.smoke[1], 0]),
  scar: (p) => g([0, p.scar[0], 0], [0.1, p.scar[0], 0.8], [0.45, p.scar[1], 0.5], [1, p.scar[2], 0]),
  flare: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.7, p.light, 0.35], [1, p.mid, 0]),
  rays: (p) => g([0, p.hot, 1], [0.5, p.light, 0.6], [1, p.mid, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 0.9], [1, p.spark[3], 0]),
  dust: (p) => g([0, p.smoke[1], 0.45], [0.1, p.smoke[1], 0.5], [0.45, p.smoke[0], 0.22], [1, p.smoke[0], 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.45], [1, 0]),
  clip: () => white([0, 0], [0.06, 1], [0.6, 0.8], [1, 0]),
  blackbody: () => g([0, '#fff6e0', 1], [0.25, '#ffd27a', 0.85], [0.55, '#e8742a', 0.45], [1, '#7a2a14', 0]),
  embers: () => g([0, '#fff2c8', 1], [0.3, '#ffb23a', 1], [0.7, '#ee5a14', 0.8], [1, '#a3200c', 0]),
  shards: () => g([0, '#b5ebf7', 0.95], [0.5, '#5ec4e6', 0.9], [1, '#2a6f9c', 0]),
  mist: () => g([0, '#a8c4d0', 0], [0.2, '#7c9cac', 0.08], [1, '#6a8898', 0]),
  chips: () => g([0, '#8a7866', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
};

type Layer = Emitter & { look: string; only?: El };

const DEG = 180 / Math.PI;
/** Unit screen-plane direction at angle deg (x right, y up). */
const dir = (deg: number): V3 => [Math.cos(deg / DEG), Math.sin(deg / DEG), 0];
const mul = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k];
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Drift of the cut halves (units/s): slow, so the two halves slide through each other over the hold. */
const DRIFT = 1.2;
/** A stretched sprite of length `len` drifting along `d` at `DRIFT`: FXIR length = size + speed x stretch. */
const stretchFor = (len: number, size: number, speed = DRIFT) => (len - size) / speed;

interface Cut { k: string; t: number; deg: number; bend: number; len: number; width: number; life: number; power: number; sparks: number }
/** One straight cut through the target along angle `deg`: every layer is a pair of halves drifting in opposite
 * directions along the cut line (a stretched sprite trails behind its head, so the pair spans both sides). */
function cut(s: Cut): Layer[] {
  const d = dir(s.deg);
  // the halves are not mirror images: each bends a few degrees off the line (a slight curve through the target) and
  // they differ in length and width, so the X is never ruler-symmetric
  const HALF: [sign: number, bend: number, len: number, width: number][] = [[1, s.bend, 1.08, 1.1], [-1, s.bend, 0.88, 0.85]];
  // tapered: a thick short piece near the crossing under a thin long piece that bends further out to the tip, so the
  // stroke narrows toward its ends and curves gently instead of running ruler-straight
  const PIECES: [suffix: string, len: number, width: number, bend: number][] = [['', 1, 0.7, 1], ['t', 0.7, 1, 0.25]];
  const pair = (base: Omit<Layer, 'id' | 'velocity'> & { id: string }, speed: number, len: number, taper = false): Layer[] =>
    HALF.flatMap(([sign, bend, kl, kw]) => (taper ? PIECES : [['', 1, 1, 1] as const]).map(([sfx, pl, pw, pb]) => {
      const size = (base.size as number) * kw * pw;
      const r = base.render as Layer['render'];
      return { ...base, id: `${base.id}_${sign > 0 ? 'a' : 'b'}${sfx}`, size, velocity: mul(dir(s.deg + bend * pb), sign * speed),
        render: { ...r, stretch: stretchFor(len * kl * pl, size, speed) } } as Layer;
    }));
  const half = s.len / 2;
  const common = { phase: 'impact' as const, anchor: 'target' as const, shape: { type: 'point' as const }, space: 'world' as const, colorOverLifetime: [] };
  const sprite = (id: string, look: string, t: number, life: number, size: number, len: number, tex: 'spark' | 'soft_circle', blend: 'additive' | 'alpha', intensity: number, material?: string, speed = DRIFT, taper = false): Layer[] =>
    pair({ ...common, id, look, ...once(t), lifetime: life, size,
      render: { mode: 'stretched', stretch: 0, texture: tex, blend, intensity, ...(material ? { material } : {}) } } as Layer, speed, len, taper);
  return [
    ...sprite(`smear_${s.k}`, 'smear', s.t + 0.01, s.life + 0.12, s.width * 3.2, half * 1.05, 'soft_circle', 'alpha', 1, 'smear'),
    ...sprite(`body_${s.k}`, 'body', s.t, s.life * 1.7, s.width * 2.6, half, 'soft_circle', 'alpha', 1, 'body_erode', DRIFT, true),
    ...sprite(`glow_${s.k}`, 'glow', s.t, s.life * 0.7, s.width * 1.8, half * 1.0, 'spark', 'additive', 1.2 * s.power),
    ...sprite(`core_${s.k}`, 'core', s.t, s.life, s.width, half, 'spark', 'additive', 2 * s.power, 'blade_erode', DRIFT, true),
    // the blade zipping out to both tips: fast, one or two frames
    ...sprite(`lead_${s.k}`, 'lead', s.t - 0.035, 0.05, s.width * 0.9, half * 0.7, 'spark', 'additive', 1.6 * s.power, undefined, half / 0.05),
    // the cooling scar left along the cut
    ...sprite(`scar_${s.k}`, 'scar', s.t + s.life * 0.6, 0.32, s.width * 0.6, half * 0.92, 'spark', 'additive', 1.4, 'scar_erode', 0.05),
    {
      // sparks flung both ways along the cut line, falling and skipping on the ground
      id: `sparks_${s.k}`, look: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: s.sparks + 4,
      bursts: [{ time: s.t, count: s.sparks }], lifetime: [0.25, 0.45], speed: [0.4, 1.0], size: [0.018, 0.03],
      shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: mul(d, 1.3), gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
      render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
    },
  ];
}

const STARBURST = { file: 'textures/flipbooks/k6lite/electric_arc_s562.png' } as const;

/** Cut times (impact phase seconds); B crosses A a beat later. */
const TA = 0.04;
const TB = 0.165;

const layers: Layer[] = [
  {
    // anticipation: a faint glint along cut A's line, the edge catching light before it moves
    id: 'tell', look: 'tell', phase: 'anticipation', anchor: 'target', aim: true, ...once(0.0), lifetime: 0.1, size: 0.05,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: mul(dir(-38), 0.4),
    render: { mode: 'stretched', stretch: (1.1 - 0.05) / 0.4, texture: 'spark', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'dust', look: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: TA, count: 5 }, { time: TB, count: 8 }], lifetime: [0.9, 1.2], speed: [0.05, 0.3], size: [0.18, 0.42], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.28 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 1.9]],
    velocity: [0.05, 0.18, 0.05], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  ...cut({ k: 'a', t: TA, deg: -38, bend: 7, len: 2.6, width: 0.17, life: 0.365, power: 0.9, sparks: 10 }),
  ...cut({ k: 'b', t: TB, deg: 44, bend: -8, len: 2.72, width: 0.18, life: 0.32, power: 1.05, sparks: 12 }),
  {
    // where the cuts cross: a white-hot flare, 2-3 frames, the brightest moment
    id: 'flare', look: 'flare', phase: 'impact', anchor: 'target', ...once(TB + 0.005), lifetime: 0.1, size: 0.45,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  {
    // uneven glint rays at the crossing (random length and angle, never a symmetric star)
    id: 'rays', look: 'rays', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    bursts: [{ time: TB + 0.005, count: 4 }], lifetime: [0.05, 0.09], speed: 0, size: [0.25, 0.7], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(TB), lifetime: 0.6, size: 1.6,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // ---- element layers at the crossing ----
  {
    // fire: a blackbody burst where the cuts cross: white-yellow core cooling through orange to dull red in 1-2 frames
    id: 'fireball', look: 'blackbody', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    bursts: [{ time: TB + 0.01, count: 3 }], lifetime: [0.12, 0.2], speed: [0.1, 0.4], size: [0.3, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.4, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3, material: 'burst_breakup' },
  },
  {
    id: 'embers', look: 'embers', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: TB + 0.03, count: 18 }], lifetime: [0.6, 0.95], speed: [0.3, 0.9], size: [0.015, 0.028],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', colorOverLifetime: [], velocity: [-0.1, 0.6, 0], gravity: -0.2,
    noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // lightning: a generated arc starburst crackles over the crossing (later frames, at the clip's own fps)
    id: 'starburst', look: 'clip', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2,
    bursts: [{ time: TA + 0.01, count: 1 }, { time: TB + 0.005, count: 1 }], lifetime: [0.2, 0.28], speed: 0, size: [0.5, 0.7], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 28.981, startFrame: [8, 22] },
    render: { mode: 'billboard', texture: STARBURST, blend: 'additive', intensity: 1.3, material: 'clip' },
  },
  {
    // ice: shards of frost knocked off both cuts, falling and skipping
    id: 'shards', look: 'shards', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: TA + 0.01, count: 6 }, { time: TB + 0.01, count: 10 }], lifetime: [0.45, 0.7], speed: [0.8, 1.8], size: [0.03, 0.06],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.2 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'mist', look: 'mist', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    bursts: [{ time: TB + 0.03, count: 6 }], lifetime: [0.8, 1.1], speed: [0.2, 0.5], size: [0.35, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', colorOverLifetime: [], velocity: [0, -0.1, 0],
    sizeOverLifetime: [[0, 0.6], [1, 1.5]], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist' },
  },
  {
    id: 'chips', look: 'chips', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    bursts: [{ time: TB + 0.01, count: 8 }], lifetime: [0.4, 0.6], speed: [1.2, 2.4], size: [0.025, 0.04],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', colorOverLifetime: [], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.5, lifetimeLoss: 0.9 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/cross',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.55 },
    { name: 'dissipation', start: 0.55, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 5, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#fff4e4' },
      ],
    },
    // the scar breaks up into a broken line as it cools
    // the dark body breaks up from its ends as it fades: broad noise, no fine teeth
    body_erode: {
      nodes: [
        { node: 'noise', scale: 1.8, scroll: [0, 0], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.85, edge: 0.12, edgeColor: '#2a2420' },
      ],
    },
    burst_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 2, scroll: [0, 0.3] },
        { node: 'noise', scale: 2.5, scroll: [0, 0.2], octaves: 3, seed: 8 },
        { node: 'dissolve', from: 0, to: 0.7, edge: 0.08, edgeColor: '#ffb060' },
      ],
    },
    scar_erode: {
      nodes: [
        { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 2, seed: 5 },
        { node: 'dissolve', from: 0.1, to: 0.9, edge: 0.04, edgeColor: '#ffffff' },
      ],
    },
    smear: { nodes: [{ node: 'distortion', strength: 0.18, scale: 2, scroll: [0, 0] }, { node: 'soft', distance: 0.3 }] },
    mist: { nodes: [{ node: 'distortion', strength: 0.3, scale: 1.5, scroll: [0.02, 0.05] }, { node: 'soft', distance: 0.5 }] },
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
    { id: 'contact', anchor: 'target', phase: 'impact', color: 'element', range: 1.5,
      intensity: [[0, 0], [0.12, 0.8], [0.3, 0.2], [0.48, 1.6], [0.62, 0.5], [1, 0.1]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 25, seconds: 0.3 }], hitstop: { seconds: 0.04 } },
});
