// slash/dual, realistic (damage; fire, physical): twin blades, two mirrored arcs crossing on the target in quick order.
// Each blade swings around the attacker in a near-horizontal plane tilted toward the camera, the second plane the
// mirror of the first (one arc comes in from upper left, the other from lower left), one beat later; both heads run on past the target, so the strokes meet and
// cross there. A blade is one tapered stroke: a dark steel body (reads on a light background) under a hot streak whose
// round head leads, a ragged grey air smear behind it and, on the second, a refraction band; two in-between poses show
// the sweep before it lands. Each bite flares white-hot for 1-2 frames and throws sparks with dark warm tails on along
// its swing, which arc over under gravity and skip. Fire: blackbody flame licks (white-yellow cooling to soot) peel off
// the crossing, embers ride the heat, a heat haze, and a scorch drops onto the ground under the hit. Physical: angular
// grit chips arc out, land and settle. Both end in a few large lit flipbook plume sprites (soot or brown dust) that
// grow, drift and thin out over ~1.8 s. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'fire' | 'physical';
const ELS: El[] = ['fire', 'physical'];
type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMP: Record<El, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Blade colours per element: hot head, light, mid, low; the dark steel body. */
const BLADE: Record<El, { hot: string; light: string; mid: string; low: string; body: [string, string]; smear: string }> = {
  fire: { hot: '#fff2c8', light: '#ffc060', mid: '#ee6a1c', low: '#a3200c', body: ['#3a0a08', '#4a1a10'], smear: '#5a4a44' },
  physical: { hot: '#fff6e4', light: '#f6dcb0', mid: '#e0a868', low: '#a86a38', body: ['#3a3530', '#4a423a'], smear: '#5a544c' },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const hide = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, a: 0 }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;

const look = (el: El): Record<string, Gradient> => {
  const b = BLADE[el], p = RAMP[el], fire = el === 'fire';
  const only = (on: boolean, gr: Gradient) => (on ? gr : hide(gr));
  return {
    hidden: w([0, 0], [1, 0]),
    // the blades cocked behind the attacker: a dim glint on a dark edge
    windup: g([0, b.light, 0.5], [0.5, b.mid, 0.3], [1, b.low, 0]),
    windup_body: g([0, b.body[0], 0.45], [0.5, b.body[1], 0.3], [1, b.body[1], 0]),
    // in-between poses: on for their frame only
    step_head: g([0, b.hot, 0.85], [0.5, b.light, 0.65], [1, b.mid, 0]),
    step_body: g([0, b.body[0], 0.85], [0.5, b.body[1], 0.6], [1, b.body[1], 0]),
    // the landed blade: white-hot head, held a few frames, then noise-eroded
    head: g([0, b.hot, 0.95], [0.25, b.light, 0.85], [0.6, b.mid, 0.45], [1, b.low, 0]),
    body: g([0, b.body[0], 1], [0.5, b.body[1], 0.85], [1, b.body[1], 0]),
    smear: g([0, b.smear, 0], [0.06, b.smear, 0.8], [0.45, b.smear, 0.45], [1, b.smear, 0]),
    air: w([0, 0], [0.1, 0.9], [0.5, 0.6], [1, 0]),
    // the bite: brightest moment, 1-2 frames
    flare: g([0, '#ffffff', 1], [0.3, b.hot, 0.85], [0.7, b.light, 0.3], [1, b.mid, 0]),
    sparks: fire
      ? g([0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0])
      : g([0, '#fff6dc', 1], [0.25, '#ffc860', 1], [0.6, '#e0661c', 0.9], [1, '#7a1e08', 0]),
    // darker warm body under each spark so it reads on a light background
    spark_tails: g([0, '#3a2014', 0], [0.12, '#3a2014', 0.75], [0.7, '#3a2014', 0.45], [1, '#3a2014', 0]),
    // fire: flame licks whose white tint lets the material's blackbody ramp show, cooling to soot
    flame: only(fire, g([0, '#ffffff', 1], [0.15, '#fff0d8', 1], [0.35, '#e8a070', 0.9], [0.55, '#8a5040', 0.7], [0.8, '#4a3a34', 0.35], [1, '#3e3430', 0])),
    embers: only(fire, g([0, p[4], 0], [0.08, p[3], 1], [0.55, p[2], 0.9], [1, p[1], 0])),
    haze: only(fire, w([0, 0], [0.15, 0.85], [0.6, 0.5], [1, 0])),
    scorch: only(fire, g([0, '#1c1412', 0], [0.03, '#1c1412', 0.75], [0.75, '#1c1412', 0.6], [1, '#1c1412', 0])),
    // physical: chips and drifting dust
    chips: only(!fire, g([0, '#9a8874', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0])),
    // the plume: the material's luma ramp shades it (lit tops, shaded undersides); the tint makes soot or dust
    // the plume: white tint, the material's luma ramp shades it (lit tops, shaded undersides) as soot or dust
    soot: only(fire, w([0, 0], [0.1, 0.8], [0.5, 0.62], [0.8, 0.3], [1, 0])),
    dust_plume: only(!fire, w([0, 0], [0.1, 0.75], [0.5, 0.55], [0.8, 0.25], [1, 0])),
  };
};
const ELEMENTS = Object.fromEntries(ELS.map((el) => [el, look(el)])) as Record<El, Record<string, Gradient>>;
const keyOf = (id: string) => (id.endsWith('_carrier') ? 'hidden' : id.replace(/(_\d+)+$/, ''));

const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Swing radius around the attacker (the rig's from/to are ~2 apart), so each blade's head reaches the target. */
const R = 1.95;
/** Swing planes: horizontal, tilted +-TILT about the attack line, so the two arcs are screen mirrors. */
const TILT = 24;
/** Yaw (0 = toward the target): the tail end of every stroke and the head when it lands past the target. */
const TAIL = -92;
const HEAD = 38;
/** In-between head yaws, shown one frame each before the landed pose. */
const STEPS = [-44, -4];
const DT = 0.022;
/** Blade n: plane tilt, swing start (impact-phase seconds). */
const BLADES: [tilt: number, t0: number][] = [[TILT, 0.0], [-TILT, 0.13]];
/** When blade n's head crosses the target. */
const hitAt = (t0: number) => t0 + DT * STEPS.length;
const IMPACT = 0.07;

const crescent = (radius: number, width: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width, arc: Math.round(arc), segments: 96 });

interface Piece { id: string; from: number; to: number; width: number; dr: number; tex: 'streak' | 'soft_circle'; blend: 'additive' | 'alpha'; intensity: number; material?: string; life: number }
/** A blade with its head at yaw `h`, back to front: air (second blade only), smear, body, hot streak. `last` = landed. */
const pieces = (h: number, last: boolean, air: boolean): Piece[] => last
  ? [
    ...(air ? [{ id: 'air', from: TAIL - 6, to: h + 2, width: 0.75, dr: 0.12, tex: 'soft_circle', blend: 'alpha', intensity: 1, material: 'air_bend', life: 0.42 } as Piece] : []),
    { id: 'smear', from: TAIL - 4, to: h + 2, width: 0.56, dr: 0.1, tex: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks', life: 0.46 },
    { id: 'body', from: TAIL + 2, to: h + 5, width: 0.5, dr: 0.01, tex: 'streak', blend: 'alpha', intensity: 1, material: 'body_erode', life: 0.4 },
    { id: 'head', from: TAIL + 4, to: h + 5, width: 0.3, dr: 0, tex: 'streak', blend: 'additive', intensity: 1.5, material: 'blade_erode', life: 0.36 },
  ]
  : [
    { id: 'step_body', from: Math.max(TAIL, h - 80), to: h + 5, width: 0.42, dr: 0.01, tex: 'streak', blend: 'alpha', intensity: 1, life: DT + 0.004 },
    { id: 'step_head', from: Math.max(TAIL, h - 80), to: h + 5, width: 0.28, dr: 0, tex: 'streak', blend: 'additive', intensity: 1.2, life: DT + 0.004 },
  ];

const blade = (n: number, tilt: number, t0: number): Emitter[] =>
  [...STEPS, HEAD].flatMap((h, k) => {
    const last = k === STEPS.length;
    return pieces(h, last, n === 1).map((q): Emitter => ({
      id: `${q.id}_${n}_${k}`, phase: 'impact', anchor: 'source', aim: true, ...once(t0 + DT * k),
      lifetime: q.life, size: 1, rotation3d: [tilt, (q.from + q.to) / 2, 0], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [], sizeOverLifetime: last ? [[0, 0.99], [0.2, 1], [1, 1.015]] : [[0, 1], [1, 1]],
      render: { mode: 'mesh', mesh: crescent(R + q.dr, q.width, q.to - q.from), texture: q.tex, blend: q.blend, intensity: q.intensity, cull: 'none',
        ...(q.material ? { material: q.material } : {}) },
    }));
  });

/** The contact of blade n: flare, sparks on along its swing (vy up or down). */
const hit = (n: number, t: number, vy: number, sparks: number, sc: number): Emitter[] => {
  const spray = {
    phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0, maxParticles: sparks + 6,
    bursts: [{ time: t + 0.004, count: Math.round(sparks * 0.7) }, { time: t + 0.035, count: Math.round(sparks * 0.3) }],
    lifetime: [0.3, 0.55] as [number, number], speed: [0.7, 2.0] as [number, number],
    shape: { type: 'cone' as const, angle: 40, radius: 0.08 }, space: 'world' as const,
    velocity: [0.6, vy, n ? 0.5 : -0.5] as [number, number, number], gravity: 9.8,
    collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 }, colorOverLifetime: [],
  };
  return [
    {
      id: `flare_${n}`, phase: 'impact', anchor: 'target', ...once(t), lifetime: 0.08, size: 0.34 * sc, rotation: [0, 360],
      shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'flare_rag', order: 1 },
    },
    { ...spray, id: `spark_tails_${n}`, size: [0.03, 0.045], render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 } },
    { ...spray, id: `sparks_${n}`, size: [0.016, 0.03], render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.6, order: 1 } },
  ];
};

const [[, T1], [, T2]] = BLADES as [[number, number], [number, number]];
const H1 = hitAt(T1), H2 = hitAt(T2);

const emitters: Emitter[] = [
  {
    // fire: the scorch the burning edges leave on the ground under the crossing; outlives everything. It is dropped
    // from the target onto the ground (the target stands 1 above it) and stays there.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once(H1), lifetime: 2.0, size: 1.3, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.1, 1], [1, 1.03]],
    velocity: [0, -9, 0], collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'scar', order: -2 },
  },
  // the plume: few large lit flipbook sprites that grow, shear off with the drift and thin out over seconds
  // the plume: few large lit flipbook sprites, overlapping into one mass that grows, shears off downwind and thins
  ...(['soot', 'dust_plume'] as const).map((id): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    // physical: the dust is knocked off at each bite, so it starts right there (it is also the hit's light-background mass)
    bursts: id === 'soot'
      ? [{ time: H1 + 0.04, count: 1 }, { time: H2 + 0.04, count: 2 }, { time: H2 + 0.16, count: 1 }]
      : [{ time: H1 + 0.01, count: 2 }, { time: H2 + 0.01, count: 2 }, { time: H2 + 0.14, count: 1 }],
    lifetime: [1.6, 1.9], speed: [0.05, 0.2], size: [0.8, 1.15], rotation: [-40, 40], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', velocity: [-0.18, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.5]],
    noise: { strength: 0.15, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: id, order: -1 },
  })),
  // the blades cocked behind, one dim glint per plane
  ...BLADES.flatMap(([tilt], n) => ([['windup_body', 0.3, 'soft_circle', 'alpha', 1], ['windup', 0.18, 'streak', 'additive', 1.2]] as const).map(([id, width, tex, blend, intensity]): Emitter => ({
    id: `${id}_${n}`, phase: 'anticipation', anchor: 'source', aim: true, ...once(0), lifetime: n === 0 ? 0.08 : 0.2, size: 1,
    rotation3d: [tilt, -70, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: crescent(R - 0.05, width, 40), texture: tex, blend, intensity, cull: 'none' },
  }))),
  ...BLADES.flatMap(([tilt, t0], n) => blade(n, tilt, t0)),
  {
    // fire: blackbody licks peeling off the crossing and rising, hot inside, sooty at the ragged rim
    id: 'flame', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: H1 + 0.005, count: 4 }, { time: H2 + 0.005, count: 6 }], lifetime: [0.4, 0.65], speed: [0.3, 0.8], size: [0.35, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0.5, 0.8, 0], gravity: -0.5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.35]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'fire' },
  },
  {
    id: 'haze', phase: 'impact', anchor: 'target', ...once(H2), lifetime: 0.7, size: 1.4,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // physical: angular grit chips knocked off at each bite, arcing out, bouncing once and settling
    id: 'chips', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: H1 + 0.01, count: 6 }, { time: H2 + 0.01, count: 8 }], lifetime: [0.75, 1.05], speed: [0.5, 1.3], size: [0.06, 0.11], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0.15, 1.7, 0.1], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 }, sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  ...hit(0, H1, 1.6, 16, 0.85),
  ...hit(1, H2, -0.3, 20, 1.05),
  {
    // fire: embers riding the heat up off the crossing, the last light to go
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: H2 + 0.04, count: 16 }], lifetime: [0.8, 1.3], speed: [0.3, 0.9], size: [0.016, 0.028],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [], velocity: [0.2, 0.8, 0], gravity: -0.2,
    noise: { strength: 0.4, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
];

const fan = (el: El): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, ELEMENTS[el][keyOf(e.id)]!]));
/** Plume brightness -> warm soot greys (fire) or brown earth dust (physical); darker than the hit. */
const SOOT: Gradient = g([0, '#1e1a18', 1], [0.45, '#38322e', 1], [1, '#625a54', 1]);
const DUST: Gradient = g([0, '#2a221c', 1], [0.45, '#4a3e34', 1], [1, '#7a6a58', 1]);

export default defineEffect({
  id: 'slash/dual',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: fan(el) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan('fire')[e.id]! })),
  materials: {
    smear_streaks: {
      nodes: [
        { node: 'distortion', strength: 0.14, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: g([0, '#36302c', 1], [0.5, '#544c46', 1], [1, '#766c62', 1]) },
        { node: 'soft', distance: 0.3 },
      ],
    },
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 6, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#e07a30' },
      ],
    },
    body_erode: {
      nodes: [
        { node: 'noise', scale: 2, scroll: [0, 0], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.85, edge: 0.1, edgeColor: '#2a2420' },
      ],
    },
    air_bend: { nodes: [{ node: 'refraction', strength: 0.012, scale: 6, scroll: [0, 0.3], source: 'noise' }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
    // the bite: a warped, ragged blob (never a clean disc)
    flare_rag: { nodes: [{ node: 'distortion', strength: 0.22, scale: 1.4, scroll: [0, 0.25] }, { node: 'soft', distance: 0.6 }] },
    // a blob warped and eaten by noise; its alpha picks a blackbody ramp (soot rim to white-yellow heart)
    fire: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 1.0, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 9 },
      { node: 'ramp', input: 'alpha', gradient: g([0, '#2a2220', 1], [0.2, '#5a2a18', 1], [0.4, '#b4481a', 1], [0.6, '#ee8a32', 1], [0.8, '#ffd08a', 1], [1, '#fff6e0', 1]) },
      { node: 'dissolve', from: 0, to: 0.4, edge: 0.25, edgeColor: '#2a1a14' },
      { node: 'soft', distance: 0.6 },
    ] },
    // the scorch: an uneven noise-eroded patch, not a disc
    scar: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 0.9, scroll: [0, 0] },
      { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 3, seed: 21 },
      { node: 'dissolve', from: 0.15, to: 0.6, edge: 0.3, edgeColor: '#3a2418' },
    ] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    dust_plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
  },
  lights: [
    { id: 'contact', anchor: 'target', phase: 'impact', color: 'element', range: 1.1,
      intensity: [[0, 0], [0.06, 0.2], [0.09, 1.6], [0.25, 0.4], [0.32, 2.2], [0.5, 0.5], [0.8, 0]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 25, seconds: 0.25 }], hitstop: { seconds: 0.04 } },
});
