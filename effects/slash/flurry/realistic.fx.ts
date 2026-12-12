// slash/flurry, realistic (physical, wind): four fast, strong sword cuts in quick succession, each at its own angle and
// sweep direction, each through its own spot near the target, the last one the biggest. The cuts are staggered: each
// lands about a tenth of a second after the previous one and is mostly gone before the next one peaks, so no two read as an X.
// Every cut is a motion-blurred arc (crescent meshes with a procedural tapered smear: a white-hot blade edge on the
// outer rim over a streaky, noise-eroded body that thins and fades toward both tips; the element's ramp on the
// texture's alpha gives the value) over a darker tapered body a little wider than the smear, so it reads on a light
// background. Each cut lands with its own small contact flash at its own spot (an irregular burst: hot core, ragged
// tongues, long axis along the cut) and a spray of hot sparks thrown along the cut that fall under gravity and skip on
// the ground (physical). The last cut is the brightest frame. Wind: thin swirl lines (soft bands on tilted circles,
// procedural lash_band) whip round the target, dust streaks and torn leaves (procedural leaf_torn sprite) are carried
// off in the swirl by curl noise. A layer that belongs to the other element is fully transparent. Numbers are art,
// tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'wind';
const ELS: El[] = ['physical', 'wind'];
type V3 = [number, number, number];

/** Per element: flash (hot, light), body (element dark), sparks or streaks, dust. Ramps: taxonomy/element.yaml. */
interface Pal { hot: string; light: string; dark: [string, string]; spark: [string, string, string, string]; dust: [string, string] }
const PAL: Record<El, Pal> = {
  physical: { hot: '#fff6e4', light: '#f2c98a', dark: ['#2a2420', '#3e3630'], spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], dust: ['#7a6c5e', '#4e443a'] },
  wind: { hot: '#f6fffd', light: '#cdf1ee', dark: ['#1a3a3c', '#2a5052'], spark: ['#f6fffd', '#cdf1ee', '#8fd3d4', '#4a8f94'], dust: ['#a8b8b2', '#7a8c88'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  // alpha only: the smear material's element ramp on texture alpha gives the colour
  cut: () => white([0, 1], [0.35, 0.9], [0.7, 0.4], [1, 0]),
  body: (p) => g([0, p.dark[0], 0.85], [0.4, p.dark[1], 0.65], [1, p.dark[1], 0]),
  carrier: () => white([0, 0], [1, 0]),
  edge: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.7, p.light, 0.4], [1, p.light, 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.8], [1, p.light, 0]),
  swirl: () => white([0, 0], [0.15, 0.9], [0.5, 0.6], [1, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.2, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
  streaks: (p) => g([0, p.dust[0], 0], [0.1, p.dust[1], 0.85], [0.6, p.dust[1], 0.55], [1, p.dust[0], 0]),
  leaves: () => g([0, '#8a8a5a', 0], [0.08, '#7a7a4c', 1], [0.8, '#6a6440', 0.9], [1, '#6a6440', 0]),
  glint: (p) => g([0, '#ffffff', 1], [0.5, p.spark[1], 0.7], [1, p.spark[2], 0]),
};

type Layer = Emitter & { look: string; only?: El; at?: number };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const DEG = 180 / Math.PI;
const dir = (deg: number): V3 => [r3(Math.cos(deg / DEG)), r3(Math.sin(deg / DEG)), 0];

/** Tapered smear and its darker body (tools/textures/procedural/slash_taper.py): a band along the crescent's outer edge
 * that thins and fades toward both tips, so a cut is a tapered stroke, never a filled lens. */
const SMEAR = { file: 'textures/procedural/slash_taper.png' } as const;
const BODY = { file: 'textures/procedural/slash_taper_body.png' } as const;
/** Contact flash: a hot core inside an irregular burst of ragged tongues (slash_taper.py). */
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
const LASH = { file: 'textures/procedural/lash_band.png' } as const;
const LEAF = { file: 'textures/procedural/leaf_torn.png' } as const;

/** One cut: an arc round a pivot that passes through the target. `phi` is the screen angle (deg) of the target seen
 * from the pivot, `cw` the sweep direction, `t` the impact-phase time it lands. */
interface Cut { k: string; t: number; phi: number; cw: boolean; r: number; w: number; span: number; power: number; life: number; at: V3 }
/** Each cut lands about one rig frame after the previous one and is mostly gone before the next one peaks; each passes
 * through its own spot near the target (`at`), so no two cuts overlap as an X and every hit lands somewhere new. */
const CUTS: Cut[] = [
  { k: 'a', t: 0.02, phi: 125, cw: true, r: 1.25, w: 0.62, span: 118, power: 1, life: 0.126, at: [-0.36, 0.22, 0] },
  { k: 'b', t: 0.135, phi: 240, cw: false, r: 1.2, w: 0.64, span: 118, power: 1.05, life: 0.126, at: [0.16, 0.08, 0] },
  { k: 'c', t: 0.25, phi: 345, cw: true, r: 1.15, w: 0.66, span: 125, power: 1.1, life: 0.126, at: [-0.2, -0.24, 0] },
  { k: 'd', t: 0.365, phi: 50, cw: true, r: 1.68, w: 1.04, span: 142, power: 1.3, life: 0.19, at: [0.0, 0.06, 0] },
];
/** Impact phase start (effect seconds). */
const IMPACT = 0.1;
/** Carrier flight to a cut's pivot (s). */
const CARRY = 0.02;
/** The hit sits this far out from `at` toward the cut's outer rim, on the bright blade edge (art, by eye). */
const EDGE = 0.12;
/** Tangent of a cut at the target (its direction of travel there). */
const tangent = (c: Cut): V3 => dir(c.cw ? c.phi - 90 : c.phi + 90);

/** A crescent on the cut's pivot, centred on the target's angle: u runs along the sweep (rotation [90, a, 0] lays u
 * clockwise on screen, [270, -a, 0] counter-clockwise), so the smear's bright head leads. */
const arc = (c: Cut, id: string, look: string, life: number, radius: number, width: number, tex: typeof SMEAR | typeof BODY | typeof LASH, blend: 'additive' | 'alpha', intensity: number, material?: string): Layer => ({
  sub: true, at: c.t, id, look, anchor: 'target', ...once(0), lifetime: life, size: 1,
  rotation3d: c.cw ? [90, c.phi, 0] : [270, -c.phi, 0], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r3(radius), width: r3(width), arc: c.span, segments: 36 }, texture: tex, blend, intensity, cull: 'none', ...(material ? { material } : {}) },
});

const ARCS: Layer[] = CUTS.flatMap((c) => [
  arc(c, `body_${c.k}`, 'body', r3(c.life * 1.1), c.r + 0.03, c.w * 0.95, BODY, 'alpha', 1),
  arc(c, `cut_${c.k}`, 'cut', c.life, c.r, c.w, SMEAR, 'alpha', 1.5 * c.power, 'smear'),
  // the white-hot blade edge riding the outer rim (additive, shorter than the smear)
  arc(c, `edge_${c.k}`, 'edge', r3(c.life * 0.6), c.r + 0.012, c.w * 0.4, LASH, 'additive', 2 * c.power),
]);


const layers: Layer[] = [
  {
    // anticipation: a glint where the first cut will land, the blade catching light
    id: 'glint', look: 'glint', phase: 'anticipation', anchor: 'target', aim: true, ...once(0.01), lifetime: 0.08, size: 0.05,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [-0.4, 0.25, 0],
    render: { mode: 'stretched', stretch: 1.3, texture: 'spark', blend: 'additive', intensity: 1.6 },
  },
  // ---- wind: swirl lines whipping round the target ----
  ...([[0.08, 0.62, 80, [78, 40, 12]], [0.3, 0.7, 95, [70, 300, 30]]] as [number, number, number, V3][]).map(([t, r, a, rot], i): Layer => ({
    id: `swirl_${i}`, look: 'swirl', only: 'wind', phase: 'impact', anchor: 'target', ...once(t), lifetime: 0.25, size: 1,
    rotation3d: rot, shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [1, 1.08]],
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r, width: 0.26, arc: a, segments: 32 }, texture: LASH, blend: 'alpha', intensity: 1, cull: 'none', material: 'smear' },
  })),
  // ---- the cuts: one carrier per cut flies to its pivot and drops the arc there ----
  ...CUTS.map((c): Layer => {
    const p = dir(c.phi).map((v, i) => c.at[i]! - v * c.r) as V3;
    return {
      id: `carrier_${c.k}`, look: 'carrier', phase: 'impact', anchor: 'target', ...once(r3(c.t - CARRY)), lifetime: CARRY, size: 0.01,
      shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: p.map((v) => r3(v / CARRY)) as V3,
      subEmitters: ARCS.filter((l) => l.at === c.t).map((l) => ({ trigger: 'death' as const, emitter: l.id })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
    };
  }),
  ...ARCS,
  // ---- contact: each cut's own hit carrier flies to its spot and drops an irregular flash and a spark spray there ----
  ...CUTS.map((c): Layer => ({
    id: `carrier_hit_${c.k}`, look: 'carrier', phase: 'impact', anchor: 'target', ...once(r3(c.t - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: c.at.map((v, i) => r3((v + dir(c.phi)[i]! * EDGE) / CARRY)) as V3,
    subEmitters: [`flash_${c.k}`, `sparks_${c.k}`].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  })),
  ...CUTS.map((c): Layer => {
    const d = tangent(c);
    const ang = r3(Math.atan2(d[1], d[0]) * DEG);
    return {
      sub: true, id: `flash_${c.k}`, look: 'flash', anchor: 'target', ...once(0), lifetime: 0.075, size: r3(0.42 * c.power), rotation: [ang - 12, ang + 12],
      shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: r3(1.9 * c.power) },
    };
  }),
  // ---- physical: a small directional spray of hot sparks thrown along each cut, falling and skipping ----
  ...CUTS.map((c): Layer => ({
    sub: true, id: `sparks_${c.k}`, look: 'sparks', only: 'physical', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0, count: c.k === 'd' ? 14 : 9 }], lifetime: [0.25, 0.5], speed: [0.4, 1.4], size: [0.016, 0.03],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', colorOverLifetime: [], velocity: tangent(c).map((v) => r3(v * 1.8)) as V3, gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 },
  })),
  // ---- wind: dust streaks and torn leaves carried off in the swirl ----
  {
    id: 'streaks', look: 'streaks', only: 'wind', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    bursts: CUTS.map((c) => ({ time: r3(c.t + 0.01), count: 9 })),
    lifetime: [0.45, 0.7], speed: [0.4, 1.0], size: [0.016, 0.028], shape: { type: 'sphere', radius: 0.5 }, space: 'world',
    colorOverLifetime: [], velocity: [-0.35, 0.3, 0], noise: { strength: 1.0, frequency: 1.4, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.09, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  {
    id: 'leaves', look: 'leaves', only: 'wind', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.08, count: 3 }, { time: 0.24, count: 3 }, { time: 0.38, count: 3 }], lifetime: [0.6, 0.8], speed: [0.2, 0.6],
    size: [0.08, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 }, space: 'world', colorOverLifetime: [],
    velocity: [-0.5, 0.2, 0], gravity: 0.8, noise: { strength: 0.8, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, at: _at, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/flurry',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    smear: { nodes: [{ node: 'ramp', input: 'alpha', gradient: 'element' }] },
  },
  lights: [{ id: 'contacts', anchor: 'target', phase: 'impact', color: 'element', range: 1.2,
    intensity: [[0, 0.2], [0.07, 0.7], [0.17, 0.2], [0.28, 0.8], [0.38, 0.2], [0.49, 0.9], [0.59, 0.3], [0.7, 1.3], [0.85, 0.3], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.45 }], hitstop: { seconds: 0.02 } },
});
