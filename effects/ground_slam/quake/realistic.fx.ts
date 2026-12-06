// ground_slam/quake, realistic: the ground shakes for over a second and erupts again and again. Anticipation: a low
// rumble, grit hopping on the spot over a wide patch and dust stirring. Impact: a first, moderate hit at the caster (a
// ragged ground flash, a crater, a low dust pop). Then the quake rolls on: fissures run out from the centre and each
// one ends in an eruption, staggered in time and place (five in about 1.5 s, further out each time): a narrow dust
// geyser shot up and falling back, angular rock chunks and grit popping up, a small hot ground flash, a crater mark that
// stays, and a dust plume that drifts. Between the eruptions grit keeps hopping and low dust keeps crawling over the
// whole area, and a long low shake runs under it all. Elements add their own jet at every eruption: fire flame licks
// and embers, lightning crackling arcs up out of the ground, ice shards spiking up with frost mist, earth a sand fall.
// A layer of another element is fully transparent. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'earth' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['earth', 'fire', 'lightning', 'ice'];
type V3 = [number, number, number];

/** Per element (taxonomy/element.yaml ramps): hot..low glow, dust (light, dark), smoke (light, dark), mark, rock (hot, cold). */
interface Pal { hot: string; light: string; mid: string; low: string; dust: [string, string]; smoke: [string, string]; mark: string; ground: string; rock: [string, string] }
const PAL: Record<El, Pal> = {
  earth: { hot: '#f7ecc8', light: '#dcc07a', mid: '#b0803c', low: '#6b4a26', dust: ['#6c645a', '#4e4842'], smoke: ['#625c56', '#46423e'], mark: '#24180e', ground: '#9a8a78', rock: ['#8a7058', '#4e3e2e'] },
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', dust: ['#625a54', '#46403c'], smoke: ['#56504a', '#3c3633'], mark: '#1e0e0a', ground: '#8a7a70', rock: ['#ee5a14', '#3e302a'] },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dust: ['#62646e', '#484a54'], smoke: ['#5a5c66', '#42444e'], mark: '#16142a', ground: '#8a8c98', rock: ['#8fa8ff', '#3e3e4c'] },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', low: '#2a6f9c', dust: ['#56646e', '#404c56'], smoke: ['#52606a', '#3c4852'], mark: '#0e2232', ground: '#8ca0ac', rock: ['#b5ebf7', '#3e5260'] },
};

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

const LOOKS: Record<string, (p: Pal) => Gradient> = {
  none: () => HIDDEN,
  flash: (p) => g([0, p.hot, 0.95], [0.35, p.hot, 0.7], [0.7, p.light, 0.3], [1, p.mid, 0]),
  pop: (p) => g([0, p.light, 0.8], [0.4, p.mid, 0.45], [1, p.low, 0]),
  chips: (p) => g([0, p.rock[1], 1], [0.85, p.rock[1], 1], [1, p.rock[1], 0]),
  glow: (p) => g([0, p.light, 0.7], [0.3, p.mid, 0.35], [1, p.low, 0]),
  // the crack decals carry their own value (black depth, light broken lip): tinted with the ground colour
  mark: (p) => g([0, p.ground, 0], [0.04, p.ground, 1], [0.8, p.ground, 0.9], [1, p.ground, 0]),
  fissure: (p) => g([0, p.light, 0], [0.05, p.light, 0.8], [0.35, p.mid, 0.45], [1, p.low, 0]),
  geyser: (p) => g([0, p.dust[0], 0], [0.06, p.dust[0], 0.78], [0.45, p.dust[1], 0.55], [0.8, p.dust[1], 0.25], [1, p.dust[1], 0]),
  crawl: (p) => g([0, p.dust[1], 0], [0.15, p.dust[1], 0.26], [0.6, p.dust[1], 0.16], [1, p.dust[1], 0]),
  plume: (p) => g([0, p.smoke[0], 0], [0.12, p.smoke[0], 0.62], [0.55, p.smoke[1], 0.42], [0.85, p.smoke[1], 0.14], [1, p.smoke[1], 0]),
  rocks: (p) => g([0, p.rock[0], 1], [0.15, p.rock[1], 1], [0.9, p.rock[1], 1], [1, p.rock[1], 0]),
  grit: (p) => g([0, p.rock[1], 1], [0.8, p.rock[1], 0.95], [1, p.rock[1], 0]),
  haze: () => white([0, 0], [0.2, 0.7], [0.7, 0.4], [1, 0]),
  // element jets
  lick: () => g([0, '#fff2c8', 0.95], [0.25, '#ffb23a', 0.85], [0.6, '#c8461a', 0.45], [1, '#3a2a24', 0]),
  embers: () => g([0, '#fff2c8', 0], [0.08, '#ffb23a', 1], [0.6, '#ee5a14', 0.9], [1, '#a3200c', 0]),
  arcs: () => g([0, '#fbfcff', 1], [0.4, '#cfe0ff', 1], [0.8, '#8fa8ff', 0.7], [1, '#5148c8', 0]),
  shards: () => g([0, '#f2fcff', 1], [0.5, '#b5ebf7', 0.95], [0.85, '#5ec4e6', 0.9], [1, '#2a6f9c', 0]),
  shard_edge: () => g([0, '#2a6f9c', 0.9], [0.85, '#1c4c6c', 0.85], [1, '#0c2438', 0]),
  mist: () => g([0, '#8aa8b8', 0], [0.15, '#84a2b2', 0.28], [0.6, '#7896a8', 0.16], [1, '#6e8ca0', 0]),
  sand: () => g([0, '#847662', 0], [0.1, '#786a58', 0.6], [0.6, '#6a5e50', 0.35], [1, '#6a5e50', 0]),
};

type Layer = Emitter & { look: string; only?: El; not?: El };
const once = (time: number) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Held streaks barely drift (units/s) with a long stretch: FXIR length = size + speed x stretch. */
const CREEP = 0.06;
/** A streak lying from the anchor along `away`, its head at the anchor. */
const held = (id: string, look: string, away: V3, len: number, size: number, life: number, t: number, blend: 'additive' | 'alpha', intensity: number, extra: Partial<Emitter['render']> = {}): Layer => ({
  id, look, phase: 'impact', anchor: 'target', ...once(t), lifetime: life, size, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  velocity: [-away[0] * CREEP, -away[1] * CREEP, -away[2] * CREEP],
  render: { mode: 'stretched', stretch: (len - size) / CREEP, texture: 'soft_circle', blend, intensity, ...extra },
});

/** The rolling eruptions: ground position [x, z] (m) and time (s after the first hit). Uneven spacing, further out over time. */
const ERUPT: [x: number, z: number, t: number][] = [[1.0, -0.35, 0.27], [-0.95, 0.45, 0.55], [0.35, 1.05, 0.84], [-0.55, -1.15, 1.13], [1.3, 0.6, 1.43]];
const N = ERUPT.length;
/** Low-poly rock chunk (an irregular four-sided pyramid), ~0.5 m at size 1. */
/** Realistic crack decals (tools/textures/procedural/ground_crack.py): a lopsided crushed crater with five jagged
 *  fissures (dark depth, light broken lip) under the first hit and each eruption; the fissures running out to the
 *  eruptions use the strip of the same kind, the hot ones its thin seam. */
const CRACK = { file: 'textures/procedural/ground_crack_b.png' } as const;
const FISSURE = { file: 'textures/procedural/ground_fissure.png' } as const;
const FISSURE_SEAM = { file: 'textures/procedural/ground_fissure_seam.png' } as const;
/** Soft ragged ground flashes from the same script: b long and thin, a broad. */
const FLASH_B = { file: 'textures/procedural/ground_flash_b.png' } as const;
const FLASH_A = { file: 'textures/procedural/ground_flash_a.png' } as const;
const ROCK = { procedural: 'cone' as const, radiusBottom: 0.42, radiusTop: 0.08, height: 0.5, segments: 4 };
/** A flat angular chip (a low five-sided pyramid, closed from above). */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.05, height: 0.28, segments: 5 };

/** What every eruption spawns where its carrier dies (sub emitters, shared by all eruptions). */
const SUBS = ['er_mark', 'er_plume', 'er_kick', 'er_geyser', 'er_rocks', 'er_chips', 'er_grit', 'er_flash', 'er_licks', 'er_embers', 'er_arcs', 'er_shards_edge', 'er_shards', 'er_mist', 'er_sand'];
const sub = (o: Omit<Layer, 'anchor' | 'loop' | 'rate' | 'space' | 'colorOverLifetime' | 'sub'>): Layer =>
  ({ sub: true, anchor: 'target', loop: false, rate: 0, space: 'world', colorOverLifetime: [], ...o });

const layers: Layer[] = [
  // ---- ground under everything (order -1): the first crater and the fissures running out to each eruption ----
  {
    id: 'crater', look: 'mark', phase: 'impact', anchor: 'target', ...once(0), lifetime: 3.1, size: 1.8, rotation: 64,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.02, 1.04], [0.04, 1], [1, 1]],
    render: { mode: 'horizontal', texture: CRACK, blend: 'alpha', intensity: 1, order: -1 },
  },
  ...ERUPT.map(([x, z, t], i): Layer => {
    const d = Math.hypot(x, z);
    return held(`fissure_${i}`, 'mark', [x / d, 0, z / d], d * 1.04, 0.26, 3.05 - t, Math.max(0, t - 0.12), 'alpha', 1, { order: -1, texture: FISSURE });
  }),
  ...ERUPT.map(([x, z, t], i): Layer => {
    const d = Math.hypot(x, z);
    return { ...held(`fissure_glow_${i}`, 'fissure', [x / d, 0, z / d], d * 1.04, 0.26, 0.7, Math.max(0, t - 0.1), 'additive', 1.6, { order: -1, texture: FISSURE_SEAM }), not: 'earth' };
  }),
  // ---- anticipation: the rumble builds (grit hops on the spot over a wide patch, dust stirs) ----
  {
    id: 'rumble_pre', look: 'grit', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    bursts: [0, 0.07, 0.14, 0.21, 0.28, 0.34].map((time, k) => ({ time, count: 4 + k })), lifetime: [0.12, 0.2], speed: [0.05, 0.2], size: [0.035, 0.06], rotation: [0, 360],
    shape: { type: 'sphere', radius: 1.6 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.1, 0], gravity: 14,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'stretched', stretch: 0.02, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'stir', look: 'crawl', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    bursts: [{ time: 0, count: 5 }, { time: 0.15, count: 5 }], lifetime: [0.5, 0.7], speed: [0.1, 0.3], size: [0.7, 1.0], rotation: [0, 360],
    shape: { type: 'sphere', radius: 1.0 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.1, 0], gravity: 2,
    collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 0.5], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  // ---- the rumble keeps going under the eruptions: low dust crawling and grit hopping over the whole area ----
  {
    id: 'crawl', look: 'crawl', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    bursts: [0.05, 0.3, 0.55, 0.8, 1.05, 1.3, 1.55].map((time) => ({ time, count: 4 })), lifetime: [1.1, 1.4], speed: [0.2, 0.5], size: [0.75, 1.05], rotation: [0, 360],
    shape: { type: 'sphere', radius: 1.4 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.08, 0], gravity: 2,
    collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    id: 'rumble', look: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 60,
    bursts: Array.from({ length: 16 }, (_, k) => ({ time: r3(0.1 * k + 0.02), count: k < 12 ? 6 : 3 })), lifetime: [0.14, 0.22], speed: [0.05, 0.2], size: [0.035, 0.06], rotation: [0, 360],
    shape: { type: 'sphere', radius: 2.0 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.3, 0], gravity: 14,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'stretched', stretch: 0.02, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // ---- the first hit at the caster: a low dust pop, rocks, a ragged ground flash ----
  {
    id: 'pop_dust', look: 'geyser', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], lifetime: [1.0, 1.4], speed: [0.6, 1.1], size: [0.45, 0.7], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.5, 0], gravity: 1.2,
    collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    id: 'pop_rocks', look: 'rocks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0, count: 7 }], lifetime: [0.75, 1.0], speed: [1.0, 2.0], size: [0.15, 0.26], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.8, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.65, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0]],
    render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    id: 'haze', look: 'haze', phase: 'impact', anchor: 'target', ...once(0.05), lifetime: 1.6, size: 2.6,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [1, 1.2]], velocity: [0, 0.2, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // the first hit's light spilled flat on the ground for 1-2 frames: several ragged smears (a hot contact spot, a
  // lopsided torn spill, thin raking fingers), each a different size and angle, the small ones sliding out along the
  // ground; hot-tinted and low intensity so the stack never clips into one white shape
  ...([
    // [texture, size, rotation deg, slide direction deg, slide speed m/s, life s, intensity]
    [FLASH_A, 2.3, 346, 0, 0, 0.13, 0.9],
    [FLASH_B, 1.7, 158, 158, 1.4, 0.11, 0.6],
    [FLASH_B, 1.1, 58, 58, 2.0, 0.1, 0.45],
    [FLASH_A, 0.85, 241, 241, 1.6, 0.09, 0.4],
  ] as const).map(([tex, size, rot, dir, v, life, intensity], i): Layer => ({
    id: i === 0 ? 'flash' : `flash_smear_${i}`, look: 'flash', phase: 'impact', anchor: 'target', ...once(0), lifetime: life, size, rotation: rot,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [r3(Math.cos(dir / 57.2958) * v), 0, r3(-Math.sin(dir / 57.2958) * v)],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    render: { mode: 'horizontal', texture: tex, blend: 'additive', intensity, order: 1 },
  })),
  // ---- the eruptions: an invisible carrier slides out along the ground to each spot and dies there ----
  ...ERUPT.map(([x, z, t], i): Layer => ({
    id: `quake_${i}`, look: 'none', phase: 'impact', anchor: 'target', ...once(0), lifetime: t, size: 0.01,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [r3(x / t), 0, r3(z / t)],
    subEmitters: SUBS.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  })),
  sub({
    id: 'er_mark', look: 'mark', maxParticles: N, bursts: [{ time: 0, count: 1 }], lifetime: 1.6, speed: 0, size: [1.0, 1.3], rotation: [0, 360],
    shape: { type: 'point' }, sizeOverLifetime: [[0, 0.3], [0.04, 1.04], [0.08, 1], [1, 1]],
    render: { mode: 'horizontal', texture: CRACK, blend: 'alpha', intensity: 1, order: -1 },
  }),
  sub({
    // a dust plume drifting up and off each eruption, outliving it
    id: 'er_plume', look: 'plume', maxParticles: 5 * N, bursts: [{ time: 0, count: 3 }, { time: 0.12, count: 2 }], lifetime: [1.4, 1.7], speed: [0.1, 0.3], size: [0.62, 0.85], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.28 }, velocity: [-0.04, 0.6, 0], sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  }),
  sub({
    // the geyser: a narrow column of dust shot straight up, falling back and spreading
    id: 'er_geyser', look: 'geyser', maxParticles: 7 * N, bursts: [{ time: 0, count: 7 }], lifetime: [0.8, 1.15], speed: [0.1, 0.35], size: [0.3, 0.48], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 2.6, 0], gravity: 3.2,
    collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  }),
  sub({
    id: 'er_rocks', look: 'rocks', maxParticles: 5 * N, bursts: [{ time: 0, count: 5 }], lifetime: [0.65, 0.85], speed: [0.5, 1.1], size: [0.11, 0.2],
    rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 3.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.65, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 1], [0.65, 1], [1, 0]],
    render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }),
  sub({
    id: 'er_grit', look: 'grit', maxParticles: 10 * N, bursts: [{ time: 0, count: 10 }], lifetime: [0.5, 0.8], speed: [0.8, 1.8], size: [0.03, 0.05], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 3.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  sub({
    // the ground lit faintly under each eruption: a wide torn spill, dim and warm, never a bright shape of its own
    id: 'er_flash', look: 'pop', maxParticles: N, bursts: [{ time: 0, count: 1 }], lifetime: 0.12, speed: 0, size: 1.5, rotation: [0, 360],
    shape: { type: 'point' }, sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: FLASH_A, blend: 'additive', intensity: 0.45, order: -1 },
  }),
  sub({
    // angular chips torn out at each eruption, up at about 45-70 degrees, falling, bouncing once, settling
    id: 'er_chips', look: 'chips', maxParticles: 9 * N, bursts: [{ time: 0, count: 9 }], lifetime: [0.6, 0.8], speed: [0.8, 1.45], size: [0.06, 0.11],
    rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 2.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.65, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }),
  sub({
    // a low dust kick rolling out sideways at the foot of each geyser, one mass with it
    id: 'er_kick', look: 'geyser', maxParticles: 5 * N, bursts: [{ time: 0, count: 5 }], lifetime: [1.0, 1.3], speed: [0.6, 1.1], size: [0.4, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.3, 0], gravity: 1.5,
    collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  }),
  sub({
    id: 'er_licks', look: 'lick', only: 'fire', maxParticles: 8 * N, bursts: [{ time: 0, count: 8 }], lifetime: [0.25, 0.45], speed: [0.2, 0.6], size: [0.06, 0.09],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 2.2, 0], noise: { strength: 0.5, frequency: 3, scrollSpeed: 2, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'additive', intensity: 1.6 },
  }),
  sub({
    id: 'er_embers', look: 'embers', only: 'fire', maxParticles: 6 * N, bursts: [{ time: 0.05, count: 6 }], lifetime: [0.7, 1.0], speed: [0.2, 0.5], size: [0.02, 0.035],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 1.1, 0], gravity: -0.2, noise: { strength: 0.35, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  }),
  sub({
    // lightning: jagged arcs leaping up out of the ground and crackling back down
    id: 'er_arcs', look: 'arcs', only: 'lightning', maxParticles: 23 * N,
    bursts: [{ time: 0, count: 9 }, { time: 0.06, count: 6 }, { time: 0.13, count: 5 }, { time: 0.21, count: 3 }], lifetime: [0.08, 0.16], speed: [1.5, 3.5], size: [0.03, 0.05],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3.5, 0], gravity: 6,
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.4 },
  }),
  sub({
    id: 'er_shards_edge', look: 'shard_edge', only: 'ice', maxParticles: 7 * N, bursts: [{ time: 0, count: 7 }], lifetime: [0.6, 0.85], speed: [0.6, 1.2], size: [0.11, 0.15],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.3 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'er_shards', look: 'shards', only: 'ice', maxParticles: 7 * N, bursts: [{ time: 0, count: 7 }], lifetime: [0.6, 0.85], speed: [0.6, 1.2], size: [0.08, 0.11],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.3 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.6 },
  }),
  sub({
    id: 'er_mist', look: 'mist', only: 'ice', maxParticles: 3 * N, bursts: [{ time: 0.04, count: 3 }], lifetime: [1.2, 1.5], speed: [0.3, 0.6], size: [0.5, 0.7], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 0.1, 0], gravity: 1, collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.5], [1, 1.7]], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  }),
  sub({
    // earth: sand thrown up with the geyser and pouring back down
    id: 'er_sand', look: 'sand', only: 'earth', maxParticles: 10 * N, bursts: [{ time: 0.02, count: 10 }], lifetime: [0.6, 0.9], speed: [0.4, 1.0], size: [0.05, 0.09],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 3, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0, dampen: 0.8, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_soft' },
  }),
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(layers.map((l) => [l.id, (l.only && l.only !== el) || l.not === el ? HIDDEN : LOOKS[l.look]!(PAL[el])]));
const emitters: Emitter[] = layers.map(({ look: _look, only: _only, not: _not, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('earth')[e.id]! }));

export default defineEffect({
  id: 'ground_slam/quake',
  style: 'realistic',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 3.6,
  seed: 6,
  phases: [
    { name: 'anticipation', start: 0, end: 0.4 },
    { name: 'impact', start: 0.4, end: 2.0 },
    { name: 'hold', start: 2.0, end: 2.6 },
    { name: 'linger', start: 2.6, end: 2.8 },
    { name: 'dissipation', start: 2.8, end: 3.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 3 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.15, edgeColor: '#4a423c' },
      { node: 'soft', distance: 0.5 },
    ] },
    dust_soft: { nodes: [{ node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] }, { node: 'soft', distance: 0.5 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  // the light flickers up with every eruption
  lights: [{
    id: 'quake', anchor: 'target', phase: 'impact', color: 'element', range: 4,
    intensity: [[0, 3.5], [0.08, 0.8], [0.17, 2.2], [0.24, 0.7], [0.34, 2], [0.41, 0.6], [0.53, 1.8], [0.6, 0.5], [0.71, 1.6], [0.78, 0.45], [0.9, 1.4], [1, 0.2]],
  }],
  feel: {
    shake: [
      { phase: 'anticipation', amplitude: 0.015, frequency: 16, seconds: 0.4 },
      { phase: 'impact', amplitude: 0.05, frequency: 18, seconds: 0.25 },
      { phase: 'impact', amplitude: 0.035, frequency: 14, seconds: 1.6 },
    ],
  },
});
