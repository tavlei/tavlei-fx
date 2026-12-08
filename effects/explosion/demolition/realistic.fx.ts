// explosion/demolition, realistic (game_changer; fire and earth): a row of five demolition charges blows left to right
// in a quick ripple, then a heavy dust cloud rolls out low along the ground and settles. Anticipation: hot fuse glints
// run into the charges. Peak, per charge: a few white-hot shards for one or two
// frames, a ragged additive hot core, two turbulent fireball clips (procedural textures/procedural/fireball_burst.png,
// kept white; its brightness picks a blackbody ramp: white-yellow pockets, orange, red-brown body, soot rims), a hard
// dark jet of rubble punched straight up, angular chunks (textures/procedural/rock_chips.png) and hot sparks flung out
// that arc down under gravity and skip on the ground. Then the weight: lit smoke-plume clips (procedural
// textures/procedural/smoke_plume.png, lit from the top, fold detail, breaking up as they end; luma to a soot or dust
// ramp, soft against the ground): a low dust bank rolling out from each charge, and per charge smoke columns of varied
// size, life and rise that climb, decelerate and merge into one irregular mass; the smoke outlives the fire. Residue: a
// scorch per charge (fire) or torn cracks (earth, textures/procedural/ground_crack_b.png). Fire keeps heat haze, embers,
// grey-brown concrete dust and dark soot; earth gets thinner fireballs, more rock and grit, and sandy tan dust. No ring.
// Numbers are art, tuned by eye on the renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'earth', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const scaleA = (k: number, gr: Gradient): Gradient => gr.map((p) => ({ ...p, a: p.a * k }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const GRIT = { file: 'textures/procedural/rock_grit.png' } as const;
const CRACK = { file: 'textures/procedural/ground_crack_b.png' } as const;
const SCORCH = { file: 'textures/procedural/zone_mine_scorch.png' } as const;
/** Procedural volumetric 8x8 atlases (white, lit from the top, one-shot): the fireball and the smoke/dust plume. */
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Burst brightness -> blackbody: soot rims, deep red, orange body, yellow, white-yellow in the dense core. */
const BLACKBODY: Gradient = g([[0, '#241c18', 1], [0.035, '#4a2418', 1], [0.06, '#8a3014', 1], [0.09, '#c4521c', 1], [0.13, '#ec8030', 1], [0.18, '#fbab4c', 1], [0.26, '#ffd27a', 1], [0.4, '#fff0c8', 1]]);

/** Concrete dust (fire), plume brightness -> grey-brown: shaded underside, lighter lit top; well under the fire's value. */
const DUST_GREY: Gradient = g([[0, '#1c1916', 1], [0.3, '#38322d', 1], [0.55, '#5a524a', 1], [0.8, '#7e746a', 1], [1, '#968b80', 1]]);
/** Sandy dust (earth), plume brightness -> tan: shaded loam underside, sandy lit top. */
const DUST_TAN: Gradient = g([[0, '#1c1510', 1], [0.3, '#362a1e', 1], [0.55, '#504234', 1], [0.8, '#685846', 1], [1, '#7a6852', 1]]);
/** Soot (fire smoke column), plume brightness -> near-black underside, dark grey-brown lit top. */
const SOOT: Gradient = g([[0, '#161311', 1], [0.35, '#26211e', 1], [0.6, '#3a332e', 1], [0.85, '#544b44', 1], [1, '#665c54', 1]]);
/** Rubble jet, noise -> near-black loam and dark grey clods: the hard dark spine of each blast. */
const DIRT: Gradient = g([[0, '#120c08', 1], [0.3, '#22190f', 1], [0.55, '#382b1f', 1], [0.8, '#54442f', 1], [1, '#665640', 1]]);

/** Charges: x along the row, blown left to right as if a det cord ran from CORD_X at CORD_V. */
const CHARGES = [-1.0, -0.5, 0, 0.5, 1.0];
const CORD_X = -1.6;
const CORD_V = 4;
const CHARGE_Y = 0.3;
const FIRE_AT = CHARGES.map((x) => (x - CORD_X) / CORD_V);
const T0 = FIRE_AT[0]!;
const DURATION = 5.6;
/** The decal lives from its burst (just after the first charge) to the end of the effect. */
const DECAL_LIFE = DURATION - T0 - 0.05;

const W = '#ffffff';
const look = (p: Palette, el: 'fire' | 'earth'): Record<string, Gradient> => {
  const fire = el === 'fire';
  // Material-ramped layers stay white; alpha is the density (and, for the fire bits, the temperature).
  const fireball = g([[0, W, 0], [0.03, W, 1], [0.55, W, 0.9], [0.8, W, 0.45], [1, W, 0]]);
  const roll = g([[0, W, 0], [0.06, W, 0.85], [0.4, W, 0.75], [0.75, W, 0.45], [1, W, 0]]);
  const smoke = g([[0, W, 0], [0.08, W, 0.85], [0.5, W, 0.7], [0.8, W, 0.4], [1, W, 0]]);
  return {
    carrier: g([[0, p[3], 0], [0.55, p[3], 0], [0.75, p[4], 0.8], [1, '#ffffff', 1]]),
    flash: fire ? g([[0, W, 1], [0.4, p[4], 0.9], [1, p[3], 0]]) : g([[0, '#fffaf0', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    burst: fire ? g([[0, '#fff2c8', 1], [0.3, '#ffb23a', 0.85], [0.7, '#ee5a14', 0.4], [1, '#a3200c', 0]])
      : g([[0, '#fff2d8', 0.85], [0.3, '#f2b860', 0.6], [0.7, '#c06a28', 0.25], [1, '#6b3a16', 0]]),
    // Earth: thinner fire bits, so the ramp lands lower: a dirtier, shorter, sooty fireball.
    fireball: fire ? fireball : scaleA(0.75, fireball),
    jet: g([[0, W, 0], [0.03, W, 1], [0.7, W, 0.9], [1, W, 0]]),
    chunks: fire
      ? g([[0, '#d08a50', 0], [0.04, '#a06a44', 1], [0.2, '#6a5244', 1], [0.85, '#4a403a', 1], [1, '#4a403a', 0]])
      : g([[0, p[3], 0], [0.04, '#a88a62', 1], [0.85, '#7a6244', 1], [1, '#7a6244', 0]]),
    sparks: fire
      ? g([[0, W, 1], [0.12, p[4], 1], [0.45, p[3], 1], [0.85, p[2], 0.9], [1, p[1], 0]])
      : g([[0, W, 1], [0.15, p[4], 0.9], [0.45, '#e0a050', 0.7], [1, '#7a4a20', 0]]),
    grit: fire
      ? g([[0, '#6a5e54', 0], [0.1, '#6a5e54', 0.7], [0.6, '#5a4e44', 0.45], [1, '#5a4e44', 0]])
      : g([[0, '#8a7050', 0], [0.1, '#8a7050', 0.95], [0.6, '#76603f', 0.7], [1, '#76603f', 0]]),
    // Dust and smoke: one emitter per material; the element switches them by alpha.
    roll: only(fire, roll),
    roll_e: only(!fire, roll),
    smoke: only(fire, smoke),
    smoke_e: only(!fire, smoke),
    scorch: only(fire, g([[0, '#1a1210', 0], [0.03, '#1a1210', 0.7], [0.75, '#1a1210', 0.62], [1, '#1a1210', 0]])),
    crack: only(!fire, g([[0, p[0], 0], [0.03, p[0], 0.9], [0.75, p[0], 0.85], [1, p[0], 0]])),
    embers: only(fire, g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])),
    haze: g([[0, W, 0], [0.15, W, fire ? 1 : 0.5], [1, W, 0]]),
  };
};

const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), earth: look(RAMPS.earth, 'earth') };
const once = { loop: false, rate: 0, speed: 0 } as const;
const N = CHARGES.length;

/** A per-charge sub emitter: warped soft quads by default; `per` particles per charge. */
const sub = (id: string, per: number, o: Partial<Emitter> & Pick<Emitter, 'lifetime' | 'size' | 'speed' | 'bursts'>, material: string | undefined, order: number): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: per * N + 2, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, ...(material ? { material } : {}), order },
  ...o,
});

// Draw order: decals (-2); dust banks and smoke columns (-1); fireballs (0); hot cores, rubble, chunks, sparks (1);
// flash and the hot burst (2). Inside an order, emitters run back to front.
const ROLL = (id: string, material: string): Emitter => sub(id, 2, {
  // Rolling dust bank: lit plume clips (one clip per life: swell, fold, break up) billowing out low and wide from each
  // charge, drifting, thinning and breaking apart; born above the ground, never below it (soft against the ground).
  lifetime: [2.8, 4.0], speed: [0.05, 0.2], size: [1.15, 1.55], rotation: [-14, 14],
  bursts: [{ time: 0.04, count: 1 }, { time: 0.2, count: 1 }],
  shape: { type: 'sphere', radius: 0.1 }, velocity: [0.03, 0.13, 0],
  sizeOverLifetime: [[0, 0.75], [0.3, 1], [1, 1.2]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
}, material, -1);
const SMOKE = (id: string, material: string): Emitter => sub(id, 2, {
  // Smoke column: big lit plume clips climbing out of each charge, decelerating and hanging; sizes, lives and rise
  // vary so neighbouring columns overlap into one irregular mass; outlives the fire.
  lifetime: [3.4, 4.6], speed: [0.05, 0.25], size: [1.4, 2.1], rotation: [-12, 12],
  bursts: [{ time: 0.08, count: 1 }, { time: 0.3, count: 1 }],
  shape: { type: 'sphere', radius: 0.22 }, velocity: [-0.02, 0.62, 0], gravity: 0.12,
  sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.12]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
}, material, -1);

const emitters: Emitter[] = [
  // One shared ground decal under the whole row (no per-charge copies, so no tiling), spreading as the row goes off and
  // fading out all at once at the end: a scorch (fire) or torn cracks (earth).
  ...([['scorch', SCORCH, 2.9], ['crack', CRACK, 2.8]] as const).map(([id, texture, size]): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0.02, count: 1 }],
    lifetime: DECAL_LIFE, size, rotation: 23, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.45], [0.1, 1], [1, 1]],
    render: { mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order: -2 },
  })),
  SMOKE('smoke', 'soot'),
  SMOKE('smoke_e', 'dust_tan'),
  ROLL('roll', 'dust_grey'),
  ROLL('roll_e', 'dust_tan'),
  // Fireball: two turbulent volumetric clips per charge (procedural fireball_burst.png, every frame once), of varied
  // size and turn; the clip's brightness picks a desaturated blackbody: white-yellow core, orange, red-brown, soot rims.
  sub('fireball', 4, {
    lifetime: [0.6, 0.9], speed: [0.4, 1.1], size: [1.2, 1.8], velocity: [0, 1.4, 0], rotation: [0, 360],
    bursts: [{ time: 0, count: 3 }, { time: 0.04, count: 1 }], shape: { type: 'sphere', radius: 0.15 },
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 0.5 },
    render: { mode: 'stretched', stretch: 0.35, texture: BURST, blend: 'alpha', intensity: 1, material: 'fire', order: 0 },
  }, 'fire', 0),
  {
    // Heat haze: one large subtle quad over the row while it burns.
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0.05, count: 1 }],
    lifetime: 1.4, size: 3.3, shape: { type: 'point' }, space: 'world', velocity: [0, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.75], [1, 1.05]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // Rubble jet: a hard dark punch of loam and broken concrete straight up, stretched along its flight, falling back.
  sub('jet', 7, {
    lifetime: [0.6, 0.9], speed: [0.3, 1.0], size: [0.22, 0.32], velocity: [0, 5.0, 0], gravity: 9.8,
    bursts: [{ time: 0.01, count: 7 }], shape: { type: 'sphere', radius: 0.08 },
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.4]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dirt', order: 1 },
  }, 'dirt', 1),
  sub('grit', 2, {
    // Grit: clouds of fine stone thrown up with the jet, falling out of it.
    lifetime: [0.9, 1.1], speed: [0.2, 0.6], size: [0.5, 0.75], velocity: [0, 4.0, 0], gravity: 7,
    bursts: [{ time: 0.02, count: 2 }], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: GRIT, blend: 'alpha', intensity: 1, order: 1 },
  }, undefined, 1),
  sub('chunks', 9, {
    // Chunks: angular concrete and rock pieces flung up at steep angles, arcing down, bouncing once and settling.
    lifetime: [1.4, 1.9], speed: [1.2, 2.5], size: [0.07, 0.16], velocity: [0, 3.0, 0], gravity: 9.8,
    bursts: [{ time: 0.01, count: 9 }], shape: { type: 'sphere', radius: 0.12 },
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.8, lifetimeLoss: 0.15 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  }, undefined, 1),
  sub('sparks', 12, {
    // Sparks: short hot streaks flung out and up, raining and skipping on the ground.
    lifetime: [0.5, 0.95], speed: [1.3, 2.7], size: [0.024, 0.038], velocity: [0, 1.8, 0], gravity: 9.8,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.12 },
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 }, sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  }, undefined, 1),
  sub('embers', 5, {
    // Embers: slow glowing flecks drifting up in the smoke after the fire.
    lifetime: [1.2, 1.9], speed: [0.3, 0.8], size: [0.022, 0.032], velocity: [0.15, 0.9, 0], gravity: 0.5,
    bursts: [{ time: 0.05, count: 5 }], shape: { type: 'sphere', radius: 0.3 },
    noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  }, undefined, 1),
  // The blast: a ragged additive hot core, torn by coarse noise, and white-hot shards for one or two frames.
  sub('burst', 3, {
    lifetime: [0.1, 0.16], speed: [0.3, 0.9], size: [0.6, 0.8], velocity: [0, 0.8, 0], bursts: [{ time: 0, count: 3 }],
    sizeOverLifetime: [[0, 0.7], [0.35, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.85, material: 'burst', order: 2 },
  }, 'burst', 2),
  sub('flash', 3, {
    lifetime: [0.06, 0.1], speed: [0.5, 1.2], size: [0.55, 0.85], bursts: [{ time: 0, count: 3 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'burst', order: 2 },
  }, 'burst', 2),
];

const SUBS = emitters.filter((e) => e.sub).map((e) => ({ trigger: 'death' as const, emitter: e.id }));

// Charge carriers: each runs from the row's centre to its charge (FXIR has no spawn offset) and fires the blast where it
// dies. Dark most of the way, they show as a hot fuse glint only on the last stretch into the charge (anticipation).
const carriers: Emitter[] = CHARGES.map((x, i): Emitter => ({
  id: `carrier_${i}`, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
  lifetime: FIRE_AT[i]!, size: 0.06, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  velocity: carry([x, CHARGE_Y, 0], FIRE_AT[i]!), subEmitters: SUBS,
  render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 2 },
}));
const ALL = [...carriers, ...emitters];

const withSame = ({ carrier, ...l }: Record<string, Gradient>) => ({
  ...l, ...Object.fromEntries(carriers.map((c) => [c.id, carrier!])),
});
const GRADS = { fire: withSame(ELEMENTS.fire), earth: withSame(ELEMENTS.earth) };

export default defineEffect({
  id: 'explosion/demolition',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: DURATION,
  seed: 6,
  phases: [
    { name: 'anticipation', start: 0, end: T0 },
    { name: 'impact', start: T0, end: 0.8 },
    { name: 'hold', start: 0.8, end: 1.6 },
    { name: 'linger', start: 1.6, end: 3.6 },
    { name: 'dissipation', start: 3.6, end: DURATION },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(GRADS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    fire: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    burst: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 0.6, scroll: [0, 0.2] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.3], octaves: 3, seed: 41 },
      { node: 'dissolve', from: 0.22, to: 0.55, edge: 0.25, edgeColor: '#ff9a30' },
      { node: 'soft', distance: 0.3 },
    ] },
    dirt: { nodes: [
      { node: 'distortion', strength: 0.15, scale: 1.1, scroll: [0.02, 0.2] },
      { node: 'noise', scale: 0.5, scroll: [0, 0.1], octaves: 3, seed: 9 },
      { node: 'ramp', input: 'mask', gradient: DIRT },
      { node: 'dissolve', from: 0.02, to: 0.35, edge: 0.25, edgeColor: '#22190f' },
      { node: 'soft', distance: 0.3 },
    ] },
    dust_grey: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_GREY }, { node: 'soft', distance: 0.6 }] },
    dust_tan: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_TAN }, { node: 'soft', distance: 0.6 }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.6 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.006, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: ALL.map((e) => ({ ...e, colorOverLifetime: GRADS.fire[e.id]! })),
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffc890', intensity: [[0, 6], [0.5, 3], [1, 0.4]], range: 7 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 18, seconds: 0.6 }] },
});
