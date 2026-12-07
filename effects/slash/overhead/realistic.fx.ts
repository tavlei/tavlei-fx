// slash/overhead, realistic (physical, fire): one vertical top-down chop that ends in the ground. The blade sweeps a
// wide arc round the attacker's shoulder: from high above and behind, over the front and down into the ground at the
// strike point. The sweep is a motion-blurred arc with body width (crescent meshes with a procedural tapered smear: a
// white-hot blade edge on the outer rim over a streaky, noise-eroded body, the band thinning and fading toward both
// tips, brighter toward the head; never a filled lens), laid in three overlapping pieces born one after another so the
// arc travels down, then held for a beat as one full smear that erodes. Under it a darker tapered body a little wider
// than the smear keeps it readable on a light background; behind it an air-distortion wake (heat-haze refraction on
// the arc). At contact an irregular burst (hot core, ragged tongues longer along the ground; never a bar or a disc), a
// dust kick of stretched, noise-eroded dust thrown forward and back, angular rock chips (procedural chip atlas) arcing
// out under gravity and bouncing, a dark bite in the ground and one eroded dust plume that rises,
// spreads and drifts off. Physical adds metal sparks skidding low along the ground. Fire adds a blackbody flame lick
// spread along the ground at the bite, embers that rise and drift, a glowing scorch that cools and grey-brown soot.
// A layer that belongs to the other element is fully transparent. All emitters sit on the target (the arc on a carrier
// that flies from the target to the swing's pivot), so the rig plays it on the ground plane. Numbers are art, tuned by
// eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'physical' | 'fire';
const ELS: El[] = ['physical', 'fire'];
type V3 = [number, number, number];

/** Per element: blade (hot, light, mid, low), body (element dark), sparks, dust/smoke, scorch. Ramps: taxonomy/element.yaml. */
interface Pal { hot: string; light: string; mid: string; low: string; dark: [string, string]; spark: [string, string, string, string]; smoke: [string, string]; scorch: string }
const PAL: Record<El, Pal> = {
  physical: { hot: '#fff6e4', light: '#f2c98a', mid: '#c88a4a', low: '#6e5a4a', dark: ['#2a2420', '#3e3630'], spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'], smoke: ['#7a6c5e', '#4e443a'], scorch: '#1e1814' },
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', dark: ['#3a0a08', '#4a1a10'], spark: ['#fff2c8', '#ffb23a', '#ee5a14', '#a3200c'], smoke: ['#5e524c', '#403834'], scorch: '#1e0e0a' },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  // alpha only: the smear material's ramp on texture alpha gives the colour
  edge: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.7, p.light, 0.4], [1, p.mid, 0]),
  piece: () => white([0, 1], [0.35, 0.9], [1, 0]),
  hold: () => white([0, 0.9], [0.3, 0.75], [0.7, 0.35], [1, 0]),
  body: (p) => g([0, p.dark[0], 0.85], [0.4, p.dark[1], 0.7], [1, p.dark[1], 0]),
  haze: () => white([0, 0], [0.1, 0.9], [0.6, 0.5], [1, 0]),
  carrier: () => white([0, 0], [1, 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.8], [1, p.light, 0]),
  ground_flash: (p) => g([0, p.hot, 0.9], [0.4, p.light, 0.5], [1, p.mid, 0]),
  bite: (p) => g([0, p.scorch, 0], [0.03, p.scorch, 0.85], [0.7, p.scorch, 0.7], [1, p.scorch, 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
  chips: () => g([0, '#b8a898', 1], [0.85, '#8a7a6a', 1], [1, '#8a7a6a', 0]),
  kick: (p) => g([0, p.smoke[1], 0.8], [0.2, p.smoke[1], 0.7], [0.55, p.smoke[0], 0.4], [1, p.smoke[0], 0]),
  plume: (p) => g([0, p.smoke[1], 0], [0.12, p.smoke[1], 0.9], [0.5, p.smoke[0], 0.7], [1, p.smoke[0], 0]),
  lick: () => g([0, '#fff6e0', 1], [0.2, '#ffd27a', 0.9], [0.5, '#e8742a', 0.6], [1, '#7a2a14', 0]),
  embers: () => g([0, '#fff6e0', 1], [0.2, '#ffd27a', 1], [0.5, '#e8742a', 1], [0.8, '#8a3014', 0.9], [1, '#4a1a0c', 0]),
  glow_scorch: () => g([0, '#ffe2a8', 0], [0.05, '#ffb050', 0.8], [0.35, '#d0561a', 0.5], [1, '#5a1c0e', 0]),
};

type Layer = Emitter & { look: string; only?: El; at?: number };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const r3 = (x: number) => Math.round(x * 1000) / 1000;

// ---- the swing: an arc round the pivot (the attacker's shoulder), ending in the ground at the target ----
/** Pivot of the swing relative to the target, and the blade-tip radius (the arc ends at the target). */
const PIVOT: V3 = [-0.85, 1.25, 0];
const R = r3(Math.hypot(PIVOT[0], PIVOT[1]));
/** Screen angles (deg, x right, y up) round the pivot: the sweep runs clockwise from START down to END (just past the
 * strike point, so the smear is still wide where it bites the ground). */
const START = 108;
const END = r3((Math.atan2(-PIVOT[1], -PIVOT[0]) * 180) / Math.PI - 6);
/** Tapered smear and its darker body (tools/textures/procedural/slash_taper.py): a band along the crescent's outer edge
 * that thins and fades toward both tips, so the sweep is a motion-blurred arc, never a filled lens. */
const SMEAR = { file: 'textures/procedural/slash_taper.png' } as const;
const BODY = { file: 'textures/procedural/slash_taper_body.png' } as const;
const BAND = { file: 'textures/procedural/slash_band.png' } as const;
/** Contact flash: a hot core inside an irregular burst of ragged tongues, longer along x (slash_taper.py). */
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
/** A narrow soft band near a crescent's outer edge (tools/textures/procedural/lash_band.py). */
const LASH = { file: 'textures/procedural/lash_band.png' } as const;

/** A crescent on the pivot spanning screen angles from a down to b (clockwise). The mesh's u runs clockwise in this
 * rotation, so its u = 1 end (the smear's bright head) is the leading end of the sweep. */
const arc = (id: string, look: string, a: number, b: number, t: number, life: number, radius: number, width: number, tex: typeof SMEAR | typeof BODY | typeof BAND | typeof LASH, blend: 'additive' | 'alpha', intensity: number, material?: string, order?: number): Layer => ({
  sub: true, at: t, id, look, anchor: 'target', ...once(0), lifetime: life, size: 1,
  rotation3d: [90, r3((a + b) / 2), 0], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 1.02]],
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r3(radius), width: r3(width), arc: r3(a - b), segments: 40 }, texture: tex, blend, intensity, cull: 'none',
    ...(material ? { material } : {}), ...(order !== undefined ? { order } : {}) },
});

/** Effect seconds: the impact phase starts as the blade reaches the ground. */
const IMPACT = 0.15;
/** Each arc layer rides a carrier that flies from the target to the pivot in CARRY s and drops it there at the layer's
 * effect time `at` (one carrier per distinct time). */
const CARRY = 0.02;
/** Body width of the smear at its widest. */
const W = 0.6;

const ARC_SUBS: Layer[] = [
  // the air-distortion wake: a wide band on the inside of the arc, refracting
  arc('wake', 'haze', START, END, 0.12, 0.5, R - 0.08, 0.95, BAND, 'alpha', 1, 'heat_haze'),
  // the dark body, a little wider than the smear on both sides: a dark outer rim on light backgrounds
  arc('body_a', 'body', START, 40, 0.02, 0.17, R + 0.03, W * 0.85, BODY, 'alpha', 1),
  arc('body', 'body', START, END, 0.12, 0.27, R + 0.03, W * 0.95, BODY, 'alpha', 1),
  // the sweep in three overlapping pieces, each born as the blade passes, each brightest at its head, then the full
  // smear held a beat as it fades (the element's ramp on the texture's alpha gives the value)
  arc('piece_a', 'piece', START, 48, 0.02, 0.14, R, W * 0.8, SMEAR, 'alpha', 1.2, 'smear'),
  arc('piece_b', 'piece', 70, 0, 0.08, 0.13, R, W * 0.9, SMEAR, 'alpha', 1.3, 'smear'),
  arc('piece_c', 'piece', 22, END, IMPACT - 0.02, 0.18, R, W, SMEAR, 'alpha', 1.5, 'smear'),
  arc('hold', 'hold', START, END, IMPACT, 0.24, R, W, SMEAR, 'alpha', 1.3, 'smear'),
  // the white-hot blade edge riding the outer rim of each piece (additive), brightest where it bites the ground
  arc('edge_a', 'edge', START, 48, 0.02, 0.1, R + 0.012, W * 0.45, LASH, 'additive', 1.4),
  arc('edge_b', 'edge', 70, 0, 0.08, 0.1, R + 0.012, W * 0.5, LASH, 'additive', 1.9),
  arc('edge_c', 'edge', 22, END, IMPACT - 0.02, 0.14, R + 0.012, W * 0.55, LASH, 'additive', 2.6),
];

const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const layers: Layer[] = [
  // ---- the bite in the ground: drawn under everything ----
  {
    id: 'bite', look: 'bite', phase: 'impact', anchor: 'target', ...once(0), lifetime: 1.5, size: 0.75, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.06, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'bite' },
  },
  {
    id: 'scorch_glow', look: 'glow_scorch', only: 'fire', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 1.1, size: 0.55, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: -1, material: 'bite' },
  },
  // ---- the swing: a carrier flies to the pivot and drops the arc pieces there ----
  ...[...new Set(ARC_SUBS.map((l) => l.at!))].map((t, i): Layer => ({
    id: `carrier_${i}`, look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(t - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: PIVOT.map((v) => r3(v / CARRY)) as V3,
    subEmitters: ARC_SUBS.filter((l) => l.at === t).map((l) => ({ trigger: 'death' as const, emitter: l.id })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  })),
  ...ARC_SUBS,
  // ---- the dust kick: stretched, eroded dust thrown forward and back along the ground ----
  ...([[1.5, 1.1, 0, 8, 'kick_f'], [-1.1, 0.9, 0.02, 6, 'kick_b']] as const).map(([vx, vy, t, n, id]): Layer => ({
    id, look: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n + 2, bursts: [{ time: t, count: n }],
    lifetime: [0.55, 0.85], speed: [0.2, 0.6], size: [0.2, 0.36], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: [vx, vy, 0], gravity: 2.2,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.8]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  })),
  // ---- one eroded dust plume that rises, spreads and drifts off (overlapping, varied, never a stack of balls) ----
  {
    id: 'plume', look: 'plume', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: 0.04, count: 6 }, { time: 0.12, count: 5 }], lifetime: [1.1, 1.4], speed: [0.15, 0.45], size: [0.35, 0.7], rotation: [0, 360],
    shape: { type: 'cone', angle: 70, radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0.3, 0.25, 0], gravity: -0.15,
    noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.45], [0.3, 1], [1, 1.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
  // ---- contact: an irregular burst (hot core, ragged tongues stretched along the ground) just above the bite ----
  {
    id: 'carrier_burst', look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(IMPACT - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, r3(0.1 / CARRY), 0],
    subEmitters: ['burst', 'burst_core'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  {
    sub: true, id: 'burst', look: 'flash', anchor: 'target', ...once(0), lifetime: 0.1, size: 1.6, rotation: [-12, 12],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 1.4 },
  },
  {
    sub: true, id: 'burst_core', look: 'flash', anchor: 'target', ...once(0), lifetime: 0.07, size: 0.9, rotation: [150, 210],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 2.4 },
  },
  // ---- angular chips arcing out under gravity, bouncing and going ----
  ...([[1.6, 2.9, 0.2, 10, 0, 'chips_f'], [-1.2, 2.4, -0.2, 7, 0.01, 'chips_b']] as const).map(([vx, vy, vz, n, t, id]): Layer => ({
    id, look: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n + 2,
    bursts: [{ time: t, count: n }], lifetime: [0.6, 0.85], speed: [0.5, 1.5], size: [0.06, 0.13], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: [vx, vy, vz], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.35 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  })),
  // ---- physical: metal sparks skidding low along the ground, dense forward, few back ----
  {
    id: 'sparks_f', look: 'sparks', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 34,
    bursts: [{ time: 0, count: 22 }, { time: 0.03, count: 8 }], lifetime: [0.25, 0.6], speed: [1.2, 3.2], size: [0.016, 0.032],
    shape: { type: 'cone', angle: 40, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [2.2, 1.5, 0.3], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    id: 'sparks_b', look: 'sparks', only: 'physical', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: 0.01, count: 10 }], lifetime: [0.2, 0.45], speed: [1, 3], size: [0.014, 0.026],
    shape: { type: 'cone', angle: 35, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [-2.2, 1.9, -0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
  // ---- fire: a blackbody flame lick spread along the ground at the bite, embers, soot ----
  {
    id: 'lick', look: 'lick', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0, count: 4 }, { time: 0.04, count: 3 }], lifetime: [0.22, 0.38], speed: [0.6, 1.4], size: [0.22, 0.38], rotation: [0, 360],
    shape: { type: 'cone', angle: 75, radius: 0.08 }, space: 'world', colorOverLifetime: [], velocity: [0.5, 0.7, 0], gravity: -1,
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.25]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'burst_breakup' },
  },
  {
    id: 'embers', look: 'embers', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    bursts: [{ time: 0.01, count: 22 }, { time: 0.08, count: 12 }], lifetime: [0.7, 1.3], speed: [0.5, 1.6], size: [0.014, 0.03],
    shape: { type: 'cone', angle: 50, radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0.5, 1.2, 0], gravity: 1.2,
    noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    id: 'sparks_fire', look: 'sparks', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0, count: 16 }], lifetime: [0.25, 0.5], speed: [1.2, 3], size: [0.014, 0.026],
    shape: { type: 'cone', angle: 45, radius: 0.04 }, space: 'world', colorOverLifetime: [], velocity: [1.8, 1.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, at: _at, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/overhead',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    smear: { nodes: [{ node: 'ramp', input: 'alpha', gradient: 'element' }] },
    bite: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0.02, edgeColor: '#2a2420' },
      ],
    },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.08, scale: 1.2, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.3, scroll: [0, 0.04], octaves: 3, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.4, edge: 0.03, edgeColor: '#5a4e42' },
        { node: 'soft', distance: 0.5 },
      ],
    },
    burst_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.35, scale: 2, scroll: [0, 0.3] },
        { node: 'noise', scale: 2.5, scroll: [0, 0.2], octaves: 3, seed: 8 },
        { node: 'dissolve', from: 0, to: 0.75, edge: 0.08, edgeColor: '#ffb060' },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'strike', anchor: 'target', phase: 'impact', color: 'element', range: 1.6, intensity: [[0, 1.8], [0.15, 0.8], [0.5, 0.25], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.18 }], hitstop: { seconds: 0.05 } },
});
