// slash/chop, realistic (physical, earth): a short, heavy downward chop that bites into the ground at the target. The
// blade drops through a short, steep arc round a pivot close above and behind the target (much shorter and steeper than
// slash/overhead): two overlapping smear pieces born one after another, thin at the top and fattening to a thick head
// where it lands, then held a beat as one smear that erodes. A thin cool-grey body under the smear keeps it readable on a
// light background, a heat-haze wake bends the air behind it. At contact: an irregular hot burst (never a disc), a dark
// soft bite in the ground, angular chips arcing out under gravity, bouncing and settling, a low
// dust kick thrown sideways, and a lit dust plume (pre-lit smoke_plume flipbook on a mid-dark dust ramp) that rises,
// spreads, shears with the drift and outlives the hit by seconds. Physical adds white-hot metal sparks with a dark warm
// body skidding forward; earth adds heavier rock chunks and a coarser, browner dust. A layer that belongs to the other
// element is fully transparent. All emitters sit on the target (the arc on a carrier that flies from the target to the
// pivot), so the rig plays it on the ground plane. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'earth';
const ELS: El[] = ['physical', 'earth'];
type V3 = [number, number, number];

/** Per element (taxonomy/element.yaml ramps): blade (hot, light, mid, low), dark body, sparks, plume tint, mark, chips. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; spark: [string, string, string, string]; plume: string; mark: string; chips: [string, string] }
const PAL: Record<El, Pal> = {
  physical: { hot: '#fff4e0', light: '#f2c98a', mid: '#c88a4a', low: '#6e5a4a', dark: ['#5c6068', '#6c7078'], spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], plume: '#ffffff', mark: '#1e1814', chips: ['#b8a898', '#8a7a6a'] },
  earth: { hot: '#f7ecc8', light: '#dcc07a', mid: '#b0803c', low: '#6b4a26', dark: ['#5e6066', '#6e7076'], spark: ['#f7ecc8', '#dcc07a', '#b0803c', '#6b4a26'], plume: '#fff0d8', mark: '#24180e', chips: ['#c0a078', '#7e6446'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  // alpha only: the smear material's ramp on texture alpha gives the colour
  edge: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.7, p.light, 0.4], [1, p.mid, 0]),
  piece: () => white([0, 1], [0.35, 0.9], [1, 0]),
  hold: () => white([0, 1], [0.35, 0.85], [0.7, 0.45], [1, 0]),
  body: (p) => g([0, p.dark[0], 0.75], [0.4, p.dark[1], 0.55], [1, p.dark[1], 0]),
  haze: () => white([0, 0], [0.1, 0.9], [0.6, 0.5], [1, 0]),
  carrier: () => white([0, 0], [1, 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.8], [1, p.light, 0]),
  dull_flash: (p) => g([0, p.hot, 0.85], [0.35, p.light, 0.6], [1, p.mid, 0]),
  bite: (p) => g([0, p.mark, 0], [0.02, p.mark, 0.85], [0.75, p.mark, 0.7], [1, p.mark, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
  spark_tails: () => g([0, '#7a3412', 0.95], [0.3, '#5e2c16', 0.9], [0.7, '#4a3024', 0.55], [1, '#4a3024', 0]),
  chips: (p) => g([0, p.chips[0], 1], [0.85, p.chips[1], 1], [1, p.chips[1], 0]),
  kick: (p) => g([0, p.plume, 0], [0.06, p.plume, 0.8], [0.5, p.plume, 0.45], [1, p.plume, 0]),
  // the plume material maps the flipbook's lit value to a mid-dark dust grey; this only tints and fades it
  plume: (p) => g([0, p.plume, 0], [0.08, p.plume, 0.85], [0.55, p.plume, 0.6], [1, p.plume, 0]),
};

type Layer = Emitter & { look: string; only?: El; at?: number };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const r3 = (x: number) => Math.round(x * 1000) / 1000;

// ---- the chop: a short, steep arc round a pivot close above and behind the target, ending in the ground ----
/** Pivot of the swing relative to the target; the blade-tip radius makes the arc end at the target. */
const PIVOT: V3 = [-0.5, 0.95, 0];
const R = r3(Math.hypot(PIVOT[0], PIVOT[1]));
/** Screen angles (deg, x right, y up) round the pivot: the sweep runs clockwise from START down to END (just past the
 * strike point, so the head is still thick where it bites the ground). A short arc: about 100 degrees. */
const START = 38;
const END = r3((Math.atan2(-PIVOT[1], -PIVOT[0]) * 180) / Math.PI - 5);
const MID = r3((START + END) / 2);
const SMEAR = { file: 'textures/procedural/slash_taper.png' } as const;
const BODY = { file: 'textures/procedural/slash_taper_body.png' } as const;
const BAND = { file: 'textures/procedural/slash_band.png' } as const;
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
const LASH = { file: 'textures/procedural/lash_band.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;

/** A crescent on the pivot spanning screen angles from a down to b (clockwise); its u = 1 end (the smear's bright head)
 * leads the sweep. */
const arc = (id: string, look: string, a: number, b: number, t: number, life: number, radius: number, width: number, tex: typeof SMEAR | typeof BODY | typeof BAND | typeof LASH, blend: 'additive' | 'alpha', intensity: number, material?: string): Layer => ({
  sub: true, at: t, id, look, anchor: 'target', ...once(0), lifetime: life, size: 1,
  rotation3d: [90, r3((a + b) / 2), 0], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 1.02]],
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r3(radius), width: r3(width), arc: r3(a - b), segments: 40 }, texture: tex, blend, intensity, cull: 'none',
    ...(material ? { material } : {}) },
});

/** Effect seconds: the impact phase starts as the blade reaches the ground (a quick, heavy drop). */
const IMPACT = 0.09;
const CARRY = 0.02;
/** Body width of the smear at the head: thick, the chop's weight. */
const W = 0.72;

const ARC_SUBS: Layer[] = [
  // the air-distortion wake: a wide band on the inside of the arc, refracting
  arc('wake', 'haze', START, END, 0.09, 0.45, R - 0.1, 0.95, BAND, 'alpha', 1, 'heat_haze'),
  // the dark body, a little wider than the smear: a dark rim on light backgrounds
  arc('body_a', 'body', START, MID - 10, 0.03, 0.12, R + 0.02, W * 0.5, BODY, 'alpha', 1, 'rag'),
  arc('body', 'body', START, END, 0.09, 0.3, R + 0.02, W * 0.75, BODY, 'alpha', 1, 'rag'),
  // the thick head: a short, fat piece where the blade lands, its widest part just above the bite
  arc('head', 'hold', END + 40, END - 8, IMPACT - 0.02, 0.3, R, W * 1.3, SMEAR, 'alpha', 1.6, 'smear_erode'),
  // two overlapping pieces born as the blade drops, then the full smear held a beat as it erodes
  arc('piece_a', 'piece', START, MID - 10, 0.03, 0.1, R, W * 0.65, SMEAR, 'alpha', 1.2, 'smear_rag'),
  arc('piece_b', 'piece', MID + 12, END, IMPACT - 0.02, 0.14, R, W, SMEAR, 'alpha', 1.5, 'smear_rag'),
  arc('hold', 'hold', START, END, IMPACT, 0.32, R, W, SMEAR, 'alpha', 1.35, 'smear_erode'),
  // the white-hot blade edge on the outer rim, brightest where it bites
  arc('edge_a', 'edge', START, MID - 10, 0.03, 0.08, R + 0.015, W * 0.4, LASH, 'additive', 1.4),
  arc('edge_b', 'edge', MID + 12, END, IMPACT - 0.02, 0.2, R + 0.015, W * 0.55, LASH, 'additive', 2.6),
];

/** Dust plume: the pre-lit flipbook rising out of the bite, growing and drifting off with the swing. */
const plume = (id: string, bursts: { time: number; count: number }[], life: [number, number], size: [number, number], vel: V3, max: number): Layer => ({
  id, look: 'plume', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: max, bursts,
  lifetime: life, speed: [0.05, 0.15], size, rotation: [-25, 25], shape: { type: 'circle', radius: 0.25 },
  space: 'world', velocity: vel, colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
});

const layers: Layer[] = [
  // ---- the bite in the ground: under everything ----
  {
    id: 'bite', look: 'bite', phase: 'impact', anchor: 'target', ...once(0), lifetime: 1.4, size: 0.6, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.04, 1], [1, 1.03]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'bite' },
  },
  // ---- the lit dust plume: behind the hit, the longest layer ----
  plume('plume', [{ time: 0.06, count: 2 }, { time: 0.2, count: 1 }], [1.0, 1.2], [0.6, 0.8], [0.3, 0.14, 0], 4),
  // ---- the swing: a carrier flies to the pivot and drops the arc pieces there ----
  ...[...new Set(ARC_SUBS.map((l) => l.at!))].map((t, i): Layer => ({
    id: `carrier_${i}`, look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(t - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: PIVOT.map((v) => r3(v / CARRY)) as V3,
    subEmitters: ARC_SUBS.filter((l) => l.at === t).map((l) => ({ trigger: 'death' as const, emitter: l.id })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  })),
  ...ARC_SUBS,
  // ---- the dust kick: low lit dust rolled out along the ground both ways from the bite, thinning ----
  ...([[1, 0, 3, 'kick_f'], [-1, 0.02, 2, 'kick_b']] as const).map(([dir, t, n, id]): Layer => ({
    id, look: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n + 1, bursts: [{ time: t, count: n }],
    lifetime: [0.8, 1.05], speed: [0.1, 0.3], size: [0.4, 0.55],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', colorOverLifetime: [], velocity: [dir * 0.9, 0.18, 0],
    sizeOverLifetime: [[0, 0.5], [0.35, 1], [1, 1.4]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'stretched', stretch: 0.35, texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  })),
  // ---- contact: an irregular burst (hot core, ragged tongues along the ground) just above the bite ----
  {
    id: 'carrier_burst', look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(IMPACT - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, r3(0.08 / CARRY), 0],
    subEmitters: ['burst', 'burst_core'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  {
    sub: true, id: 'burst', look: 'dull_flash', anchor: 'target', ...once(0), lifetime: 0.09, size: 0.95, rotation: [-14, 14],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.12]],
    render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 1.3 },
  },
  {
    sub: true, id: 'burst_core', look: 'flash', anchor: 'target', ...once(0), lifetime: 0.06, size: 0.7, rotation: [150, 210],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 2.2 },
  },
  // ---- chips: angular, arcing out under gravity, bouncing and settling; earth adds heavy chunks ----
  ...([[1.5, 2.7, 0.2, 10, 0, 'chips_f'], [-1.1, 2.3, -0.2, 7, 0.01, 'chips_b']] as const).map(([vx, vy, vz, n, t, id]): Layer => ({
    id, look: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n + 2,
    bursts: [{ time: t, count: n }], lifetime: [0.75, 1.0], speed: [0.5, 1.4], size: [0.05, 0.11], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: [vx, vy, vz], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.1 },
    sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  })),
  {
    id: 'chunks', look: 'chips', only: 'earth', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    bursts: [{ time: 0.005, count: 6 }], lifetime: [0.85, 1.1], speed: [0.4, 1.0], size: [0.12, 0.19], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: [0.4, 2.4, 0.1], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.1 },
    sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  // ---- physical: metal sparks skidding low forward, a few back; earth: a few dull grit flecks ----
  {
    id: 'sparks_f', look: 'sparks', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 50,
    bursts: [{ time: 0, count: 32 }, { time: 0.03, count: 14 }], lifetime: [0.35, 0.75], speed: [1.6, 3.3], size: [0.022, 0.04],
    shape: { type: 'cone', angle: 35, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [2.0, 1.9, 0.3], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.065, texture: 'spark', blend: 'additive', intensity: 2.8, order: 1 },
  },
  {
    // the sparks' dark warm bodies: the same throw, wider and alpha-blended, so they read on a light background
    id: 'spark_tails', look: 'spark_tails', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 50,
    bursts: [{ time: 0, count: 32 }, { time: 0.03, count: 14 }], lifetime: [0.35, 0.75], speed: [1.6, 3.3], size: [0.05, 0.07],
    shape: { type: 'cone', angle: 35, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [2.0, 1.9, 0.3], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.07, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks_b', look: 'sparks', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0.01, count: 14 }], lifetime: [0.25, 0.55], speed: [1.4, 3.2], size: [0.018, 0.032],
    shape: { type: 'cone', angle: 35, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [-2.0, 1.8, -0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.055, texture: 'spark', blend: 'additive', intensity: 2.6 },
  },
  {
    id: 'grit', look: 'sparks', only: 'earth', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 36,
    bursts: [{ time: 0, count: 24 }, { time: 0.03, count: 8 }], lifetime: [0.35, 0.7], speed: [1.6, 3.4], size: [0.024, 0.04],
    shape: { type: 'cone', angle: 50, radius: 0.05 }, space: 'world', colorOverLifetime: [], velocity: [0.8, 1.8, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.055, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, at: _at, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/chop',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.45 },
    { name: 'dissipation', start: 0.45, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // ragged smear: edges warped and eaten by noise, so the stroke is torn and uneven, never a clean crescent
    smear_rag: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 6, scroll: [0, 0], octaves: 3, seed: 5 },
        { node: 'ramp', input: 'alpha', gradient: 'element' },
        { node: 'dissolve', from: 0.18, to: 0.6, edge: 0.05, edgeColor: '#c88a4a' },
      ],
    },
    rag: {
      nodes: [
        { node: 'distortion', strength: 0.14, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 5, scroll: [0, 0], octaves: 3, seed: 6 },
        { node: 'dissolve', from: 0.2, to: 0.9, edge: 0.04, edgeColor: '#7a7e86' },
      ],
    },
    // the held smear erodes from its thin end as it fades
    smear_erode: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 6, scroll: [0, 0], octaves: 3, seed: 11 },
        { node: 'ramp', input: 'alpha', gradient: 'element' },
        { node: 'dissolve', from: 0.18, to: 0.95, edge: 0.06, edgeColor: '#c88a4a' },
      ],
    },
    bite: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0.02, edgeColor: '#2a2420' },
      ],
    },
    // pre-lit plume flipbook: its lit value picks a mid-dark dust grey (lit tops, shaded undersides); soft and eroding
    plume: {
      nodes: [
        { node: 'flipbook', blend: true },
        { node: 'ramp', input: 'luma', gradient: g([0, '#1c1814', 1], [0.45, '#3a322a', 1], [1, '#6a5c4e', 1]) },
        { node: 'soft', distance: 0.4 },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'strike', anchor: 'target', phase: 'impact', color: 'element', range: 1.4, intensity: [[0, 1.6], [0.12, 0.7], [0.4, 0.2], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.045, frequency: 22, seconds: 0.16 }], hitstop: { seconds: 0.05 } },
});
