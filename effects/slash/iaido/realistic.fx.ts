// slash/iaido, realistic: a quick-draw cut. A glint winks at the attacker's hip, then ONE thin near-horizontal line flashes
// across the target (a hairline of hot steel, dimmer than what follows), and a faint line lingers while everything
// holds still for a beat. Then the cut bursts open along that line: a white-hot tapered stroke (hot core, element glow,
// a thin dark body so it reads on a light background, a wide air smear) splits outward from the target, a soft flare
// stretched along the cut blooms over it (the brightest frame of the effect), dense sparks spray both ways along the
// cut and fall, angular grit chips arc out and bounce once, and grey-brown dust is left drifting along the cut while a
// thin scar of the line cools. Lightning: a branching arc (procedural storm bolt) flickers along the line in the held
// beat and cracks open with the burst, with blue crackle sparks. A layer that belongs to another element is fully
// transparent. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'lightning';
const ELS: El[] = ['physical', 'lightning'];
type V3 = [number, number, number];

/** Per element: blade (hot, light, mid, low), body (element dark), sparks, smoke/dust, cooling scar. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; spark: [string, string, string, string]; smoke: [string, string]; scar: [string, string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps drive each entry; smoke is the desaturated version (style guide: smoke grey-brown)
  physical: { hot: '#fff6e4', light: '#f6dcb0', mid: '#e0a868', low: '#a86a38', dark: ['#3a3530', '#4a423a'], spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#8c7e70', '#665c50'], scar: ['#ffd8a0', '#e07a30', '#7a2a10'] },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dark: ['#1e1a44', '#2a2660'], spark: ['#fbfcff', '#cfe0ff', '#8fa8ff', '#5148c8'], smoke: ['#767a8c', '#565a6c'], scar: ['#cfe0ff', '#8fa8ff', '#5148c8'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

/** Looks per element; an emitter picks one by `look`. */
const LOOKS: Record<string, (p: Pal) => Gradient> = {
  glint: (p) => g([0, p.hot, 0.9], [0.5, p.light, 0.5], [1, p.mid, 0]),
  // the first line: a hairline of hot steel, bright for a frame, clearly below the burst
  line: (p) => g([0, p.hot, 0.75], [0.45, p.light, 0.55], [1, p.mid, 0]),
  line_body: (p) => g([0, p.dark[0], 0.9], [0.5, p.dark[1], 0.7], [1, p.dark[1], 0]),
  // the held beat: the line stays, faint and cooling, fading out as the cut bursts
  hold: (p) => g([0, p.light, 0], [0.12, p.light, 0.32], [0.75, p.mid, 0.22], [1, p.low, 0]),
  hold_body: (p) => g([0, p.dark[0], 0], [0.12, p.dark[0], 0.7], [0.8, p.dark[1], 0.55], [1, p.dark[1], 0]),
  // air torn along the cut at the burst: grey velocity streaks, the slash's air wake
  wake: (p) => g([0, p.smoke[1], 0], [0.1, p.smoke[1], 0.55], [0.5, p.smoke[0], 0.3], [1, p.smoke[0], 0]),
  lead: (p) => g([0, p.hot, 1], [0.5, p.light, 0.7], [1, p.mid, 0]),
  core: (p) => g([0, p.hot, 1], [0.3, p.light, 0.95], [0.65, p.mid, 0.55], [1, p.low, 0]),
  glow: (p) => g([0, p.light, 0.42], [0.3, p.mid, 0.26], [1, p.low, 0]),
  body: (p) => g([0, p.dark[0], 0.95], [0.5, p.dark[1], 0.85], [1, p.dark[1], 0]),
  smear: (p) => g([0, p.dark[1], 0], [0.08, p.dark[1], 0.5], [0.5, p.smoke[1], 0.28], [1, p.smoke[1], 0]),
  scar: (p) => g([0, p.scar[0], 0], [0.1, p.scar[0], 0.8], [0.45, p.scar[1], 0.5], [1, p.scar[2], 0]),
  flare: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.7, p.light, 0.35], [1, p.mid, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 0.9], [1, p.spark[3], 0]),
  // dark spark tails under the hot ones, so the spray still reads on a light background
  spark_tails: (p) => g([0, p.dark[1], 0.0], [0.15, p.dark[1], 0.55], [0.7, p.dark[1], 0.35], [1, p.dark[1], 0]),
  dust: (p) => g([0, p.smoke[1], 0], [0.08, p.smoke[1], 0.55], [0.45, p.smoke[0], 0.3], [1, p.smoke[0], 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.45], [1, 0]),
  grit: (p) => g([0, p.smoke[1], 0], [0.06, p.smoke[1], 0.85], [0.5, p.smoke[0], 0.5], [1, p.smoke[0], 0]),
  chips: () => g([0, '#8a7866', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
  // lightning: the arc flickers (dim, strike, dim, re-strike) and dies
  bolt_hold: (p) => g([0, p.light, 0], [0.1, p.light, 0.35], [0.3, p.mid, 0.12], [0.5, p.light, 0.4], [0.7, p.mid, 0.1], [0.85, p.light, 0.3], [1, p.mid, 0]),
  bolt: (p) => g([0, p.hot, 1], [0.15, p.light, 0.6], [0.3, p.hot, 0.95], [0.5, p.light, 0.45], [0.65, p.hot, 0.7], [1, p.mid, 0]),
  bolt_rim: (p) => g([0, p.dark[1], 0.7], [0.3, p.dark[1], 0.6], [0.65, p.dark[1], 0.4], [1, p.dark[1], 0]),
};

type Layer = Emitter & { look: string; only?: El };

const DEG = 180 / Math.PI;
const dir = (deg: number): V3 => [Math.cos(deg / DEG), Math.sin(deg / DEG), 0];
const mul = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k];
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Drift of the cut halves (units/s): slow, so the two halves slide apart over the hold. */
const DRIFT = 1.2;
const stretchFor = (len: number, size: number, speed = DRIFT) => (len - size) / speed;

/** The cut line: nearly level, dipping a little toward the far side (the draw runs left to right). */
const ANGLE = -5;
const D = dir(ANGLE);
/** Line length through the target (m). */
const LEN = 1.9;

/** Times (impact phase seconds): the line flashes at T_LINE, holds, the cut bursts open at T_BURST. */
const T_LINE = 0.06;
const T_BURST = 0.3;

type Tex = Layer['render']['texture'];
const common = { phase: 'impact' as const, anchor: 'target' as const, shape: { type: 'point' as const }, space: 'world' as const, colorOverLifetime: [] };

/** A pair of stretched sprites drifting apart along the line from the target, the two halves differing a little in
 * length, width and bend so the cut is never ruler-symmetric. `taper` adds a thin longer piece to narrow the tips. */
function pair(id: string, look: string, t: number, life: number, size: number, len: number, tex: Tex, blend: 'additive' | 'alpha',
  intensity: number, o: { material?: string; speed?: number; taper?: boolean; only?: El; sheet?: Layer['textureSheet']; order?: number } = {}): Layer[] {
  const speed = o.speed ?? DRIFT;
  const HALF: [sign: number, bend: number, kl: number, kw: number][] = [[1, -4, 1.08, 1.08], [-1, 3, 0.9, 0.86]];
  const PIECES: [sfx: string, pl: number, pw: number, pb: number][] = o.taper ? [['', 0.72, 1, 0.3], ['t', 1, 0.55, 1]] : [['', 1, 1, 1]];
  return HALF.flatMap(([sign, bend, kl, kw]) => PIECES.map(([sfx, pl, pw, pb]) => {
    const s = size * kw * pw;
    return {
      ...common, id: `${id}_${sign > 0 ? 'a' : 'b'}${sfx}`, look, ...(o.only ? { only: o.only } : {}), ...once(t), lifetime: life, size: s,
      velocity: mul(dir(ANGLE + bend * pb), sign * speed),
      ...(o.sheet ? { textureSheet: o.sheet } : {}),
      render: { mode: 'stretched', stretch: stretchFor((len / 2) * kl * pl, s, speed), texture: tex, blend, intensity,
        ...(o.material ? { material: o.material } : {}), ...(o.order !== undefined ? { order: o.order } : {}) },
    } as Layer;
  }));
}

const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const GRIT = { file: 'textures/procedural/rock_grit.png' } as const;

const layers: Layer[] = [
  {
    // anticipation: a glint at the attacker's hip, the edge leaving the scabbard
    id: 'glint', look: 'glint', phase: 'anticipation', anchor: 'source', ...once(0.02), lifetime: 0.07, size: 0.05,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0.5, -0.03, 0],
    render: { mode: 'stretched', stretch: 0.5, texture: 'spark', blend: 'additive', intensity: 1.6 },
  },
  // dust torn out along the cut: velocity-stretched, noise-eroded wisps drifting both ways and dispersing (never puffs)
  ...([1, -1] as const).map((sign): Layer => ({
    id: sign > 0 ? 'dust_f' : 'dust_r', look: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: T_BURST + 0.02, count: 8 }, { time: T_BURST + 0.07, count: 6 }], lifetime: [0.8, 1.15], speed: [0.02, 0.08],
    size: [0.07, 0.18], rotation: [0, 360], shape: { type: 'sphere', radius: 0.45 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 1.8]], velocity: [sign * 0.3 * D[0], sign * 0.3 * D[1] + 0.08, 0],
    noise: { strength: 0.12, frequency: 1.2, scrollSpeed: 0.3, octaves: 2 },
    render: { mode: 'stretched', stretch: 1.6, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  })),
  // ---- the line flash and the held beat ----
  ...pair('line_body', 'line_body', T_LINE, 0.11, 0.14, LEN, 'soft_circle', 'alpha', 1, { speed: 0.05 }),
  ...pair('line', 'line', T_LINE, 0.11, 0.05, LEN, 'spark', 'additive', 1.4, { speed: 0.05 }),
  ...pair('hold_body', 'hold_body', T_LINE + 0.07, T_BURST - T_LINE - 0.05, 0.11, LEN * 0.96, 'soft_circle', 'alpha', 1, { speed: 0.02, material: 'hold_erode' }),
  ...pair('hold', 'hold', T_LINE + 0.07, T_BURST - T_LINE - 0.05, 0.035, LEN * 0.94, 'spark', 'additive', 1, { speed: 0.02, material: 'hold_erode' }),
  ...pair('bolt_hold', 'bolt_hold', T_LINE + 0.02, T_BURST - T_LINE, 0.16, LEN * 0.9, BOLT, 'additive', 1.2,
    { speed: 0.03, only: 'lightning', sheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] } }),
  // ---- the burst: the cut splits open along the line ----
  ...pair('smear', 'smear', T_BURST + 0.01, 0.42, 0.42, LEN * 1.05, 'soft_circle', 'alpha', 1, { material: 'smear' }),
  ...pair('body', 'body', T_BURST, 0.42, 0.34, LEN, 'soft_circle', 'alpha', 1, { material: 'body_erode', taper: true }),
  ...pair('glow', 'glow', T_BURST, 0.2, 0.32, LEN, 'spark', 'additive', 1.4),
  ...pair('core', 'core', T_BURST, 0.26, 0.15, LEN, 'spark', 'additive', 2.4, { material: 'blade_erode', taper: true }),
  // the opening zips out from the target to both tips in one frame
  ...pair('lead', 'lead', T_BURST - 0.02, 0.05, 0.12, LEN * 0.8, 'spark', 'additive', 2, { speed: LEN / 0.05 }),
  // a soft flare stretched along the cut (never a disc): the brightest moment
  ...pair('flare', 'flare', T_BURST + 0.004, 0.1, 0.3, LEN * 1.05, 'spark', 'additive', 2.6, { speed: 0.6 }),
  {
    // where the cut opens first: a small hot core joining the two flare halves
    id: 'flare_core', look: 'flare', ...common, ...once(T_BURST + 0.004), lifetime: 0.08, size: 0.36,
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3 },
  },
  ...pair('scar', 'scar', T_BURST + 0.16, 0.36, 0.06, LEN * 0.92, 'spark', 'additive', 1.4, { material: 'scar_erode', speed: 0.05 }),
  ...pair('bolt_rim', 'bolt_rim', T_BURST, 0.26, 0.36, LEN * 1.1, { file: 'textures/procedural/storm_bolt_rim.png' }, 'alpha', 1,
    { speed: 0.4, only: 'lightning', sheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] } }),
  ...pair('bolt', 'bolt', T_BURST, 0.26, 0.34, LEN * 1.1, BOLT, 'additive', 2.2,
    { speed: 0.4, only: 'lightning', sheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] } }),
  // torn air along the cut: a wide refraction band, the slash's distortion wake
  ...([1, -1] as const).map((sign): Layer => ({
    ...common, id: sign > 0 ? 'wake_f' : 'wake_r', look: 'wake', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: T_BURST, count: 7 }, { time: T_BURST + 0.03, count: 4 }], lifetime: [0.15, 0.28], speed: [0, 0.05], size: [0.04, 0.09],
    shape: { type: 'sphere', radius: 0.18 }, velocity: mul(D, sign * 1.6),
    render: { mode: 'stretched', stretch: 0.22, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wake_air' },
  })),
  ...pair('air', 'haze', T_BURST, 0.55, 0.7, LEN * 1.1, 'soft_circle', 'alpha', 1, { speed: 0.05, material: 'heat_haze' }),
  ...([1, -1] as const).flatMap((sign): Layer[] => {
    const k = sign > 0 ? 'f' : 'r';
    const n = sign > 0 ? 22 : 14;
    const spray = {
      phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: n + 4,
      bursts: [{ time: T_BURST, count: Math.round(n * 0.65) }, { time: T_BURST + 0.03, count: Math.round(n * 0.35) }],
      lifetime: [0.25, 0.55] as [number, number], speed: [0.6, 2.0] as [number, number],
      shape: { type: 'sphere' as const, radius: 0.22 }, space: 'world' as const, colorOverLifetime: [],
      velocity: [sign * (sign > 0 ? 0.55 : 1.5) * D[0], sign * D[1] + 1.0, 0] as V3, gravity: 9.8,
      collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
    };
    return [
      // metal sparks flung along the cut, falling and skipping (dark tails under them for the light background)
      { ...spray, id: `spark_tails_${k}`, look: 'spark_tails', size: [0.03, 0.045],
        render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 } },
      { ...spray, id: `sparks_${k}`, look: 'sparks', size: [0.016, 0.03],
        render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.6 } },
    ];
  }),
  ...([1, -1] as const).map((sign): Layer => ({
    // fine grit blown out of the cut both ways at the burst, falling out of the air (dark, so it reads on light too)
    id: `grit_${sign > 0 ? 'f' : 'r'}`, look: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    bursts: [{ time: T_BURST + 0.005, count: 3 }], lifetime: [0.45, 0.7], speed: [0.1, 0.4], size: [0.32, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [sign * 1.1 * D[0], 0.25, 0], gravity: 2,
    sizeOverLifetime: [[0, 0.6], [0.35, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: GRIT, blend: 'alpha', intensity: 1 },
  })),
  {
    // grit chips knocked out of the cut: angular, arcing over, bouncing once and settling
    id: 'chips', look: 'chips', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: T_BURST + 0.01, count: 11 }], lifetime: [0.7, 1.0], speed: [0.8, 2.2], size: [0.06, 0.12], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [0.6, 1.8, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  {
    // lightning: crackle sparks jumping off the arc, short and erratic
    id: 'crackle', look: 'sparks', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: T_BURST + 0.01, count: 14 }, { time: T_BURST + 0.08, count: 8 }], lifetime: [0.12, 0.3], speed: [1.0, 2.4], size: [0.016, 0.026],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', colorOverLifetime: [], gravity: 3,
    noise: { strength: 2.5, frequency: 3, scrollSpeed: 2, octaves: 1 },
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.6 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/iaido',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.7 },
    { name: 'dissipation', start: 0.7, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 5, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#fff4e4' },
      ],
    },
    // the held line thins into a broken hairline as the beat runs out
    hold_erode: {
      nodes: [
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 2, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.6, edge: 0.05, edgeColor: '#ffffff' },
      ],
    },
    body_erode: {
      nodes: [
        { node: 'noise', scale: 1.8, scroll: [0, 0], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.85, edge: 0.12, edgeColor: '#2a2420' },
      ],
    },
    scar_erode: {
      nodes: [
        { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 2, seed: 5 },
        { node: 'dissolve', from: 0.1, to: 0.9, edge: 0.04, edgeColor: '#ffffff' },
      ],
    },
    smear: { nodes: [{ node: 'distortion', strength: 0.18, scale: 2, scroll: [0, 0] }, { node: 'soft', distance: 0.3 }] },
    wake_air: { nodes: [{ node: 'distortion', strength: 0.25, scale: 2, scroll: [0.3, 0] }, { node: 'refraction', strength: 0.015, scale: 4, scroll: [0.4, 0], source: 'noise' }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.02, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.5, scroll: [0, 0.04], octaves: 3, seed: 3 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#3a322c', a: 1 }, { t: 0.5, color: '#6a5e52', a: 1 }, { t: 1, color: '#9a8c7c', a: 1 },
        ] },
        { node: 'dissolve', from: 0.15, to: 0.8, edge: 0.08, edgeColor: '#5a5048' },
        { node: 'soft', distance: 0.5 },
      ],
    },
  },
  lights: [
    { id: 'contact', anchor: 'target', phase: 'impact', color: 'element', range: 1.2,
      intensity: [[0, 0], [0.1, 0.5], [0.2, 0.15], [0.49, 0.1], [0.52, 2.2], [0.66, 0.6], [1, 0.1]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 25, seconds: 0.3 }], hitstop: { seconds: 0.05 } },
});
