// projectile/grenade, realistic (damage; physical): a frag grenade lobbed from `from` on a high arc that lands at `to`,
// fizzes for a beat and blows. Anticipation: the fuse is struck at the hand: a spit of sparks and a wisp of grey fuse
// smoke. Travel: a dark olive-drab round frag body (a cooler sheen on its upper front, a dark steel fuse cap standing off its top), with the fuse spitting a
// dense directional fountain of sparks off its top and back (white-hot at birth, cooling to orange and dull red, varied
// lengths, falling away under gravity: they come out from behind the body's edge, so they read as coming from the
// fuse), and a thin grey smoke trail drawn on the arc. FXIR has no tumble, so the body does not spin; the spark fountain
// streaming back and the curving trail carry the motion. Hold (the beat before the bang): it sits at the target, the fuse
// spitting harder, smoke curling up off it. Impact (a sharp frag blast): a burst of uneven white-hot shards around a
// small core inside an irregular soft burst, a fire core of several young fireball sheets on a hot ramp (procedural
// textures/procedural/fireball_burst.png) that is the brightest value for its first frames, a sooty fireball behind it
// (same atlas, luma to blackbody, gone in under a second) inside ragged tongues of flame punched out in every direction (authored, noise-eroded), a wide low
// soot plume (textures/procedural/smoke_plume.png, luma to soot), a column of dirt thrown straight up that sags back, fast shrapnel streaks flung out in
// uneven jets, angular rock chips
// (textures/procedural/rock_chips.png) that arc down and bounce once, and a dun dust and smoke cloud that rolls up and
// hangs for more than a second. No rings, no discs as flashes. Numbers are art, tuned by eye on the renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'physical', Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Procedural volumetric 8x8 atlases (white, padded cells, one-shot). */
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Burst brightness -> a desaturated blackbody: soot, red-brown, dull orange, pale yellow, white. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#2a2622', a: 1 },
  { t: 0.2, color: '#3e342e', a: 1 },
  { t: 0.35, color: '#6a3e26', a: 1 },
  { t: 0.5, color: '#b8682e', a: 1 },
  { t: 0.65, color: '#f0b064', a: 1 },
  { t: 0.8, color: '#ffe6b0', a: 1 },
  { t: 0.92, color: '#fff8ec', a: 1 },
];
/** Core brightness -> a hot blackbody: even mid values burn yellow-orange, so the young fireball has a white-yellow
 * heart and orange edges, cooling to red-brown as the clip darkens. */
const HOT: Gradient = [
  { t: 0, color: '#3a2418', a: 1 },
  { t: 0.03, color: '#8a3a16', a: 1 },
  { t: 0.06, color: '#e07428', a: 1 },
  { t: 0.1, color: '#ffb050', a: 1 },
  { t: 0.16, color: '#ffe0a0', a: 1 },
  { t: 0.24, color: '#fff6e0', a: 1 },
  { t: 0.34, color: '#ffffff', a: 1 },
];
/** Plume brightness -> warm soot and dust greys. */
const SOOT: Gradient = [
  { t: 0, color: '#2a2622', a: 1 },
  { t: 0.45, color: '#4a423a', a: 1 },
  { t: 1, color: '#6e655c', a: 1 },
];

const THROW = 0.14;
const LAND = 0.8;
const BANG = 1.14;
const T_LINGER = 1.4;
const END = 2.6;
const BODY = 0.24;

const look = (p: Palette): Record<string, Gradient> => {
  const smoke = '#5c5852';
  const dust = '#4e463e';
  // Fuse sparks: white-hot at birth, cooling to orange and a dull red that still shows on a light ground.
  const spark = g([[0, '#ffffff', 1], [0.1, '#ffe8b0', 1], [0.3, '#e88a34', 1], [0.7, '#9a4014', 1], [1, '#5a220c', 0]]);
  return {
    strike_smoke: g([[0, '#8a847c', 0], [0.1, '#77726c', 0.6], [0.5, smoke, 0.35], [1, smoke, 0]]),
    trail_smoke: g([[0, '#8a847c', 0], [0.08, '#706a64', 0.32], [0.45, smoke, 0.2], [1, smoke, 0]]),
    hold_smoke: g([[0, '#8a847c', 0], [0.1, '#706a64', 0.55], [0.5, smoke, 0.35], [1, smoke, 0]]),
    blast_smoke: g([[0, dust, 0], [0.06, '#5e544a', 0.85], [0.45, dust, 0.6], [1, '#56504a', 0]]),
    strike: spark,
    fuse: spark,
    hold_fuse: spark,
    body: g([[0, '#33362a', 1], [1, '#33362a', 1]]),
    sheen: g([[0, '#a4a88c', 0.75], [1, '#a4a88c', 0.75]]),
    cap: g([[0, '#2a2826', 1], [1, '#2a2826', 1]]),
    hold_body: g([[0, '#33362a', 1], [0.97, '#33362a', 1], [1, '#33362a', 0]]),
    hold_sheen: g([[0, '#a4a88c', 0.75], [0.97, '#a4a88c', 0.75], [1, '#a4a88c', 0]]),
    fuse_glow: g([[0, p[4], 0.9], [1, p[3], 0.9]]),
    hold_glow: g([[0, p[4], 0.9], [0.5, p[3], 1], [1, p[4], 1]]),
    // Impact.
    // Blast lobes: white-hot, pale yellow, dull orange, then grey-brown soot (a pale, short blackbody).
    lobes: g([[0, '#ffffff', 1], [0.12, '#fff0c8', 1], [0.3, '#f4c070', 0.95], [0.5, '#c8763a', 0.85], [0.75, '#6a5044', 0.6], [1, '#4e4640', 0]]),
    // Dirt thrown up in a column out of the blast.
    geyser: g([[0, '#8a7260', 0], [0.05, '#76624f', 0.9], [0.5, '#5e5044', 0.7], [1, '#56504a', 0]]),
    shrapnel: g([[0, '#ffffff', 1], [0.15, '#ffe2a8', 1], [0.5, '#d88a40', 1], [1, '#7a3a16', 0]]),
    chips: g([[0, '#d8b88a', 1], [0.1, '#6e5e50', 1], [0.85, '#4a4038', 1], [1, '#4a4038', 0]]),
    flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    flash_core: g([[0, '#ffffff', 1], [0.5, p[4], 0.8], [1, p[3], 0]]),
    core: w([[0, 1], [0.45, 1], [0.7, 0.45], [1, 0]]),
    heart: g([[0, '#ffffff', 1], [0.45, '#fff4d0', 1], [0.75, '#ffc060', 0.75], [1, '#d06a20', 0]]),
    // The darker, sooty fireball behind the core: fades before its clip reaches its crisp late cells.
    fireball: w([[0, 0.75], [0.3, 0.6], [0.55, 0.2], [0.75, 0]]),
    plume: w([[0, 0], [0.1, 0.8], [0.6, 0.65], [1, 0]]),
  };
};

const L = look(RAMPS.physical);
const JETS: [string, number, Vec3][] = [
  ['shrapnel', 22, [0.8, 2.4, 0.2]],
  ['shrapnel_b', 16, [-2.2, 1.6, -0.3]],
  ['shrapnel_c', 12, [0.4, -0.8, 1.2]],
  ['shrapnel_d', 10, [1.6, 0.4, -0.6]],
];
for (const [id] of JETS.slice(1)) L[id] = L.shrapnel!;
const ELEMENTS = { physical: L };

/** Re-spawned every step on the projectile, so it rides the flight (aimed: local +X is the flight). */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
/** The grenade sitting at the target through the hold, up to the bang. */
const sit = { phase: 'hold' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: BANG - LAND, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** A fuse spark fountain: dense, thrown up and back off the fuse, varied lengths, falling. */
const fountain = (id: string, phase: 'anticipation' | 'travel' | 'hold', anchor: 'source' | 'projectile' | 'target', rate: number, burst: number): Emitter => ({
  id, phase, anchor, loop: rate > 0, rate, bursts: burst ? [{ time: 0.02, count: burst }] : [], maxParticles: 110,
  lifetime: [0.12, 0.32], speed: [0.5, 2.0], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.02 }, space: 'world',
  velocity: [-0.9, 1.5, 0.1], gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.6]],
  render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
});

const emitters: Emitter[] = [
  // ---- residue first: smoke under everything ----
  {
    id: 'strike_smoke', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0.03, count: 3 }], maxParticles: 4,
    lifetime: [0.8, 1.0], speed: [0.05, 0.15], size: [0.14, 0.2], rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.8]],
    render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // A thin smoke trail drawn on the arc by the fuse, widening and thinning.
    id: 'trail_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 140, bursts: [], maxParticles: 170,
    lifetime: [0.9, 1.2], speed: [0.02, 0.06], size: [0.09, 0.15], shape: { type: 'sphere', radius: 0.02 },
    space: 'world', velocity: [-0.25, 0.12, 0], noise: { strength: 0.05, frequency: 1, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 2.4]],
    render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fuse smoke curling up off the grenade while it sits.
    id: 'hold_smoke', phase: 'hold', anchor: 'target', loop: true, rate: 30, bursts: [], maxParticles: 20,
    lifetime: [0.6, 0.8], speed: [0.05, 0.15], size: [0.1, 0.14], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [-0.1, 0.45, 0], noise: { strength: 0.08, frequency: 1, scrollSpeed: 0.4, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 2.2]],
    render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Dust and smoke rolling up out of the blast, hanging and thinning out last.
    // Many overlapping rising tongues of varied size (stretched by their rise): one ragged column, no single puffs.
    id: 'blast_smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.03, count: 11 }, { time: 0.12, count: 7 }, { time: 0.22, count: 5 }], maxParticles: 24,
    lifetime: [1.1, 1.4], speed: [0.2, 0.6], size: [0.4, 0.85], shape: { type: 'sphere', radius: 0.35 },
    space: 'world', velocity: [-0.05, 0.75, 0], noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // ---- fuse sparks: under the body, so they come out from behind its edge ----
  fountain('strike', 'anticipation', 'source', 0, 16),
  fountain('fuse', 'travel', 'projectile', 230, 0),
  fountain('hold_fuse', 'hold', 'target', 320, 0),
  {
    // The fuse's hot point peeking out over the body's top edge.
    id: 'fuse_glow', ...ride, size: 0.08, velocity: [-2.2, 4.6, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 2 },
  },
  {
    id: 'hold_glow', ...sit, size: 0.09, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
  },
  // ---- the grenade: the fuse cap, an olive-drab round body, a cool sheen up front ----
  // The fuse head: a small dark steel cap standing off the top-back of the body.
  { id: 'cap', ...ride, size: 0.075, velocity: [-2, 3.8, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'body', ...ride, size: BODY, velocity: [0.3, 0, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'sheen', ...ride, size: BODY * 0.5, velocity: [1.4, 1.8, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 2 } },
  { id: 'hold_body', ...sit, size: BODY, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'hold_sheen', ...sit, size: BODY * 0.55, velocity: [0.12, 0.15, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 2 } },
  // ---- impact ----
  {
    // Dirt geyser: earth thrown straight up in a column out of the blast, slowing, then sagging back.
    id: 'geyser', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.06, count: 12 }, { time: 0.1, count: 8 }], maxParticles: 22,
    lifetime: [0.7, 1.0], speed: [0.1, 0.7], size: [0.18, 0.34], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    velocity: [-0.1, 2.8, 0], gravity: 3.2, noise: { strength: 0.1, frequency: 1, scrollSpeed: 0.4, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.22, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // Blast lobes: a high-explosive burst is fast and sharp, not a rolling fireball: ragged tongues of flame punched
    // out in every direction (uneven, stretched by their speed), cooling to soot within a third of a second.
    id: 'lobes', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 9 }, { time: 0.03, count: 5 }], maxParticles: 15,
    lifetime: [0.22, 0.38], speed: [1.6, 3.4], size: [0.28, 0.46], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [0.1, 0.7, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.3]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'soft_circle', blend: 'alpha', intensity: 1.15, material: 'lobe', order: 1 },
  },
  // Shrapnel: fast hot streaks flung out in uneven jets, falling.
  ...JETS.map(([id, count, v]): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 2, bursts: [{ time: 0, count }],
    lifetime: [0.2, 0.38], speed: [1.5, 3.8], size: [0.024, 0.036], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: v, gravity: 9.8, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
  })),
  {
    // Angular chips knocked out (one random chip each), arcing down, bouncing once.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 16 }], maxParticles: 18,
    lifetime: [0.9, 1.2], speed: [0.8, 1.7], size: [0.07, 0.13], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [-0.5, 2.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.5 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.9], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Detonation flash: a few overlapping soft, warped blobs offset around the core (an irregular, soft-edged burst,
    // never a star), gone in a frame or two.
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7, bursts: [{ time: 0, count: 6 }],
    lifetime: [0.06, 0.1], speed: [0.3, 1], size: [0.22, 0.42], rotation: [0, 360], shape: { type: 'sphere', radius: 0.14 }, space: 'world',
    velocity: [0, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'flash', order: 3 },
  },
  {
    id: 'flash_core', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.06, size: 0.2, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'flash', order: 3 },
  },
  {
    // The fire core: several overlapping young fireball sheets on a hot blackbody ramp, the brightest value of the
    // blast for its first frames (white-yellow heart, orange rim), turned and sized unevenly, cooling as they roll up.
    id: 'core', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8, bursts: [{ time: 0, count: 4 }, { time: 0.03, count: 3 }],
    lifetime: [0.45, 0.65], speed: [0.6, 1.3], size: [0.36, 0.7], rotation: [0, 360], shape: { type: 'sphere', radius: 0.14 }, space: 'world',
    velocity: [0, 0.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'stretched', stretch: 0.35, texture: BURST, blend: 'alpha', intensity: 1.15, material: 'core', order: 2 },
  },
  {
    // The white-yellow heart of the core: a few warped hot blobs inside it, cooling to orange as the core rolls up.
    id: 'heart', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.01, count: 3 }],
    lifetime: [0.4, 0.55], speed: [0.1, 0.35], size: [0.28, 0.42], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    velocity: [0, 0.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flash', order: 3 },
  },
  {
    // A sooty fireball rolling up behind the core (an HE blast burns out fast).
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.01, count: 1 }],
    lifetime: 0.8, size: 1.3, rotation: [-15, 15], shape: { type: 'point' }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.15]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1.2, material: 'burst', order: 1 },
  },
  {
    // A wide low soot plume rolling out of the blast and climbing slowly (procedural atlas, every frame once).
    id: 'plume', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.12, count: 1 }],
    lifetime: 1.3, size: 1.7, rotation: [-8, 8], shape: { type: 'point' }, space: 'world', velocity: [-0.05, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 1.15]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -2 },
  },
];

export default defineEffect({
  id: 'projectile/grenade',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: THROW },
    { name: 'travel', start: THROW, end: LAND },
    { name: 'hold', start: LAND, end: BANG },
    { name: 'impact', start: BANG, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'arc', height: 0.9 },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.26, scale: 1.1, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.9, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0.05, to: 0.4, edge: 0.3, edgeColor: '#4a443e' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Blast lobe: strongly warped and noise-eroded with a dark brown burnt edge, so each tongue is ragged.
    lobe: { nodes: [
      { node: 'distortion', strength: 0.3, scale: 1.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.9, scroll: [0, 0.2], octaves: 3, seed: 11 },
      { node: 'dissolve', from: 0.05, to: 0.55, edge: 0.25, edgeColor: '#4a2a18' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Ragged flash: a warped soft sprite, so it is never a clean disc.
    flash: { nodes: [{ node: 'distortion', strength: 0.18, scale: 1.1, scroll: [0, 0] }, { node: 'soft', distance: 0.2 }] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    core: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: HOT }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.physical[e.id]! })),
  lights: [
    { id: 'fuse', anchor: 'projectile', phase: 'travel', color: '#ffc890', intensity: [[0, 0.5], [0.25, 0.35], [0.5, 0.55], [0.75, 0.4], [1, 0.5]], range: 0.6 },
    { id: 'hold', anchor: 'target', phase: 'hold', color: '#ffc890', intensity: [[0, 0.5], [0.3, 0.7], [0.6, 0.5], [1, 0.8]], range: 0.7 },
    { id: 'blast', anchor: 'target', phase: 'impact', color: '#ffd8a0', intensity: [[0, 2.6], [0.3, 1], [1, 0]], range: 1.8 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 24, seconds: 0.2 }] },
});
