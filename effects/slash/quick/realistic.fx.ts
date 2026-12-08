// slash/quick, realistic (physical, wind; basic): a thin, fast flick of a blade, gone in a few frames. One frame of the
// blade higher up its arc (a short, faint smear), then the cut itself across the target: a thin motion-blurred arc
// (crescent mesh with the procedural tapered smear, white-hot edge on the outer rim, darker body under it so it reads on
// a light background) and a faint band of bent air along it. Where it ends a small uneven glint (1-2 frames) and a
// brief light. Physical: a short spray of hot metal sparks thrown along the cut that fall and skip, a few dark grit
// chips that arc, land and shrink away, and a small puff of grey-brown dust (pre-lit plume clip) that drifts and thins
// for a couple of seconds. Wind: swept dust streaks and two torn leaves carried off along the cut by curl noise, one
// thin swirl line, and a small blue-grey dust haze. Basic intensity: small, low saturation, simple silhouette. A layer
// that belongs to the other element is fully transparent. Numbers are art, tuned by eye on the rig sheets; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'wind';
const ELS: El[] = ['physical', 'wind'];
type V3 = [number, number, number];

/** Per element, from taxonomy/element.yaml ramps, pulled toward grey (basic intensity). */
interface Pal { hot: string; light: string; dark: [string, string]; dust: [string, string] }
const PAL: Record<El, Pal> = {
  physical: { hot: '#fff4e0', light: '#f2c98a', dark: ['#2a2420', '#3e3630'], dust: ['#7a6c5e', '#4e443a'] },
  wind: { hot: '#f6fffd', light: '#cdf1ee', dark: ['#1a3a3c', '#2a4a4c'], dust: ['#7a8c88', '#465a5c'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  carrier: () => white([0, 0], [1, 0]),
  // alpha only: the smear material's element ramp on texture alpha gives the colour
  cut: () => white([0, 1], [0.35, 0.85], [0.7, 0.35], [1, 0]),
  lead: () => white([0, 0.55], [0.6, 0.3], [1, 0]),
  body: (p) => g([0, p.dark[0], 0.8], [0.4, p.dark[1], 0.55], [1, p.dark[1], 0]),
  lead_body: (p) => g([0, p.dark[0], 0.45], [0.6, p.dark[1], 0.25], [1, p.dark[1], 0]),
  edge: (p) => g([0, '#ffffff', 0.95], [0.3, p.hot, 0.85], [0.7, p.light, 0.35], [1, p.light, 0]),
  air: () => white([0, 0], [0.1, 0.9], [0.5, 0.6], [1, 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.75], [1, p.light, 0]),
  sparks: () => g([0, '#fff6dc', 1], [0.2, '#ffc860', 1], [0.6, '#d0621c', 0.95], [1, '#6a1e08', 0]),
  spark_tails: () => g([0, '#3a3028', 0], [0.12, '#3a3028', 0.6], [0.7, '#3a3028', 0.35], [1, '#3a3028', 0]),
  chips: () => g([0, '#8a7866', 1], [0.8, '#5e5246', 1], [1, '#5e5246', 0]),
  dust: () => white([0, 0], [0.08, 0.6], [0.45, 0.45], [0.8, 0.16], [1, 0]),
  swirl: () => white([0, 0], [0.15, 0.85], [0.5, 0.5], [1, 0]),
  streaks: (p) => g([0, p.dust[0], 0], [0.1, p.dust[1], 0.85], [0.6, p.dust[1], 0.5], [1, p.dust[0], 0]),
  leaves: () => g([0, '#7a7a4c', 0], [0.08, '#6e6c44', 1], [0.8, '#5e5a3a', 0.9], [1, '#5e5a3a', 0]),
};

type Layer = Emitter & { look: string; only?: El; at?: string };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const DEG = 180 / Math.PI;
const dir = (deg: number): V3 => [r3(Math.cos(deg / DEG)), r3(Math.sin(deg / DEG)), 0];

const SMEAR = { file: 'textures/procedural/slash_taper.png' } as const;
const BODY = { file: 'textures/procedural/slash_taper_body.png' } as const;
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
const LASH = { file: 'textures/procedural/lash_band.png' } as const;
const LEAF = { file: 'textures/procedural/leaf_torn.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;

/** Impact phase start (effect seconds). */
const IMPACT = 0.09;
/** Carrier flight to a stroke's pivot (s). */
const CARRY = 0.02;

/** A stroke: an arc round a pivot that passes through `at` (target-relative). `phi` is the screen angle (deg) of `at`
 * seen from the pivot; the sweep is clockwise on screen. `t` is the impact-phase time it shows. */
interface Stroke { k: string; t: number; phi: number; r: number; w: number; span: number; life: number; at: V3 }
const CUT: Stroke = { k: 'cut', t: 0.02, phi: 104, r: 1.05, w: 0.5, span: 92, life: 0.15, at: [0, 0.02, 0] };
/** One frame earlier the blade is higher up the same arc: same pivot, the arc's middle 40 degrees back. */
const LEAD_BACK = 40;
const LEAD: Stroke = { k: 'lead', t: -0.07, phi: CUT.phi + LEAD_BACK, r: CUT.r, w: 0.34, span: 70, life: 0.055, at: CUT.at };
/** Both strokes share the cut's pivot. */
const PIVOT = CUT.at.map((v, i) => r3(v - dir(CUT.phi)[i]! * CUT.r)) as V3;
/** Tangent of the cut at the target (its direction of travel there, clockwise). */
const TAN = dir(CUT.phi - 90);
const TAN_ANG = r3(Math.atan2(TAN[1], TAN[0]) * DEG);

const arc = (s: Stroke, id: string, look: string, life: number, radius: number, width: number, span: number,
  tex: typeof SMEAR | typeof BODY | typeof LASH | 'soft_circle', blend: 'additive' | 'alpha', intensity: number, material?: string): Layer => ({
  sub: true, at: s.k, id, look, anchor: 'target', ...once(0), lifetime: life, size: 1,
  rotation3d: [90, s.phi, 0], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.985], [0.3, 1], [1, 1.01]],
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r3(radius), width: r3(width), arc: span, segments: 48 }, texture: tex, blend, intensity, cull: 'none', ...(material ? { material } : {}) },
});

const ARCS: Layer[] = [
  arc(LEAD, 'lead_body', 'lead_body', LEAD.life, LEAD.r + 0.02, LEAD.w * 0.9, LEAD.span, BODY, 'alpha', 1),
  arc(LEAD, 'lead', 'lead', LEAD.life, LEAD.r, LEAD.w, LEAD.span, SMEAR, 'alpha', 1.2, 'smear'),
  arc(CUT, 'air', 'air', 0.22, CUT.r - 0.02, CUT.w * 1.6, CUT.span + 6, 'soft_circle', 'alpha', 1, 'air_bend'),
  arc(CUT, 'body', 'body', 0.22, CUT.r + 0.02, CUT.w * 0.95, CUT.span, BODY, 'alpha', 1, 'body_erode'),
  arc(CUT, 'cut', 'cut', CUT.life, CUT.r, CUT.w, CUT.span, SMEAR, 'alpha', 1.6, 'smear'),
  // the white-hot edge riding the outer rim, shorter-lived than the smear
  arc(CUT, 'edge', 'edge', r3(CUT.life * 0.6), CUT.r + 0.01, CUT.w * 0.32, CUT.span - 8, LASH, 'additive', 1.9),
];

const carrier = (s: Stroke, phase: 'anticipation' | 'impact', time: number): Layer => ({
  id: `carrier_${s.k}`, look: 'carrier', phase, anchor: 'target', ...once(r3(time)), lifetime: CARRY, size: 0.01,
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: PIVOT.map((v) => r3(v / CARRY)) as V3,
  subEmitters: ARCS.filter((l) => l.at === s.k).map((l) => ({ trigger: 'death' as const, emitter: l.id })),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
});

const ALONG = (k: number): V3 => [r3(TAN[0] * k), r3(TAN[1] * k), 0];
const spray = {
  phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: 16,
  bursts: [{ time: CUT.t + 0.01, count: 10 }, { time: CUT.t + 0.035, count: 4 }], lifetime: [0.25, 0.45] as [number, number],
  speed: [0.8, 2.0] as [number, number], shape: { type: 'sphere' as const, radius: 0.05 }, space: 'world' as const,
  velocity: [ALONG(1.8)[0], ALONG(1.8)[1] + 0.6, 0] as V3, gravity: 9.8,
  collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.6 }, colorOverLifetime: [],
};
/** Smoke puff: the pre-lit plume clip, played once, its brightness mapped to a mid-dark dust ramp. */
const puff = (id: string, only: El, material: string): Layer => ({
  id, look: 'dust', only, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
  bursts: [{ time: CUT.t + 0.03, count: 1 }, { time: CUT.t + 0.09, count: 1 }],
  lifetime: [1.0, 1.15], speed: [0.1, 0.2], size: [0.5, 0.62], rotation: [-40, 40],
  shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [],
  velocity: [r3(TAN[0] * 0.35), 0.18, 0], noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.25, octaves: 2 },
  sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1.7]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});

const layers: Layer[] = [
  puff('dust', 'physical', 'dust_plume'),
  puff('haze', 'wind', 'cold_plume'),
  carrier(LEAD, 'anticipation', Math.max(0, IMPACT + LEAD.t - CARRY)),
  carrier(CUT, 'impact', CUT.t - CARRY),
  ...ARCS,
  // ---- wind: one thin swirl line curling off the end of the cut ----
  {
    id: 'swirl', look: 'swirl', only: 'wind', phase: 'impact', anchor: 'target', ...once(CUT.t + 0.03), lifetime: 0.24, size: 1,
    rotation3d: [74, TAN_ANG - 20, 18], shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.85], [1, 1.12]],
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 0.42, width: 0.2, arc: 120, segments: 32 }, texture: LASH, blend: 'alpha', intensity: 1, cull: 'none', material: 'swirl' },
  },
  {
    // the glint where the cut ends: an irregular burst stretched along the cut, 1-2 frames
    id: 'flash', look: 'flash', phase: 'impact', anchor: 'target', ...once(CUT.t + 0.008), lifetime: 0.06, size: 0.3,
    rotation: [TAN_ANG - 10, TAN_ANG + 10], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.05]],
    render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 1.5, order: 1 },
  },
  // ---- physical: hot sparks thrown along the cut (dark tails under, for the light ground), chips that fall and settle ----
  { ...spray, id: 'spark_tails', look: 'spark_tails', only: 'physical', size: [0.026, 0.04],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 } },
  { ...spray, id: 'sparks', look: 'sparks', only: 'physical', size: [0.014, 0.026],
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 } },
  {
    id: 'chips', look: 'chips', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    bursts: [{ time: CUT.t + 0.015, count: 4 }], lifetime: [0.7, 0.95], speed: [0.4, 1.0], size: [0.045, 0.075], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: [ALONG(0.9)[0], 1.5, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.05 }, sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- wind: dust streaks and torn leaves carried off along the cut ----
  {
    id: 'streaks', look: 'streaks', only: 'wind', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22,
    bursts: [{ time: CUT.t + 0.01, count: 14 }, { time: CUT.t + 0.06, count: 6 }],
    lifetime: [0.35, 0.55], speed: [0.3, 0.7], size: [0.018, 0.03], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    colorOverLifetime: [], velocity: [ALONG(1.4)[0], ALONG(1.4)[1] + 0.35, 0], noise: { strength: 0.6, frequency: 1.4, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  {
    id: 'leaves', look: 'leaves', only: 'wind', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    bursts: [{ time: CUT.t + 0.02, count: 2 }], lifetime: [0.8, 1.0], speed: [0.2, 0.4],
    size: [0.07, 0.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [],
    velocity: [ALONG(0.9)[0], 0.45, 0], gravity: 0.9, noise: { strength: 0.7, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 },
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1, order: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, at: _at, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/quick',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.4 },
    { name: 'dissipation', start: 0.4, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    smear: { nodes: [{ node: 'ramp', input: 'alpha', gradient: 'element' }] },
    swirl: { nodes: [{ node: 'ramp', input: 'alpha', gradient: g([0, '#1a3a3c', 1], [0.5, '#4a7c80', 1], [1, '#a8d4d2', 1]) }] },
    // the blade's dark body is eaten from its tail end by noise as it goes
    body_erode: { nodes: [
      { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 3, seed: 4 },
      { node: 'dissolve', from: 0, to: 0.9, edge: 0.1, edgeColor: '#2a2420' },
    ] },
    air_bend: { nodes: [{ node: 'refraction', strength: 0.01, scale: 6, scroll: [0, 0.3], source: 'noise' }] },
    // pre-lit plume: lit tops, shaded undersides; brightness picks mid-dark dust greys, edges eaten by noise
    dust_plume: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'noise', scale: 1.1, scroll: [0, 0.06], octaves: 3, seed: 5 },
      { node: 'ramp', input: 'luma', gradient: g([0, '#221d19', 1], [0.45, '#463d35', 1], [1, '#7a6c5e', 1]) },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.25, edgeColor: '#3a322a' },
      { node: 'soft', distance: 0.3 },
    ] },
    cold_plume: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'noise', scale: 1.1, scroll: [0, 0.06], octaves: 3, seed: 5 },
      { node: 'ramp', input: 'luma', gradient: g([0, '#1c2626', 1], [0.45, '#3a4a4a', 1], [1, '#6a7e7c', 1]) },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.25, edgeColor: '#2e3a3a' },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  lights: [{ id: 'glint', anchor: 'target', phase: 'impact', color: 'element', range: 1,
    intensity: [[0, 0], [0.06, 0.9], [0.25, 0.2], [0.4, 0]] }],
  feel: { hitstop: { seconds: 0.03 } },
});
