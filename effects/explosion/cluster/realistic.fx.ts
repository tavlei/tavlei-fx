// explosion/cluster, realistic (damage; fire and physical): a cluster charge kicks open at the target and scatters seven
// bomblets that pop one after another across the area. Anticipation: a dull kick (a dim hot spit and a low dust puff)
// throws the dark bomblets out in uneven arcs, each dragging a thin smoke thread. Impact: each bomblet pops where it
// lands, in turn and at uneven intervals: a white-hot noise-broken flash for one or two frames, a turbulent burst clip
// (procedural fireball_burst flipbook ramped to blackbody) with warped, noise-eroded flame bits and white-hot knots
// inside it for the first half second; the bigger bomblets throw a second, upturned lobe. Spark streaks in uneven jets
// and rock chips are thrown up, fall, skip and settle; a low dust skirt rolls out. Hold and linger: each pop leaves a
// dark soot plume and two lighter plume clips (smoke_plume flipbook) that climb, shear downwind and merge into one
// ragged bank, then break up and thin away over seconds; embers drift in it; a noise-eroded scorch stays under
// each pop. Heat haze: one large subtle quad over the area. Physical swaps the fireball for a tan dust blast with metal
// sparks. Elevated rig view, so the scatter reads as an area. Numbers are art, tuned by eye on the renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'physical', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Fire bits, alpha -> blackbody: thin rim soot, dark red, orange body, yellow, white-hot in the dense middle. */
const FIRE_RAMP: Gradient = g([[0, '#100a08', 1], [0.08, '#2a140e', 1], [0.16, '#6e2410', 1], [0.26, '#c64c16', 1], [0.38, '#ff8a26', 1], [0.52, '#ffc256', 1], [0.68, '#ffeaa8', 1], [0.85, '#ffffff', 1]]);
/** Burst clip brightness -> desaturated blackbody: soot, deep red-brown, orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = g([[0, '#1c1816', 1], [0.12, '#2e2622', 1], [0.25, '#5a3220', 1], [0.4, '#a85a26', 1], [0.58, '#e8a056', 1], [0.75, '#fce0a4', 1], [0.9, '#fff6e4', 1]]);
/** Burst clip brightness -> dust: shadowed brown to sunlit tan (physical). */
const DUSTBODY: Gradient = g([[0, '#2a221c', 1], [0.2, '#4a3c30', 1], [0.4, '#76604a', 1], [0.65, '#a88c6c', 1], [0.9, '#d8c0a0', 1]]);
/** Plume brightness -> warm soot greys, a little lighter on the lit top. */
const SOOT: Gradient = g([[0, '#1e1a18', 1], [0.45, '#3a3430', 1], [0.8, '#5a524c', 1], [1, '#6e6660', 1]]);
/** Dust bits, noise -> tan-brown dust: shadowed folds, sunlit tops. */
const DUST_RAMP: Gradient = g([[0, '#3e3228', 1], [0.35, '#5c4a3a', 1], [0.6, '#7e6650', 1], [0.85, '#9c8266', 1], [1, '#b0967a', 1]]);

/** Bomblets: landing spots (m, around the target) and flight times (s); uneven order and intervals. */
const BOMBLETS = [
  { x: -0.6, z: 0.35, t: 0.3, big: true },
  { x: 0.8, z: -0.3, t: 0.4, big: false },
  { x: -1.4, z: -0.2, t: 0.46, big: false },
  { x: 0.15, z: 0.7, t: 0.58, big: true },
  { x: 0.25, z: -0.85, t: 0.63, big: false },
  { x: -0.95, z: -0.8, t: 0.75, big: false },
  { x: 1.1, z: 0.45, t: 0.88, big: true },
];
const N = BOMBLETS.length;
const G = 9.8;
const KICK = 0.06;

const look = (p: Palette, el: 'fire' | 'physical'): Record<string, Gradient> => {
  const fire = el === 'fire';
  return {
    kick: g([[0, p[4], 1], [0.4, p[3], 0.7], [1, p[2], 0]]),
    kick_dust: fire
      ? g([[0, '#c8c0b8', 0], [0.15, '#c8c0b8', 0.55], [0.6, '#c8c0b8', 0.3], [1, '#c8c0b8', 0]])
      : g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.85], [0.6, '#ffffff', 0.55], [1, '#ffffff', 0]]),
    bomb: fire
      ? g([[0, '#3a3430', 1], [0.6, '#4a3a30', 1], [0.9, '#8a3a18', 1], [1, p[2], 1]])
      : g([[0, '#3a3634', 1], [0.8, '#4a4644', 1], [1, '#8a7a6a', 1]]),
    scorch: fire
      ? g([[0, '#14100e', 0], [0.02, '#14100e', 0.9], [0.8, '#1a1412', 0.75], [1, '#1a1412', 0]])
      : g([[0, '#221c18', 0], [0.02, '#221c18', 0.8], [0.8, '#2a221c', 0.65], [1, '#2a221c', 0]]),
    // Dust skirt (dust material ramps the colour): grey for fire, tan for physical.
    skirt: fire
      ? g([[0, '#a8a098', 0], [0.1, '#a8a098', 0.5], [0.6, '#a8a098', 0.25], [1, '#a8a098', 0]])
      : g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.65], [0.6, '#ffffff', 0.35], [1, '#ffffff', 0]]),
    // Plume (flipbook; the material ramps its brightness to soot greys): thickens fast, thins slowly to nothing.
    // Physical tints it warm, so it reads as brown dust.
    plume: fire
      ? g([[0, '#e4e0dc', 0], [0.08, '#e4e0dc', 0.9], [0.45, '#e4e0dc', 0.78], [0.8, '#e4e0dc', 0.4], [1, '#e4e0dc', 0]])
      : g([[0, '#ffe2c2', 0], [0.08, '#ffe2c2', 0.9], [0.45, '#ffe2c2', 0.75], [0.8, '#ffe2c2', 0.38], [1, '#ffe2c2', 0]]),
    soot: fire
      ? g([[0, '#a09890', 0], [0.06, '#a09890', 0.95], [0.5, '#a09890', 0.75], [1, '#a09890', 0]])
      : g([[0, '#c0a888', 0], [0.06, '#c0a888', 0.95], [0.5, '#c0a888', 0.7], [1, '#c0a888', 0]]),
    fireball: only(fire, g([[0, '#ffffff', 0], [0.05, '#ffffff', 1], [0.3, '#ffffff', 0.85], [0.65, '#ffffff', 0.55], [1, '#ffffff', 0]])),
    // Fireball (flipbook; the material ramps its brightness to blackbody): plays the whole burst to soot once.
    burst: only(fire, g([[0, '#ffffff', 1], [0.7, '#ffffff', 0.95], [1, '#ffffff', 0]])),
    // Physical: the same burst clip ramped to tan dust.
    dustburst: only(!fire, g([[0, '#ffffff', 1], [0.7, '#ffffff', 0.9], [1, '#ffffff', 0]])),
    core: only(fire, g([[0, '#ffffff', 1], [0.4, '#ffffff', 1], [0.75, '#ffffff', 0.8], [1, '#ffffff', 0]])),
    flash: fire ? g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]) : g([[0, '#ffffff', 1], [0.4, p[4], 0.8], [1, p[3], 0]]),
    sparks: fire
      ? g([[0, '#ffffff', 1], [0.12, p[4], 1], [0.45, p[3], 1], [0.85, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.15, '#fff0c8', 1], [0.45, '#f2b060', 1], [0.85, '#9a4a1c', 0.8], [1, '#6a3010', 0]]),
    debris: fire
      ? g([[0, p[3], 0], [0.05, p[3], 1], [0.18, '#7a4028', 1], [0.4, '#4a3a30', 1], [0.9, '#3e302a', 1], [1, '#3e302a', 0]])
      : g([[0, '#a89888', 0], [0.05, '#a89888', 1], [0.3, '#6e5e50', 1], [0.9, '#4a4038', 1], [1, '#4a4038', 0]]),
    embers: only(fire, g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])),
    haze: g([[0, '#ffffff', 0], [0.15, '#ffffff', 1], [0.7, '#ffffff', 0.6], [1, '#ffffff', 0]]),
  };
};

const once = { loop: false, rate: 0, speed: 0 } as const;

/** One pop's layer as a death sub emitter of a bomblet: it spawns where the bomblet landed. */
const pop = (id: string, per: number, o: Omit<Emitter, 'id' | 'sub' | 'anchor' | 'loop' | 'rate' | 'maxParticles' | 'bursts' | 'space' | 'colorOverLifetime'> & { bursts?: Emitter['bursts'] }): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: per * N + 4, space: 'world', colorOverLifetime: [],
  bursts: [{ time: 0, count: per }], ...o,
});
const bit = (texture: 'soft_circle', material: string, order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, material, order });

/** Spark jets: a pop throws two uneven fans, one high and one low, so no pop is a uniform sphere. */
const jet = (id: string, per: number, v: Vec3, spread: [number, number]): Emitter => pop(id, per, {
  lifetime: [0.4, 0.75], speed: spread, size: [0.024, 0.038], shape: { type: 'sphere', radius: 0.1 }, velocity: v, gravity: G,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.35 }, sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
});

// Draw order: scorch and dust skirt on the ground (-2), the smoke bank (-1), fireball bits and the dust blast (0), hot
// knots, flash, sparks, chips and embers on top (1). Emitters inside one order run back to front.
const popLayers: Emitter[] = [
  // Scorch: a noise-eroded dark burn under each pop, laid at once and staying to the end.
  pop('scorch', 1, {
    lifetime: [3.3, 3.5], speed: 0, size: [1.05, 1.3], rotation: [0, 360], shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.45], [0.04, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'scorch', order: -2 },
  }),
  // Dust skirt: low dust bits rolling out along the ground from each pop and slowing (no ring: few, uneven, eroded).
  pop('skirt', 4, {
    lifetime: [0.8, 1.2], speed: [0.6, 1.1], size: [0.35, 0.5], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    velocity: [0.1, 0.1, 0], collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.45]], render: bit('soft_circle', 'dust', -2),
  }),
  // Smoke: each pop leaves two plume clips (born a beat apart, sizes and turns varied) that climb, shear downwind
  // (+x) and merge with the neighbours into one ragged bank; they thin and break up over seconds, never pop off.
  pop('plume', 2, {
    lifetime: [2.5, 3.2], speed: [0.05, 0.2], size: [1.3, 1.9], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.15 },
    velocity: [0.16, 0.5, 0], bursts: [{ time: 0.1, count: 1 }, { time: 0.32, count: 1 }],
    sizeOverLifetime: [[0, 0.55], [0.3, 1], [1, 1.35]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  }),
  // Soot: a darker, smaller plume born out of the fire first, so the bank has a dark heart under lighter billows.
  pop('soot', 1, {
    lifetime: [1.9, 2.4], speed: [0.05, 0.15], size: [1.1, 1.4], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.1 },
    velocity: [0.12, 0.45, 0], bursts: [{ time: 0.05, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.3]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  }),
  // Fireball: one turbulent burst clip per pop (white-yellow heart, orange body, soot rim, rolling into smoke),
  // rising and slowing; sizes and turns vary per pop.
  pop('burst', 1, {
    lifetime: [1.0, 1.3], speed: 0, size: [1.35, 1.75], rotation: [-18, 18], shape: { type: 'point' },
    velocity: [0.1, 0.85, 0], gravity: 0.7, sizeOverLifetime: [[0, 0.55], [0.2, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 0 },
  }),
  // Physical: the same clip as a tan dust blast, two per pop, punched up and out.
  pop('dustburst', 2, {
    lifetime: [1.0, 1.4], speed: [0.2, 0.6], size: [1.1, 1.5], rotation: [-30, 30], shape: { type: 'sphere', radius: 0.12 },
    velocity: [0.1, 0.7, 0], gravity: 0.6, sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'dustburst', order: 0 },
  }),
  // Second lobe: only the bigger bomblets throw a smaller, upturned burst up and to the side a beat later.
  { ...pop('burst_b', 1, {
    lifetime: [0.8, 1.0], speed: 0, size: [0.85, 1.05], rotation: [150, 210], shape: { type: 'point' },
    velocity: [0.7, 1.5, 0.2], gravity: 1.2, bursts: [{ time: 0.05, count: 1 }], sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 0 },
  }), maxParticles: 4 },
  // Flame bits: a few warped, noise-eroded hot bits inside each burst for its first half second, so the fireball
  // burns bright and lumpy before the clip rolls into smoke (dense middles white-yellow, rims soot).
  pop('fireball', 3, {
    lifetime: [0.35, 0.6], speed: [0.2, 0.6], size: [0.7, 0.95], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    velocity: [0.05, 0.8, 0], gravity: -0.4, sizeOverLifetime: [[0, 0.55], [0.15, 1], [1, 1.25]], render: bit('soft_circle', 'fire', 0),
  }),
  // Hot knots: small dense white-yellow bits inside each fireball, dying first.
  pop('core', 2, {
    lifetime: [0.22, 0.4], speed: [0.2, 0.6], size: [0.5, 0.7], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    velocity: [0, 0.7, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]], render: bit('soft_circle', 'fire', 1),
  }),
  // Flash: two or three small noise-broken white-hot shards for a frame or two, not a disc.
  pop('flash', 3, {
    lifetime: [0.05, 0.09], speed: [0.4, 1.0], size: [0.35, 0.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    velocity: [0, 0.6, 0], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.7, material: 'flash', order: 1 },
  }),
  jet('sparks', 9, [0.6, 2.8, 0.3], [1.6, 3.4]),
  jet('sparks_b', 6, [-1.4, 1.0, -0.6], [1.2, 2.6]),
  // Debris: angular rock chips (a random cell each) thrown up at about 45 degrees, falling, bouncing once and settling.
  pop('debris', 6, {
    lifetime: [0.9, 1.3], speed: [1.4, 2.8], size: [0.05, 0.09], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    velocity: [0, 2.6, 0], gravity: G, collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.2 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Embers: glowing flecks riding the heat up into the smoke and cooling.
  pop('embers', 3, {
    lifetime: [1.0, 1.6], speed: [0.4, 1.0], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.3 },
    velocity: [0.25, 0.9, 0], noise: { strength: 0.4, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, bursts: [{ time: 0.06, count: 3 }],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  }),
];

const POP = popLayers.filter((e) => e.id !== 'burst_b').map((e) => ({ trigger: 'death' as const, emitter: e.id }));
const BIG_POP = popLayers.map((e) => ({ trigger: 'death' as const, emitter: e.id }));

const kick: Emitter[] = [
  {
    // Kick dust: a low dull puff where the charge opens.
    id: 'kick_dust', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 5, lifetime: [0.7, 0.9],
    speed: [0.3, 0.6], size: [0.35, 0.5], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0.05, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.4]], render: bit('soft_circle', 'dust', -2),
  },
  {
    // Kick: a dim hot spit at the centre for a few frames (much smaller than any pop, so the pops are the peak).
    id: 'kick', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 2, lifetime: [0.08, 0.12], size: [0.3, 0.4],
    bursts: [{ time: 0, count: 2 }], rotation: [0, 360], shape: { type: 'point' }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.1, material: 'flash', order: 1 },
  },
  // Bomblets: dark bodies arcing out from the kick, each with a thin smoke thread; landing fires its pop.
  ...BOMBLETS.map(({ x, z, t, big }, i): Emitter => ({
    id: `bomb_${i}`, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: t - KICK,
    bursts: [{ time: KICK, count: 1 }], size: 0.075, shape: { type: 'point' }, space: 'world', gravity: G,
    velocity: [x / (t - KICK), (G * (t - KICK)) / 2, z / (t - KICK)], colorOverLifetime: [], subEmitters: big ? BIG_POP : POP,
    trail: { lifetime: 0.22, width: [[0, 0.2], [0.5, 0.6], [1, 1]], colorOverTrail: g([[0, '#6a625c', 0], [0.5, '#6a625c', 0.3], [1, '#5e5650', 0.55]]), minVertexDistance: 0.03 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  })),
  {
    // Heat haze: one large subtle quad over the area while the pops burn.
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.4, size: 3.6, shape: { type: 'point' }, space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
];

// FXIR order = draw order inside one batch: ground layers, smoke, then fire and the bright layers.
const ALL: Emitter[] = [...kick, ...popLayers];
const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), physical: look(RAMPS.physical, 'physical') };
const gradOf = (l: Record<string, Gradient>, id: string): Gradient => l[id.startsWith('bomb_') ? 'bomb' : id === 'sparks_b' ? 'sparks' : id === 'burst_b' ? 'burst' : id]!;
const GRADS = Object.fromEntries(Object.entries(ELEMENTS).map(([k, l]) => [k, Object.fromEntries(ALL.map((e) => [e.id, gradOf(l, e.id)]))]));

export default defineEffect({
  id: 'explosion/cluster',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 4.3,
  seed: 3,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'impact', start: 0.3, end: 1.0 },
    { name: 'hold', start: 1.0, end: 1.6 },
    { name: 'linger', start: 1.6, end: 3.0 },
    { name: 'dissipation', start: 3.0, end: 4.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  rigView: 'elevated',
  elements: Object.fromEntries(Object.entries(GRADS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Flash shards: additive hot light torn by coarse noise, never a clean disc.
    flash: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.6, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.05], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#ffd9a0' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Fire bits: warped soft quads; the ramp reads their alpha (dense middle hot, thin rim soot), noise erodes the rim.
    fire: { nodes: [
      { node: 'distortion', strength: 0.13, scale: 0.7, scroll: [0.05, 0.35] },
      { node: 'noise', scale: 0.35, scroll: [0, 0.25], octaves: 2, seed: 11 },
      { node: 'ramp', input: 'alpha', gradient: FIRE_RAMP },
      { node: 'dissolve', from: 0.08, to: 0.4, edge: 0.22, edgeColor: '#5a1e0c' },
      { node: 'soft', distance: 0.3 },
    ] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    dustburst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUSTBODY }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.5 }] },
    dust: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 0.55, scroll: [0.03, 0.08] },
      { node: 'noise', scale: 0.3, scroll: [0.02, 0.04], octaves: 2, seed: 19 },
      { node: 'ramp', input: 'mask', gradient: DUST_RAMP },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#5c4a3a' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Scorch: a dark burn whose rim is eaten by noise into an irregular blot.
    scorch: { nodes: [
      { node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0, 0] },
      { node: 'noise', scale: 0.5, scroll: [0, 0], octaves: 3, seed: 23 },
      { node: 'dissolve', from: 0.12, to: 0.3, edge: 0.2, edgeColor: '#2a1a12' },
      { node: 'soft', distance: 0.2 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.006, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: ALL.map((e) => ({ ...e, colorOverLifetime: GRADS.fire![e.id]! })),
  lights: [{ id: 'pops', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 5], [0.3, 4.5], [0.6, 3], [1, 0.3]], range: 6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 22, seconds: 0.6 }] },
});
