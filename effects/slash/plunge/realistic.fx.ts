// slash/plunge, realistic (damage; physical, lightning): a downward stab from the air that ends in the ground. A dim
// steel glint high above the target; then the blade drives down along a near-vertical, slightly bowed line (crescent
// meshes on a far pivot with the procedural tapered smear: a white-hot edge over a streaky body, thinning toward both
// ends, brightest at the head), laid in two pieces as it falls, then held a beat as one smear that fades. A darker
// tapered body under it keeps it readable on a light background; a heat-haze band refracts the air along the stroke.
// At contact: an irregular hot burst (ragged tongues, never a disc), a dark bite in the ground, the procedural debris
// burst (ridged dust jets) kicked up, angular chips arcing out under gravity, bouncing, shrinking away, and a pre-lit
// dust plume (procedural smoke flipbook on a mid-dark dust ramp) that climbs, shears off and lingers for seconds.
// Physical: metal sparks in two jets with dark tails. Lightning: forked arcs flicker along the stroke and crack out
// across the ground from the contact, crackle sparks, a cold blue-white edge and blue-grey dust.
// A layer that belongs to the other element is fully transparent. Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry } from '../../../spec/src/bands';

type El = 'physical' | 'lightning';
const ELS: El[] = ['physical', 'lightning'];
type V3 = [number, number, number];

/** Per element (ramps: taxonomy/element.yaml): blade hot/light/mid/low, dark body, sparks, dust ramp, bite. */
interface Pal { ramp: [string, string, string, string, string]; hot: string; light: string; mid: string; low: string; dark: [string, string]; spark: [string, string, string, string]; bite: string; shell: string }
const PAL: Record<El, Pal> = {
  physical: {
    ramp: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
    hot: '#fff6e4', light: '#f2c98a', mid: '#c88a4a', low: '#6e5a4a', dark: ['#2a2420', '#3e3630'],
    spark: ['#fff6dc', '#ffc860', '#e0661c', '#7a1e08'],
    bite: '#1e1814', shell: '#5a3a22',
  },
  lightning: {
    ramp: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
    hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dark: ['#1e1a44', '#2a2660'],
    spark: ['#ffffff', '#cfe0ff', '#8fa8ff', '#3e3c86'],
    bite: '#16141e', shell: '#2e2c48',
  },
};

/** Flipbook brightness -> mid-dark dust (lit tops stay well below white): brown earth (physical), scorched blue-grey
 * with an ozone cast (lightning). */
const DUST: Gradient = [{ t: 0, color: '#201b17', a: 1 }, { t: 0.45, color: '#40372f', a: 1 }, { t: 1, color: '#726555', a: 1 }];
const DUST_L: Gradient = [{ t: 0, color: '#1c1d24', a: 1 }, { t: 0.45, color: '#3c3f4c', a: 1 }, { t: 1, color: '#727a90', a: 1 }];
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  carrier: () => white([0, 0], [1, 0]),
  glint: (p) => g([0, p.hot, 0], [0.2, p.hot, 0.7], [0.7, p.light, 0.35], [1, p.mid, 0]),
  // alpha only: the smear material's ramp on texture alpha gives the colour (the element gradient)
  edge: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.7, p.light, 0.4], [1, p.mid, 0]),
  piece: () => white([0, 1], [0.35, 0.9], [1, 0]),
  hold: () => white([0, 0.95], [0.3, 0.75], [0.7, 0.3], [1, 0]),
  body: (p) => g([0, p.dark[0], 0.85], [0.4, p.dark[1], 0.65], [1, p.dark[1], 0]),
  haze: () => white([0, 0], [0.1, 0.9], [0.6, 0.5], [1, 0]),
  flash: (p) => g([0, '#ffffff', 1], [0.35, p.hot, 0.8], [1, p.light, 0]),
  burst: (p) => g([0, p.hot, 1], [0.3, p.light, 0.85], [0.7, p.mid, 0.4], [1, p.low, 0]),
  shell: (p) => g([0, p.shell, 0.8], [0.5, p.dark[1], 0.5], [1, p.dark[0], 0]),
  bite: (p) => g([0, p.bite, 0], [0.02, p.bite, 0.85], [0.75, p.bite, 0.7], [1, p.bite, 0]),
  // the dust materials map flipbook brightness to the element's dust ramp; these give alpha only
  kick: () => white([0, 0.9], [0.35, 0.75], [0.7, 0.3], [1, 0]),
  plume: () => white([0, 0], [0.06, 0.8], [0.4, 0.6], [0.75, 0.28], [1, 0]),
  chips: () => g([0, '#a89480', 1], [0.15, '#7a6a5a', 1], [0.8, '#5e5248', 1], [1, '#5e5248', 0]),
  sparks: (p) => g([0, p.spark[0], 1], [0.25, p.spark[1], 1], [0.6, p.spark[2], 1], [1, p.spark[3], 0]),
  spark_tails: () => g([0, '#3e3630', 0], [0.15, '#3e3630', 0.55], [0.7, '#3e3630', 0.35], [1, '#3e3630', 0]),
  arc_rim: () => g([0, '#2a2660', 1], [0.5, '#2a2660', 0.8], [1, '#1e1a44', 0]),
  arc: (p) => g([0, p.ramp[4], 1], [0.3, p.ramp[3], 0.9], [0.6, p.ramp[4], 0.8], [1, p.ramp[2], 0]),
  arc_weak: (p) => g([0, p.ramp[4], 0.7], [0.3, p.ramp[3], 0.6], [0.6, p.ramp[4], 0.5], [1, p.ramp[2], 0]),
  crackle: (p) => g([0, '#ffffff', 1], [0.3, p.ramp[3], 1], [0.7, p.ramp[2], 0.8], [1, p.ramp[1], 0]),
};

type Layer = Emitter & { look: string; only?: El; at?: number };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Pre-lit plume flipbook (it tears apart on its own late frames), depth-faded. */
const plume = (ramp: Gradient) => ({ nodes: [{ node: 'flipbook' as const, blend: true }, { node: 'ramp' as const, input: 'luma' as const, gradient: ramp }, { node: 'soft' as const, distance: 0.35 }] });
const kick = (ramp: Gradient, edge: string) => ({ nodes: [{ node: 'flipbook' as const, blend: true }, { node: 'noise' as const, scale: 0.9, scroll: [0, 0.08] as [number, number], octaves: 3, seed: 5 }, { node: 'ramp' as const, input: 'luma' as const, gradient: ramp }, { node: 'dissolve' as const, from: 0, to: 0.55, edge: 0.25, edgeColor: edge }, { node: 'soft' as const, distance: 0.3 }] });
const r3 = (x: number) => Math.round(x * 1000) / 1000;

// ---- the stab: a near-vertical, slightly bowed line from high above down into the ground at the target ----
/** Far pivot to the attacker's side and a little up: the stroke is a shallow arc of a big circle through the target. */
const PIVOT: V3 = [-2.4, 0.45, 0];
const R = r3(Math.hypot(PIVOT[0], PIVOT[1]));
/** Screen angles (deg) round the pivot: START high above the target, END just past the contact (into the ground). */
const START = 27;
const END = r3((Math.atan2(-PIVOT[1], -PIVOT[0]) * 180) / Math.PI - 2);
const MID = r3((START + END) / 2);
const SMEAR = { file: 'textures/procedural/slash_taper.png' } as const;
const BODY = { file: 'textures/procedural/slash_taper_body.png' } as const;
const BAND = { file: 'textures/procedural/slash_band.png' } as const;
const LASH = { file: 'textures/procedural/lash_band.png' } as const;
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
const KICK = { file: 'textures/procedural/debris_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_RIM = { file: 'textures/procedural/storm_bolt_rim.png' } as const;

const arc = (id: string, look: string, a: number, b: number, t: number, life: number, radius: number, width: number, tex: typeof SMEAR, blend: 'additive' | 'alpha', intensity: number, material?: string): Layer => ({
  sub: true, at: t, id, look, anchor: 'target', ...once(0), lifetime: life, size: 1,
  rotation3d: [90, r3((a + b) / 2), 0], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 1.01]],
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: r3(radius), width: r3(width), arc: r3(a - b), segments: 32 }, texture: tex, blend, intensity, cull: 'none',
    ...(material ? { material } : {}) },
});

/** Effect seconds: the impact phase starts as the point reaches the ground. */
const IMPACT = 0.085;
/** Carrier life (two sim steps; `carry` gives the velocity that lands it exactly). */
const CARRY = 0.035;
/** Body width of the smear: a stab is narrower than a swing. */
const W = 0.42;

const ARC_SUBS: Layer[] = [
  arc('wake', 'haze', START + 2, END, 0.1, 0.5, R - 0.04, 0.6, BAND, 'alpha', 1, 'heat_haze'),
  arc('body_a', 'body', START, MID - 4, 0.045, 0.12, R + 0.02, W * 1.1, BODY, 'alpha', 1),
  arc('body', 'body', START, END, IMPACT - 0.02, 0.34, R + 0.02, W * 1.25, BODY, 'alpha', 1),
  arc('piece_a', 'piece', START, MID - 4, 0.045, 0.11, R, W * 0.85, SMEAR, 'alpha', 1.2, 'smear'),
  arc('piece_b', 'piece', MID + 6, END, IMPACT - 0.03, 0.12, R, W, SMEAR, 'alpha', 1.4, 'smear'),
  arc('hold', 'hold', START, END, IMPACT, 0.32, R, W, SMEAR, 'alpha', 1.3, 'smear'),
  arc('edge_a', 'edge', START, MID - 4, 0.045, 0.09, R + 0.01, W * 0.6, LASH, 'additive', 1.5),
  arc('edge_b', 'edge', MID + 6, END, IMPACT - 0.03, 0.13, R + 0.01, W * 0.7, LASH, 'additive', 2.4),
];

/** Lightning arcs: forked channels laid along a direction (stretched along their velocity), flickering. */
const bolt = (id: string, look: string, rim: boolean, count: number, at: number, dir: V3, len: number, w: number, life: [number, number], cone = 8): Layer => {
  const v = 1;
  return {
    id, look, only: 'lightning', phase: at < IMPACT ? 'anticipation' : 'impact', anchor: 'target', loop: false, rate: 0,
    maxParticles: count + 1, bursts: [{ time: r3(at < IMPACT ? at : at - IMPACT), count }], lifetime: life, speed: 0.15,
    size: rim ? r3(w * 1.6) : w, shape: { type: 'cone', angle: cone, radius: 0.03 }, space: 'world', colorOverLifetime: [],
    velocity: [r3(dir[0] * v), r3(dir[1] * v), r3(dir[2] * v)],
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
    render: rim
      ? { mode: 'stretched', stretch: r3(len / v), texture: BOLT_RIM, blend: 'alpha', intensity: 1 }
      : { mode: 'stretched', stretch: r3(len / v), texture: BOLT, blend: 'additive', intensity: 2.2, order: 1 },
  };
};
/** Down the stroke, from its top: the stroke direction (top -> contact). */
const TOP: V3 = [r3(PIVOT[0] + R * Math.cos((START * Math.PI) / 180)), r3(PIVOT[1] + R * Math.sin((START * Math.PI) / 180)), 0];
const DOWN: V3 = (() => { const l = Math.hypot(TOP[0], TOP[1]); return [r3(-TOP[0] / l), r3(-TOP[1] / l), 0]; })();

const layers: Layer[] = [
  // ---- the bite in the ground: under everything, stays ----
  {
    id: 'bite', look: 'bite', phase: 'impact', anchor: 'target', ...once(0), lifetime: 2.5, size: 0.8, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.03, 1], [1, 1.03]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'bite' },
  },
  // ---- per element (the other is transparent): the ground kick and the dust plume ----
  ...ELS.flatMap((el): Layer[] => {
    const sfx = el === 'physical' ? '' : '_l';
    return [
      // the dust plume: the pre-lit smoke flipbook on a mid-dark dust ramp; few large sprites that climb, grow, shear off
      // downwind and thin out, outliving everything else
      {
        id: `plume${sfx}`, look: 'plume', only: el, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
        bursts: [{ time: 0.03, count: 1 }, { time: 0.1, count: 1 }, { time: 0.22, count: 1 }], lifetime: [2.3, 2.5], speed: [0.05, 0.15],
        size: [1.0, 1.25], rotation: [-35, 35], shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [],
        velocity: [0.42, 0.26, 0], gravity: -0.06, sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1.6]],
        noise: { strength: 0.1, frequency: 0.7, scrollSpeed: 0.2, octaves: 2 },
        textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
        render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: `plume${sfx}`, order: -1 },
      },
      // the ground kick: the procedural debris burst (ridged dust jets thrown up, sagging into haze)
      {
        id: `kick${sfx}`, look: 'kick', only: el, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
        bursts: [{ time: 0.0, count: 1 }, { time: 0.05, count: 1 }], lifetime: [1.0, 1.3], speed: [0.05, 0.15], size: [1.0, 1.25],
        rotation: [-10, 10], shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.12, 0],
        sizeOverLifetime: [[0, 0.85], [1, 1.12]], textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
        render: { mode: 'billboard', texture: KICK, blend: 'alpha', intensity: 1, material: `kick${sfx}`, order: -1 },
      },
    ];
  }),
  // ---- the stab: carriers fly from the target to the far pivot and drop the stroke pieces there ----
  ...[...new Set(ARC_SUBS.map((l) => l.at!))].map((t, i): Layer => ({
    id: `carrier_${i}`, look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(t - CARRY)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: carry(PIVOT, CARRY),
    subEmitters: ARC_SUBS.filter((l) => l.at === t).map((l) => ({ trigger: 'death' as const, emitter: l.id })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  })),
  ...ARC_SUBS,
  // ---- anticipation: a dim glint high above, where the point starts its fall ----
  {
    id: 'carrier_glint', look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(0), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: carry(TOP, CARRY),
    subEmitters: [{ trigger: 'death', emitter: 'glint' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  {
    sub: true, id: 'glint', look: 'glint', anchor: 'target', ...once(0), lifetime: 0.14, size: 0.09, rotation: [-20, 20],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [r3(DOWN[0] * 2), r3(DOWN[1] * 2), 0],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
  },
  // ---- angular chips: up at ~45 deg both ways, arcing under gravity, bouncing, then shrinking away (no pop) ----
  ...([[1.5, 2.6, 0.2, 9, 0, 'chips_f'], [-1.3, 2.4, -0.2, 7, 0.01, 'chips_b']] as const).map(([vx, vy, vz, n, t, id]): Layer => ({
    id, look: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n + 2,
    bursts: [{ time: t, count: n }], lifetime: [0.8, 1.1], speed: [0.4, 1.3], size: [0.06, 0.12], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [], velocity: [vx, vy, vz], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.05 },
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0.2]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  })),
  // ---- contact: a dark torn shell under an irregular hot burst (ragged tongues; never a disc), frames 1-2 ----
  {
    id: 'carrier_burst', look: 'carrier', phase: 'anticipation', anchor: 'target', ...once(r3(IMPACT - CARRY - 0.025)), lifetime: CARRY, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: carry([0, 0.08, 0], CARRY),
    subEmitters: ['shell', 'burst', 'burst_core'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  {
    sub: true, id: 'shell', look: 'shell', anchor: 'target', loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    speed: [1.2, 2.2], lifetime: [0.09, 0.13], size: [0.4, 0.55], rotation: [0, 360], shape: { type: 'cone', angle: 70, radius: 0.05 },
    space: 'world', colorOverLifetime: [], velocity: [0, 0.6, 0],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flare' },
  },
  {
    sub: true, id: 'burst', look: 'burst', anchor: 'target', ...once(0), lifetime: 0.12, size: 1.7, rotation: [-12, 12],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.12]],
    render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 1.2 },
  },
  {
    sub: true, id: 'burst_core', look: 'flash', anchor: 'target', ...once(0), lifetime: 0.07, size: 0.55, rotation: [150, 210],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 2.4 },
  },
  // ---- sparks in two jets up and out of the contact; dark tails so they read on a light background ----
  ...([[1.6, 2.4, 'f', 18, 0], [-1.4, 2.6, 'b', 12, 0.015]] as const).flatMap(([vx, vy, s, n, t]): Layer[] => {
    const base = {
      phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: n + 4,
      bursts: [{ time: t, count: n }, { time: t + 0.03, count: 4 }], lifetime: [0.3, 0.6] as [number, number], speed: [0.8, 2.2] as [number, number],
      shape: { type: 'cone' as const, angle: 30, radius: 0.05 }, space: 'world' as const, colorOverLifetime: [],
      velocity: [vx, vy, 0] as V3, gravity: 9.8, collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.6 },
    };
    return [
      { ...base, id: `spark_tails_${s}`, look: 'spark_tails', size: [0.03, 0.045], render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 } },
      { ...base, id: `sparks_${s}`, look: 'sparks', size: [0.016, 0.03], render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.6, order: 1 } },
    ];
  }),
  // ---- lightning: arcs flicker down the stroke, then crack out across the ground from the contact, weaker each beat ----
  bolt('stroke_rim', 'arc_rim', true, 1, 0.07, DOWN, 1.25, 0.32, [0.05, 0.06], 2),
  bolt('stroke_arc', 'arc', false, 1, 0.07, DOWN, 1.25, 0.32, [0.05, 0.06], 2),
  bolt('fork_rim', 'arc_rim', true, 3, IMPACT + 0.005, [1, 0.12, 0], 0.7, 0.3, [0.06, 0.09], 85),
  bolt('fork_arc', 'arc', false, 3, IMPACT + 0.005, [1, 0.12, 0], 0.7, 0.3, [0.06, 0.09], 85),
  bolt('fork_rim2', 'arc_rim', true, 2, IMPACT + 0.12, [1, 0.1, 0], 0.55, 0.26, [0.05, 0.07], 85),
  bolt('fork_arc2', 'arc_weak', false, 2, IMPACT + 0.12, [1, 0.1, 0], 0.55, 0.26, [0.05, 0.07], 85),
  {
    id: 'crackle', look: 'crackle', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0, count: 10 }, { time: 0.09, count: 6 }, { time: 0.2, count: 5 }], lifetime: [0.05, 0.14], speed: [1.5, 3.5],
    size: [0.018, 0.03], shape: { type: 'cone', angle: 75, radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.6, 0], gravity: 4,
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, l.only && l.only !== el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, at: _at, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('physical')[e.id]! }));

export default defineEffect({
  id: 'slash/plunge',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.7,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 2.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    smear: { nodes: [{ node: 'ramp', input: 'alpha', gradient: 'element' }] },
    flare: { nodes: [{ node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.6 }] },
    bite: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0.02, edgeColor: '#2a2420' },
      ],
    },
    // dust brightness from the pre-lit plume / debris flipbooks -> the element's dust ramp (mid-dark, lit tops)
    plume: plume(DUST),
    plume_l: plume(DUST_L),
    kick: kick(DUST, '#2c261f'),
    kick_l: kick(DUST_L, '#262830'),
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'strike', anchor: 'target', phase: 'impact', color: 'element', range: 1.8, intensity: [[0, 2.2], [0.12, 0.9], [0.35, 0.3], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.18 }], hitstop: { seconds: 0.06 } },
});
