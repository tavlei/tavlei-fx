// slash/thrust, realistic: a straight forward stab, no arc. The point glints at the hand, then the blade lunges along
// the aim line as a tight velocity-stretched streak (hot steel core over a thin dark body so it reads on a light
// background) and drives into the target: there a narrow piercing streak holds a few frames and erodes, a conical
// wake of displaced air opens behind the tip (a lit cone mesh, rim-bright, no ring), and the tip bursts: a short
// white-hot flash, uneven glint rays, sparks sprayed forward out of the far side that fall and skip on the ground,
// grit and a drifting dust puff. Lightning adds crackling arcs that run back along the blade and a generated arc
// burst at the tip (Kandinsky 6 Lite flipbook, late frames). A layer that belongs to another element is fully
// transparent. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'lightning';
const ELS: El[] = ['physical', 'lightning'];

/** Per element: blade (hot, light, mid, low), body (element dark), wake tint, sparks, smoke/dust. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; air: string; spark: [string, string, string, string]; smoke: [string, string] }
const PAL: Record<El, Pal> = {
  // taxonomy/element.yaml ramps drive each entry; smoke is the desaturated version (style guide: smoke grey-brown)
  physical: { hot: '#fff6e4', light: '#f6dcb0', mid: '#e0a868', low: '#a86a38', dark: ['#3a3530', '#4a423a'], air: '#d8d0c4', spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#8c7e70', '#665c50'] },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dark: ['#1e1a44', '#2a2660'], air: '#c8d4f0', spark: ['#fbfcff', '#cfe0ff', '#8fa8ff', '#5148c8'], smoke: ['#767a8c', '#565a6c'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
// white at zero alpha: hidden, and atlas layers keep the white tint the flipbook test requires
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  glint: (p) => g([0, p.light, 0], [0.5, p.hot, 0.9], [1, p.light, 0]),
  lunge: (p) => g([0, p.hot, 0.7], [0.6, p.hot, 1], [1, p.light, 0.8]),
  lunge_body: (p) => g([0, p.dark[0], 0.5], [0.6, p.dark[0], 0.8], [1, p.dark[1], 0.6]),
  core: (p) => g([0, p.hot, 1], [0.3, p.light, 0.95], [0.65, p.mid, 0.55], [1, p.low, 0]),
  glow: (p) => g([0, p.light, 0.3], [0.3, p.mid, 0.18], [1, p.low, 0]),
  body: (p) => g([0, p.dark[0], 0.95], [0.5, p.dark[1], 0.85], [1, p.dark[1], 0]),
  wake: (p) => g([0, p.air, 0], [0.1, p.air, 0.55], [0.5, p.air, 0.2], [1, p.air, 0]),
  smear: (p) => g([0, p.dark[1], 0], [0.08, p.dark[1], 0.6], [0.5, p.smoke[1], 0.35], [1, p.smoke[1], 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.85], [1, p.light, 0]),
  rays: (p) => g([0, p.hot, 1], [0.5, p.light, 0.6], [1, p.mid, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 0.9], [1, p.spark[3], 0]),
  dust: (p) => g([0, p.smoke[1], 0.5], [0.1, p.smoke[1], 0.55], [0.45, p.smoke[0], 0.25], [1, p.smoke[0], 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.45], [1, 0]),
  chips: () => g([0, '#8a7866', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
  crackle: () => g([0, '#fbfcff', 1], [0.4, '#cfe0ff', 1], [1, '#8fa8ff', 0]),
  clip: () => white([0, 0], [0.08, 1], [0.6, 0.8], [1, 0]),
};

type Layer = Emitter & { look: string; only?: El };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Rig: from -> to is 2 units along +x. */
const REACH = 2;
/** Lunge speed (units/s): the point crosses the reach in REACH / LUNGE seconds. */
const LUNGE = 20;
/** Launch (anticipation seconds) and the stab's hold at the target. */
const LAUNCH = 0.06;
const HOLD = 0.3;
/** Held streak: a sprite drifting forward very slowly with a long stretch (FXIR length = size + speed x stretch). */
const CREEP = 0.08;
const held = (len: number, size: number) => ({ velocity: [CREEP, 0, 0] as [number, number, number], stretch: (len - size) / CREEP });

const ARCS = { file: 'textures/flipbooks/k6lite/electric_arc_s562.png' } as const;

const base = { anchor: 'target' as const, shape: { type: 'point' as const }, space: 'world' as const, colorOverLifetime: [] };
const streak = (id: string, look: string, len: number, size: number, life: number, tex: 'spark' | 'soft_circle', blend: 'additive' | 'alpha', intensity: number, material?: string): Layer => {
  const h = held(len, size);
  return { ...base, id, look, phase: 'impact', ...once(0), lifetime: life, size, velocity: h.velocity,
    render: { mode: 'stretched', stretch: h.stretch, texture: tex, blend, intensity, ...(material ? { material } : {}) } };
};

const layers: Layer[] = [
  {
    // anticipation: the point catches the light at the hand before it moves
    id: 'glint', look: 'glint', phase: 'anticipation', anchor: 'source', aim: true, ...once(0), lifetime: 0.08, size: 0.35, rotation: 12,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.6, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.4 },
  },
  {
    // the lunge: the blade's point travelling from the hand to the target, a tight streak trailing behind it
    id: 'lunge_body', look: 'lunge_body', phase: 'anticipation', anchor: 'source', ...once(LAUNCH), lifetime: REACH / LUNGE, size: 0.2,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [LUNGE, 0, 0],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'lunge', look: 'lunge', phase: 'anticipation', anchor: 'source', ...once(LAUNCH), lifetime: REACH / LUNGE, size: 0.11,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [LUNGE, 0, 0],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  // conical wake of displaced air: two faint pressure lines opening back from the tip (a V seen from the side, no
  // ring) over a soft air smear along the blade
  ...([8, -8] as const).map((deg, i): Layer => ({
    ...base, id: `wake_${i ? 'lo' : 'hi'}`, look: 'wake', phase: 'impact', ...once(0.005), lifetime: 0.26, size: 0.07,
    velocity: [CREEP * Math.cos((deg * Math.PI) / 180), CREEP * Math.sin((deg * Math.PI) / 180), 0],
    sizeOverLifetime: [[0, 0.6], [0.4, 1.2], [1, 1.8]],
    render: { mode: 'stretched', stretch: (1.35 - 0.07) / CREEP, texture: 'spark', blend: 'additive', intensity: 1.2 },
  })),
  streak('smear', 'smear', 1.6, 0.48, 0.4, 'soft_circle', 'alpha', 1, 'smear'),
  // the piercing streak held in the target, back along the aim line: dark body, element glow, hot core
  streak('body', 'body', 1.75, 0.3, HOLD, 'soft_circle', 'alpha', 1),
  streak('body_tip', 'body', 0.85, 0.3, HOLD * 0.8, 'soft_circle', 'alpha', 1),
  streak('glow', 'glow', 1.8, 0.3, HOLD * 0.7, 'spark', 'additive', 1.1),
  streak('core', 'core', 1.7, 0.14, HOLD, 'spark', 'additive', 2.2),
  {
    // the tip bursts: a white-hot flash, two to three frames
    id: 'flash', look: 'flash', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.08, size: 0.38,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'rays', look: 'rays', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    bursts: [{ time: 0, count: 5 }], lifetime: [0.05, 0.1], speed: 0, size: [0.2, 0.65], rotation: [-60, 60],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.4 },
  },
  {
    // sparks sprayed forward out of the far side, falling and skipping off the ground
    id: 'sparks', look: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: 0, count: 16 }, { time: 0.03, count: 8 }], lifetime: [0.3, 0.55], speed: [0.6, 1.6], size: [0.018, 0.032],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', colorOverLifetime: [], velocity: [0.8, 0.9, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.7, lifetimeLoss: 0.8 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
  {
    // a jet of hot sparks driven straight out of the far side at contact, then the slower spray falls
    id: 'jet', look: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22,
    bursts: [{ time: 0, count: 8 }, { time: 0.05, count: 6 }, { time: 0.1, count: 5 }], lifetime: [0.1, 0.2], speed: [0.2, 0.9], size: [0.016, 0.026],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', colorOverLifetime: [], velocity: [4.2, 0.25, 0], gravity: 4,
    render: { mode: 'stretched', stretch: 0.07, texture: 'spark', blend: 'additive', intensity: 2.8, order: 1 },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 0.5, size: 1.2,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0.3, 0.3, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // dust punched out of the far side, drifting forward and up; outlives everything else
    id: 'dust', look: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], lifetime: [0.8, 1.05], speed: [0.1, 0.4], size: [0.18, 0.4], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [0.3, 1.2], [1, 1.8]],
    velocity: [0.3, 0.15, 0], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  {
    id: 'chips', look: 'chips', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0.01, count: 7 }], lifetime: [0.6, 0.9], speed: [0.6, 1.6], size: [0.035, 0.065], rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: [1.2, 1.0, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // lightning: jagged crackle running back along the blade from the tip
    id: 'crackle', look: 'crackle', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0, count: 10 }, { time: 0.06, count: 8 }], lifetime: [0.08, 0.16], speed: [0.2, 0.6], size: [0.015, 0.03],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: [-6, 0, 0],
    noise: { strength: 0.3, frequency: 4, scrollSpeed: 3, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // lightning: a generated arc burst at the tip (late, thinner frames, at the clip's own fps)
    id: 'arcs', look: 'clip', only: 'lightning', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.25, size: 0.45, rotation: -20,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 28.981, startFrame: 40 },
    render: { mode: 'billboard', texture: ARCS, blend: 'additive', intensity: 1.2, material: 'clip' },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/thrust',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LAUNCH + REACH / LUNGE },
    { name: 'impact', start: LAUNCH + REACH / LUNGE, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 2, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#fff4e4' },
      ],
    },
    smear: { nodes: [{ node: 'distortion', strength: 0.18, scale: 2, scroll: [0, 0] }, { node: 'soft', distance: 0.3 }] },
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
  // a short flick of light at the tip; its range stays above the floor so no ellipse floats under the hit
  lights: [{ id: 'tip', anchor: 'target', phase: 'impact', color: 'element', range: 1.0, intensity: [[0, 2.4], [0.12, 0.6], [0.25, 0], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 28, seconds: 0.12 }], hitstop: { seconds: 0.04 } },
});
