// ground_slam/slam, realistic: one heavy downward blow into the ground at the caster. Anticipation: a dark air smear
// drops straight down onto the strike point. Impact: a white-hot flash pressed flat along the ground for two frames,
// the ground lit under it, a crater and a radiating crack mark that stay, and a hot crack glow that cools and erodes.
// The silhouette is a dust burst: a low lumpy dome of lit dust thrown up and out, a dust skirt rolling out along the
// ground (no ring), and a dust smoke column that climbs and outlives everything. Angular rock chunks and grit are
// thrown up at about 45 degrees, fall, bounce once and settle. Elements add their own layer: fire a blackbody burst,
// flame licks out of the crack and embers; lightning arcs crawling out along the cracks and crackle sparks; ice shards
// bursting up and a low frost mist; earth extra pale gravel and a sand fall. A layer of another element is fully
// transparent. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'earth' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['earth', 'fire', 'lightning', 'ice'];
type V3 = [number, number, number];

/** Per element (taxonomy/element.yaml ramps): hot..low glow, crack glow, dust (light, dark), mark, rock (hot, cold). */
interface Pal { hot: string; light: string; mid: string; low: string; crack: [string, string, string]; dust: [string, string]; smoke: [string, string]; mark: string; ground: string; rock: [string, string] }
const PAL: Record<El, Pal> = {
  earth: { hot: '#f7ecc8', light: '#dcc07a', mid: '#b0803c', low: '#6b4a26', crack: ['#c89a58', '#8a6236', '#4e3620'], dust: ['#8e7a60', '#6a5846'], smoke: ['#857462', '#5e5246'], mark: '#24180e', ground: '#a8927a', rock: ['#8a7058', '#4e3e2e'] },
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', crack: ['#ffb23a', '#ee5a14', '#a3200c'], dust: ['#7a6a5e', '#5a4c44'], smoke: ['#62564e', '#433a34'], mark: '#1e0e0a', ground: '#8e7c70', rock: ['#ee5a14', '#3e302a'] },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', crack: ['#cfe0ff', '#8fa8ff', '#5148c8'], dust: ['#5e606c', '#45474f'], smoke: ['#55575f', '#3c3e46'], mark: '#16142a', ground: '#8e90a0', rock: ['#5a5c6a', '#33343e'] },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', low: '#2a6f9c', crack: ['#f2fcff', '#b5ebf7', '#5ec4e6'], dust: ['#5c6a74', '#45525c'], smoke: ['#56626c', '#3e4a54'], mark: '#0e2232', ground: '#90a8b6', rock: ['#4e5e6a', '#2e3a44'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  smear: (p) => g([0, p.dust[1], 0], [0.15, p.dust[1], 0.6], [0.6, p.dust[1], 0.4], [1, p.dust[1], 0]),
  fall: (p) => g([0, p.light, 0.2], [0.5, p.hot, 0.85], [1, p.hot, 1]),
  // near-white contact peak, cooling into the element's light
  core: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.9], [0.65, p.light, 0.45], [1, p.mid, 0]),
  flash: (p) => g([0, p.hot, 0.95], [0.35, p.hot, 0.7], [0.7, p.light, 0.3], [1, p.mid, 0]),
  glow: (p) => g([0, p.hot, 0.9], [0.2, p.light, 0.6], [0.55, p.mid, 0.25], [1, p.low, 0]),
  // the crack decal carries its own value (black depth, light broken lip): tint it with the ground colour
  mark: (p) => g([0, p.ground, 0], [0.02, p.ground, 1], [0.8, p.ground, 0.92], [1, p.ground, 0]),
  crater: (p) => g([0, p.mark, 0], [0.02, p.mark, 0.5], [0.75, p.mark, 0.4], [1, p.mark, 0]),
  crack: (p) => g([0, p.crack[0], 0], [0.03, p.crack[0], 0.85], [0.25, p.crack[1], 0.6], [0.6, p.crack[2], 0.25], [1, p.crack[2], 0]),
  // Dust burst: lit pale top, settling darker; well under the flash in value and saturation.
  burst: (p) => g([0, p.dust[0], 0], [0.05, p.dust[0], 0.8], [0.4, p.dust[1], 0.6], [0.75, p.dust[1], 0.3], [1, p.dust[1], 0]),
  skirt: (p) => g([0, p.dust[0], 0], [0.08, p.dust[0], 0.75], [0.5, p.dust[1], 0.45], [1, p.dust[1], 0]),
  smoke: (p) => g([0, p.smoke[0], 0], [0.1, p.smoke[0], 0.7], [0.5, p.smoke[0], 0.5], [0.8, p.smoke[1], 0.2], [1, p.smoke[1], 0]),
  soot: (p) => g([0, p.smoke[1], 0], [0.1, p.smoke[1], 0.85], [0.55, p.smoke[1], 0.55], [1, p.smoke[1], 0]),
  rocks: (p) => g([0, p.rock[0], 1], [0.15, p.rock[1], 1], [0.85, p.rock[1], 1], [1, p.rock[1], 0]),
  grit: (p) => g([0, p.rock[1], 1], [0.8, p.rock[1], 0.95], [1, p.rock[1], 0]),
  haze: () => white([0, 0], [0.15, 0.8], [0.6, 0.4], [1, 0]),
  // element layers
  blackbody: () => g([0, '#fff6e0', 1], [0.2, '#ffd27a', 0.9], [0.5, '#e8742a', 0.55], [0.8, '#7a2a14', 0.25], [1, '#3a2a24', 0]),
  lick: () => g([0, '#ffd27a', 0.95], [0.35, '#e8742a', 0.75], [0.75, '#8a2c12', 0.3], [1, '#3a2a24', 0]),
  embers: () => g([0, '#fff2c8', 0], [0.08, '#ffb23a', 1], [0.6, '#ee5a14', 0.9], [1, '#a3200c', 0]),
  arcs: () => g([0, '#fbfcff', 1], [0.4, '#cfe0ff', 1], [0.8, '#8fa8ff', 0.7], [1, '#5148c8', 0]),
  crackle: () => g([0, '#fbfcff', 1], [0.3, '#cfe0ff', 1], [1, '#5148c8', 0]),
  shards: () => g([0, '#c8eef8', 1], [0.3, '#7cc4e0', 1], [0.85, '#3a86b0', 1], [1, '#2a6f9c', 0]),
  glint: () => g([0, '#f2fcff', 1], [0.4, '#b5ebf7', 0.9], [1, '#5ec4e6', 0]),
  mist: () => g([0, '#b8d8e6', 0], [0.15, '#a8c8d6', 0.25], [0.6, '#94b8c8', 0.14], [1, '#86aabb', 0]),
  gravel: () => g([0, '#b89a6a', 1], [0.2, '#94784e', 1], [0.85, '#7a6244', 1], [1, '#7a6244', 0]),
  sand: () => g([0, '#c8a878', 0], [0.1, '#b89868', 0.6], [0.6, '#a08460', 0.35], [1, '#a08460', 0]),
};

type Layer = Emitter & { look: string; only?: El; not?: El };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const DEG = 180 / Math.PI;
const ground = (deg: number): V3 => [Math.cos(deg / DEG), 0, -Math.sin(deg / DEG)];

/** Held streaks barely drift (units/s) with a long stretch: FXIR length = size + speed x stretch. */
const CREEP = 0.06;
/** A streak lying from the anchor along `away`, its head at the anchor. */
const held = (id: string, look: string, away: V3, len: number, size: number, life: number, t: number, tex: 'spark' | 'soft_circle', blend: 'additive' | 'alpha', intensity: number, extra: Partial<Emitter['render']> = {}): Layer => ({
  id, look, phase: 'impact', anchor: 'target', ...once(t), lifetime: life, size, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  velocity: [-away[0] * CREEP, -away[1] * CREEP, -away[2] * CREEP],
  render: { mode: 'stretched', stretch: (len - size) / CREEP, texture: tex, blend, intensity, ...extra },
});

/** The blow falls from this high (m) in FALL_T s after a carrier climbs there in FALL_UP s. */
const FALL_H = 2.6;
const FALL_UP = 0.04;
const FALL_T = 0.08;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Lightning arms: [direction deg] along the main crack runs; uneven, never a symmetric star. */
const ARMS: [number][] = [[8], [74], [141], [206], [262]];
/** Realistic crack decal (tools/textures/procedural/ground_crack.py): crushed crater, 7 jagged fissures with a dark depth
 *  and a light broken lip; the hot glow uses the thin inner seam of the same paths. */
const CRACK = { file: 'textures/procedural/ground_crack_a.png' } as const;
const SEAM = { file: 'textures/procedural/ground_crack_a_seam.png' } as const;
/** Soft ragged ground flashes from the same script: a broad, b long and thin. */
const FLASH_A = { file: 'textures/procedural/ground_flash_a.png' } as const;
const FLASH_B = { file: 'textures/procedural/ground_flash_b.png' } as const;
const CRACK_ROT = 23;
/** Low-poly rock chunk (an irregular four-sided pyramid), ~0.5 m at size 1. */
const ROCK = { procedural: 'cone' as const, radiusBottom: 0.42, radiusTop: 0.08, height: 0.5, segments: 4 };
/** An ice crystal shard: a long thin three-sided spike. */
const SHARD = { procedural: 'cone' as const, radiusBottom: 0.22, radiusTop: 0.02, height: 1.0, segments: 3 };
/** A flatter slab chunk. */
const SLAB = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.06, height: 0.24, segments: 5 };

const authored: Layer[] = [
  // ---- ground, under everything (order -1): crater, crack mark, crack glow ----
  {
    id: 'crater', look: 'crater', phase: 'impact', anchor: 'target', ...once(0), lifetime: 2.85, size: 1.5, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.03, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'crack_mark', look: 'mark', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 2.64, size: 3.6, rotation: CRACK_ROT,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.025, 1.04], [0.05, 1], [1, 1]],
    render: { mode: 'horizontal', texture: CRACK, blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // the ground lit around the strike: a wide, torn, lopsided spill (never a soft disc) that cools
    id: 'ground_glow', look: 'glow', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.45, size: 3.4, rotation: 197,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.15, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: FLASH_A, blend: 'additive', intensity: 0.9, order: -1 },
  },
  {
    // the fissure glows hot as it rips open, then cools and erodes into a broken line (earth: no glow)
    id: 'crack_glow', look: 'crack', not: 'earth', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 0.95, size: 3.6, rotation: CRACK_ROT,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.02, 1.04], [0.05, 1], [1, 1]],
    render: { mode: 'horizontal', texture: SEAM, blend: 'additive', intensity: 1.3, order: -1 },
  },
  // ---- anticipation: the ground trembles (grit hops, dust stirs), then the blow drops straight down onto it ----
  {
    id: 'tremble', look: 'grit', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0, count: 7 }, { time: 0.08, count: 7 }, { time: 0.16, count: 7 }], lifetime: [0.12, 0.18], speed: [0.1, 0.3], size: [0.04, 0.07], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.0, 0], gravity: 14,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'stretched', stretch: 0.02, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'stir', look: 'skirt', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], lifetime: [0.34, 0.4], speed: [0.05, 0.15], size: [0.3, 0.45], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.15, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.5], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    id: 'carrier', look: 'fall', phase: 'anticipation', anchor: 'target', ...once(0.22), lifetime: FALL_UP, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, r3(FALL_H / FALL_UP), 0],
    subEmitters: [{ trigger: 'death', emitter: 'fall_smear' }, { trigger: 'death', emitter: 'fall' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  {
    sub: true, id: 'fall_smear', look: 'smear', anchor: 'target', loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: FALL_T, speed: 0, size: 0.55, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [0, r3(-FALL_H / FALL_T), 0],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    sub: true, id: 'fall', look: 'fall', anchor: 'target', loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: FALL_T, speed: 0, size: 0.12, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [0, r3(-FALL_H / FALL_T), 0],
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 1.6 },
  },
  // ---- dust: skirt and smoke first (back), then the burst dome ----
  {
    // the dust smoke column: climbs slowly out of the burst and outlives everything
    id: 'smoke', look: 'smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0.08, count: 4 }, { time: 0.2, count: 3 }], lifetime: [2.3, 2.7], speed: [0.15, 0.4], size: [1.0, 1.3], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', colorOverLifetime: [], velocity: [0.08, 0.5, 0], gravity: 0.04,
    sizeOverLifetime: [[0, 0.5], [0.35, 1], [1, 1.45]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // darker heart in the column
    id: 'soot', look: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    bursts: [{ time: 0.1, count: 3 }], lifetime: [1.8, 2.2], speed: [0.1, 0.25], size: [0.8, 1.0], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0.05, 0.45, 0],
    sizeOverLifetime: [[0, 0.45], [0.4, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // the skirt: low puffs shoved out along the ground at uneven speeds, slowing (no visible ring)
    id: 'skirt', look: 'skirt', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0.01, count: 10 }, { time: 0.05, count: 6 }], lifetime: [1.3, 2.0], speed: [1.2, 2.2], size: [0.45, 0.75], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.15, 0], gravity: 4,
    collision: { plane: 'ground', bounce: 0, dampen: 0.55, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.35], [0.25, 1], [1, 1.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // the dust burst: a low lumpy dome thrown up and out off the strike, the main silhouette
    id: 'burst', look: 'burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0, count: 9 }, { time: 0.03, count: 5 }], lifetime: [1.0, 1.5], speed: [0.5, 1.0], size: [0.55, 0.85], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.8, 0], gravity: 1.0,
    collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.35], [0.2, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  // ---- debris: angular chunks and grit, up at about 45 degrees, falling, bouncing once, settling ----
  {
    id: 'rocks', look: 'rocks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: 0, count: 8 }, { time: 0.04, count: 4 }], lifetime: [0.85, 1.15], speed: [1.4, 2.6], size: [0.18, 0.34],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0, 3.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.65, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0]],
    render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    id: 'slabs', look: 'rocks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0.02, count: 6 }], lifetime: [0.8, 1.05], speed: [1.2, 2.0], size: [0.2, 0.32],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.7, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0]],
    render: { mode: 'mesh', mesh: SLAB, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    id: 'grit', look: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 36,
    bursts: [{ time: 0, count: 22 }, { time: 0.05, count: 10 }], lifetime: [0.6, 0.95], speed: [1.6, 3.2], size: [0.035, 0.06], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [], velocity: [0, 3.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(0.14), lifetime: 0.7, size: 2.0,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [1, 1.2]], velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // ---- element layers ----
  {
    id: 'fire_burst', look: 'blackbody', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], lifetime: [0.35, 0.6], speed: [0.8, 1.6], size: [0.45, 0.7], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.9, 0], gravity: -0.5,
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'burst_breakup' },
  },
  {
    id: 'licks', look: 'lick', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0.04, count: 10 }, { time: 0.12, count: 8 }], lifetime: [0.25, 0.45], speed: [0.2, 0.5], size: [0.06, 0.11],
    shape: { type: 'sphere', radius: 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.4, 0],
    noise: { strength: 0.5, frequency: 3, scrollSpeed: 2, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  {
    id: 'embers', look: 'embers', only: 'fire', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22,
    bursts: [{ time: 0.06, count: 20 }], lifetime: [0.8, 1.25], speed: [0.5, 1.2], size: [0.02, 0.035],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', colorOverLifetime: [], velocity: [0.1, 1.1, 0], gravity: -0.3,
    noise: { strength: 0.7, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  ...ARMS.map(([deg], i): Layer => ({
    // lightning: arcs crawling out along the crack arms, flickering in short bursts
    id: `arc_${i}`, look: 'arcs', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [0.01, 0.1, 0.2, 0.27, 0.4, 0.52, 0.66, 0.78].map((t, k) => ({ time: r3(t + i * 0.012), count: Math.max(1, 4 - (k >> 1)) })),
    lifetime: [0.05, 0.1], speed: [0.2, 0.6], size: [0.03, 0.05],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [],
    velocity: ground(deg + (i % 2 ? 9 : -7)).map((v) => r3(v * 7)) as V3,
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.4 },
  })),
  {
    id: 'crackle', look: 'crackle', only: 'lightning', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 34,
    bursts: [{ time: 0, count: 26 }, { time: 0.1, count: 6 }], lifetime: [0.25, 0.55], speed: [2, 3.6], size: [0.02, 0.035],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
  {
    id: 'mist', look: 'mist', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.05, count: 8 }], lifetime: [1.6, 2.2], speed: [0.45, 0.95], size: [0.6, 0.85], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.1, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.5], [1, 1.7]], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // ice: faceted crystal shards burst up out of the crack, tumble, fall, bounce once and settle; pale cyan body with a
    // deep blue end so they hold on both backgrounds
    id: 'shards', look: 'shards', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0.01, count: 14 }], lifetime: [0.85, 1.15], speed: [1.0, 1.8], size: [0.16, 0.28],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [], velocity: [0, 3.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]],
    render: { mode: 'mesh', mesh: SHARD, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // a few cold glints off the shards
    id: 'glints', look: 'glint', only: 'ice', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.01, count: 16 }], lifetime: [0.3, 0.55], speed: [1.8, 3.2], size: [0.02, 0.035],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.6, 0], gravity: 9.8,
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  {
    id: 'gravel', look: 'gravel', only: 'earth', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: 0.01, count: 10 }], lifetime: [0.85, 1.1], speed: [1.2, 2.2], size: [0.1, 0.18],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [], velocity: [0, 4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.65, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0]],
    render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // earth: sand pouring back down out of the dome
    id: 'sand', look: 'sand', only: 'earth', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.03, count: 16 }], lifetime: [0.8, 1.2], speed: [1, 2], size: [0.06, 0.1],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.6, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0, dampen: 0.8, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_soft' },
  },
  // ---- the flash on top: the blow's light spilled flat along the ground, 1-2 frames ----
  // several ragged smears (tools/textures/procedural/ground_crack.py: a hot contact spot, a lopsided torn spill and thin
  // raking fingers), each a different size and angle, the smaller ones sliding out from the contact along the ground, so
  // no single symmetric shape forms; held below white (hot-tinted, low intensity) so the stack never clips
  ...([
    // [texture, size, rotation deg, slide direction deg, slide speed m/s, life s, intensity]
    [FLASH_A, 3.0, 6, 0, 0, 0.14, 1.15],
    [FLASH_B, 1.9, 147, 147, 1.6, 0.11, 0.75],
    [FLASH_B, 1.25, 331, 331, 2.2, 0.1, 0.5],
    [FLASH_A, 1.0, 228, 228, 1.2, 0.09, 0.45],
    [FLASH_B, 0.8, 78, 78, 1.8, 0.08, 0.4],
  ] as const).map(([tex, size, rot, dir, v, life, intensity], i): Layer => ({
    id: i === 0 ? 'flash_ground' : `flash_smear_${i}`, look: 'flash', phase: 'impact', anchor: 'target', ...once(0), lifetime: life, size, rotation: rot,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: ground(dir).map((x) => r3(x * v)) as V3,
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    render: { mode: 'horizontal', texture: tex, blend: 'additive', intensity, order: 1 },
  })),
  {
    // the near-white contact peak: a small, dense ragged smear right on the strike point (never an upright blob)
    id: 'flash_core', look: 'core', phase: 'impact', anchor: 'target', ...once(0), lifetime: 0.12, size: 1.1, rotation: 214,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: FLASH_A, blend: 'additive', intensity: 1.4, order: 1 },
  },
];

// Burst times are phase-relative. Keep the fading half of each arc alive during hold.
const layers = authored.flatMap((layer): Layer[] => {
  if (layer.look !== 'arcs') return [layer];
  const bursts = layer.bursts!;
  const span = 0.36;
  return [
    { ...layer, bursts: bursts.filter(b => b.time < span) },
    { ...layer, id: layer.id + '_late', phase: 'hold',
      bursts: bursts.filter(b => b.time >= span).map(b => ({ ...b, time: r3(b.time - span) })) },
  ];
});

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, (l.only && l.only !== el) || l.not === el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, not: _not, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('earth')[e.id]! }));

export default defineEffect({
  id: 'ground_slam/slam',
  style: 'realistic',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 3.0,
  seed: 4,
  phases: [
    { name: 'anticipation', start: 0, end: 0.34 },
    { name: 'impact', start: 0.34, end: 0.7 },
    { name: 'hold', start: 0.7, end: 1.4 },
    { name: 'linger', start: 1.4, end: 2.3 },
    { name: 'dissipation', start: 2.3, end: 3.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 7 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.3, edgeColor: '#2a2220' },
      { node: 'soft', distance: 0.5 },
    ] },
    burst_breakup: { nodes: [
      { node: 'distortion', strength: 0.3, scale: 2, scroll: [0, 0.3] },
      { node: 'noise', scale: 2.5, scroll: [0, 0.2], octaves: 3, seed: 8 },
      { node: 'dissolve', from: 0, to: 0.7, edge: 0.08, edgeColor: '#ffb060' },
    ] },
    // the flash: a soft glow with a warped, uneven edge (no dissolve, so no blocky holes)
    dust_soft: { nodes: [{ node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] }, { node: 'soft', distance: 0.5 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'slam', anchor: 'target', phase: 'impact', color: 'element', range: 4, intensity: [[0, 2.4], [0.15, 1.4], [0.5, 0.5], [1, 0]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.09, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.08 } },
});
