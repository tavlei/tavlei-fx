// magic_circle/ritual, realistic (fire, nature; defensive): a large ritual circle burned into the ground as light, with
// six candles of light standing on its outer ring. The glyph is the generated rune loop (Kandinsky 6 Lite,
// textures/flipbooks/k6lite/magic_rune_a_s701.png, as aoe/circle and zone/trap) mapped by brightness onto the element's
// ramp, laid twice (a wide outer copy and a smaller inner copy at its own turn) so it reads as several rings; a wavering
// uv distortion and a noise erosion break the lines, so they read as uneven, engraved light, never clean vector rings.
// Under it the ground: a dark scorched (fire) or mossy-earth (nature) patch with a ragged outline (zone/surface's coat
// sheet), glowing crack veins (fire) or root veins (nature) in it (zone/surface's vein sheet), and a soft additive glow
// the circle bleeds onto the ground. Anticipation: the ground darkens and glows, the glyph etches itself in out of the
// noise (a dissolve running backwards), a low dust skirt is kicked up by the energy, and the
// candles light one after another round the ring (the generated candle clip on the element's ramp, each over a small
// pool of light). Hold: the glyph breathes and slowly frays, the veins pulse, embers (fire) or spores and a few leaves
// (nature) rise and fall, a thin incense smoke climbs off the circle and a faint heat haze shimmers over it. Dissipation:
// the candles go out in the order they were lit, each leaving a thin smoke wisp (smoke_column_a / _b on a dark soot
// ramp) that climbs for seconds after the glyph has burned out; the scorch outlives everything. Defensive tier: medium
// size, muted values, soft silhouette. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const RUNE = { file: 'textures/flipbooks/k6lite/magic_rune_a_s701.png' } as const;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const VEINS = { file: 'textures/procedural/zone_surface_veins.png' } as const;
const COLUMN_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COLUMN_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const LEAF = { file: 'textures/procedural/leaf_tumble_a.png' } as const;
/** The k6lite clips: 64 frames at 28.981 fps (their provenance), seamless loops. */
const FPS = 28.981;

const END = 5.6;
const HOLD = 0.95;
const OUT = 3.75;

type K = [t: number, color: string, a: number];
const g = (...keys: K[]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const none = white([0, 0], [1, 0]);

/** Candles: ground angle (deg), radius (m), flame size: a little uneven, so the ring is hand-set, not stamped. */
const CANDLES: [number, number, number][] = [[90, 1.44, 0.6], [154, 1.47, 0.54], [208, 1.42, 0.58], [273, 1.46, 0.62], [331, 1.43, 0.55], [27, 1.47, 0.57]];
const LIGHT0 = 0.42;
const LIGHT_STEP = 0.05;
const SNUFF0 = OUT - 0.25;
const SNUFF_STEP = LIGHT_STEP;
const CARRY_S = 0.06;
const FLAME_Y = 0.26;

type Look = {
  coat: string;
  glow: string;
  /** The hot centre of the glyph: the brightest value of the effect. */
  core: string;
  motes: K[];
  leaves: boolean;
};
const LOOKS: Record<string, Look> = {
  fire: {
    coat: '#2a201c',
    glow: '#9a4418',
    core: '#ffd49a',
    // Embers: hot pale core, dull orange, deep red-brown body (alpha, so they read on light ground), wink out.
    motes: [[0, '#ffe2a8', 0], [0.06, '#ffd890', 1], [0.25, '#e8964a', 1], [0.6, '#a8461c', 1], [0.85, '#5a1e0c', 0.8], [1, '#3a140a', 0]],
    leaves: false,
  },
  nature: {
    coat: '#1c2414',
    glow: '#4a7a2a',
    core: '#d6f0aa',
    // Spores: pale green-white, settling into a darker moss green body.
    motes: [[0, '#f0ffd8', 0], [0.08, '#e4f6c0', 1], [0.35, '#a8d47a', 1], [0.7, '#4e8a30', 0.9], [1, '#264a18', 0]],
    leaves: true,
  },
};

/** Glyph alpha and brightness over life: the tint's grey steps the clip down its ramp, so the light flickers in heat. */
const GLYPH: Record<string, Gradient> = {
  rune_in: g([0, '#ffffff', 0], [0.25, '#ffffff', 0.7], [0.7, '#f0f0f0', 1], [1, '#f0f0f0', 0]),
  rune: g([0, '#f0f0f0', 0], [0.08, '#f0f0f0', 1], [0.25, '#d8d8d8', 0.85], [0.4, '#f4f4f4', 0.95], [0.55, '#d0d0d0', 0.8], [0.7, '#e8e8e8', 0.92], [0.8, '#c8c8c8', 0.75], [1, '#a0a0a0', 0]),
  rune_inner: g([0, '#ffffff', 0], [0.1, '#ffffff', 0.85], [0.3, '#e0e0e0', 0.7], [0.5, '#f8f8f8', 0.85], [0.7, '#d8d8d8', 0.65], [0.85, '#e8e8e8', 0.75], [1, '#b0b0b0', 0]),
};
const GLYPH_ELEMENTS = ['fire', 'nature'] as const;

const look = (l: Look, el: string): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    coat: g([0, l.coat, 0], [0.07, l.coat, 0.62], [0.7, l.coat, 0.62], [0.97, l.coat, 0]),
    coat2: g([0, l.coat, 0], [0.07, l.coat, 0.55], [0.7, l.coat, 0.55], [0.97, l.coat, 0]),
    core: g([0, l.core, 0], [0.1, l.core, 0.55], [0.25, l.core, 0.42], [0.45, l.core, 0.6], [0.65, l.core, 0.45], [0.85, l.core, 0.52], [1, l.core, 0]),
    pool: g([0, l.glow, 0], [0.04, l.glow, 0.6], [0.3, l.glow, 0.45], [0.5, l.glow, 0.58], [0.75, l.glow, 0.44], [0.95, l.glow, 0.5], [1, l.glow, 0]),
    ground_glow: g([0, l.glow, 0], [0.12, l.glow, 0.3], [0.3, l.glow, 0.24], [0.5, l.glow, 0.31], [0.7, l.glow, 0.25], [0.85, l.glow, 0.21], [1, l.glow, 0]),
    motes: g(...l.motes),
    leaves: l.leaves ? g([0, '#8ebc62', 0], [0.1, '#8ebc62', 1], [0.6, '#6a9a46', 0.9], [1, '#4e7a34', 0]) : none,
  };
  for (const e of GLYPH_ELEMENTS) for (const [part, gr] of Object.entries(GLYPH)) out[`${part}_${e}`] = e === el ? gr : none;
  for (const k of CANDLES.keys()) {
    out[`seed_flame${k}`] = none;
    out[`seed_pool${k}`] = none;
    out[`seed_snuff${k}`] = none;
  }
  return out;
};
const ELEMENTS = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, look(l, k)]));

const once = (time: number) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }] });
const at = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const };
const flat = (texture: Emitter['render']['texture'], blend: 'alpha' | 'additive', order: number, material?: string, intensity = 1) =>
  ({ mode: 'horizontal' as const, texture, blend, intensity, order, ...(material ? { material } : {}) });
const RUNE_SHEET = { cols: 8, rows: 8, mode: 'fps' as const, fps: FPS };

const CANDLE_LIFE = SNUFF0 - LIGHT0 + 0.05;
const subs = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const pos = (k: number, y: number): [number, number, number] => {
  const [deg, r] = CANDLES[k]!;
  const a = (deg * Math.PI) / 180;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
};
/** Emission is windowed by phase and bursts are timed from the phase start: the phase an absolute time falls in. */
const phaseAt = (t: number) =>
  t < HOLD ? { phase: 'anticipation' as const, at: t } : t < OUT ? { phase: 'hold' as const, at: t - HOLD } : { phase: 'dissipation' as const, at: t - OUT };
const seed = (id: string, time: number, k: number, y: number, ids: string[]): Omit<Emitter, 'colorOverLifetime'> => ({
  id, anchor: 'source', phase: phaseAt(time).phase, ...once(phaseAt(time).at), lifetime: CARRY_S, size: 0.01, shape: { type: 'point' },
  space: 'world', velocity: carry(pos(k, y), CARRY_S), subEmitters: subs(...ids),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

// Draw order: the ground (-3 coat, -2 veins and glow), the glyph (-1), then upright flames, smoke and motes (0) and the
// haze last. Within order 0, smoke first so flames and motes sit over it.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // ---- ground ----
  {
    // Scorched / mossy ground the circle stands on: dark, ragged, with holes; outlives the glyph.
    id: 'coat', phase: 'anticipation', ...at, ...once(0), lifetime: END - 0.02, size: 3.6, rotation: 30,
    sizeOverLifetime: [[0, 0.8], [0.16, 1], [1, 1.04]], render: flat('soft_circle', 'alpha', -3, 'scorch'),
  },
  {
    // A second, smaller copy at another turn fills the first one's holes, so the ground under the glyph is whole.
    id: 'coat2', phase: 'anticipation', ...at, ...once(0.04), lifetime: END - 0.06, size: 2.6, rotation: 165,
    sizeOverLifetime: [[0, 0.8], [0.16, 1], [1, 1.04]], render: flat('soft_circle', 'alpha', -3, 'scorch'),
  },
  {
    // The light the circle bleeds onto the ground: wide, soft, breathing unevenly.
    id: 'ground_glow', phase: 'anticipation', ...at, ...once(0.05), lifetime: OUT + 0.6, size: 3.0, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [0.85, 1], [1, 0.8]], render: flat('soft_circle', 'additive', -2, undefined, 0.9),
  },
  {
    // The hot centre: the glyph's densest knot glows brightest, a small soft pool of near-white light that breathes.
    id: 'core', phase: 'anticipation', ...at, ...once(0.3), lifetime: OUT - 0.3 + 0.45, size: 0.8, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.12, 1], [0.5, 0.9], [0.85, 1], [1, 0.6]], render: flat('soft_circle', 'additive', -2, undefined, 1.1),
  },
  {
    // Glowing veins (fire cracks, nature roots) in the ground, two copies at their own turns breathing out of step.
    id: 'veins_a', phase: 'anticipation', ...at, ...once(0.2), lifetime: OUT + 0.3, size: 3.0, rotation: 40,
    sizeOverLifetime: [[0, 0.9], [0.1, 1], [1, 1]], render: flat(VEINS, 'additive', -2, 'veins'),
  },
  {
    id: 'veins_b', phase: 'anticipation', ...at, ...once(0.35), lifetime: OUT + 0.1, size: 2.4, rotation: 215,
    sizeOverLifetime: [[0, 0.9], [0.1, 1], [1, 1]], render: flat(VEINS, 'additive', -2, 'veins'),
  },
  // ---- glyph (one set per element: each has its own brightness ramp) ----
  ...GLYPH_ELEMENTS.flatMap((el): Omit<Emitter, 'colorOverLifetime'>[] => [
    {
      // Etch-in: the outer glyph burns itself in out of the noise (dissolve runs backwards), handing over to the hold copy.
      id: `rune_in_${el}`, phase: 'anticipation', ...at, ...once(0.08), lifetime: 1.0, size: 3.4, rotation: 0,
      sizeOverLifetime: [[0, 0.94], [1, 1]], textureSheet: RUNE_SHEET, render: flat(RUNE, 'additive', -1, `rune_in_${el}`, 1.25),
    },
    {
      // Outer glyph: holds, breathes, frays slowly (erosion grows with age), fades and burns out.
      id: `rune_${el}`, phase: 'anticipation', ...at, ...once(0.78), lifetime: OUT - 0.78 + 0.75, size: 3.4, rotation: 0,
      sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.97]], textureSheet: RUNE_SHEET, render: flat(RUNE, 'additive', -1, `rune_${el}`, 1.25),
    },
    {
      // Inner glyph: a smaller copy at its own turn, so the circle reads as nested rings that do not line up.
      id: `rune_inner_${el}`, phase: 'anticipation', ...at, ...once(0.55), lifetime: OUT - 0.55 + 0.5, size: 1.95, rotation: 23,
      sizeOverLifetime: [[0, 0.85], [0.12, 1], [0.85, 1], [1, 0.9]], textureSheet: { ...RUNE_SHEET, startFrame: 31 },
      render: flat(RUNE, 'additive', -1, `rune_${el}`, 1.05),
    },
  ]),
  // ---- smoke and dust (behind the flames) ----
  {
    // Dust lifted by the energy as the circle ignites: a few low, small, dark puffs round the rim.
    id: 'dust', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 9,
    bursts: [{ time: 0.14, count: 3 }, { time: 0.26, count: 2 }], lifetime: [1.3, 1.7], speed: [0.15, 0.35],
    size: [0.55, 0.8], rotation: [-25, 25], shape: { type: 'circle', radius: 1.5 }, space: 'world', velocity: [0.05, 0.18, 0],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.3]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // Incense: thin smoke climbing off the circle while it holds, few overlapping columns, shearing downwind.
    id: 'incense', phase: 'hold', anchor: 'source', loop: true, rate: 1.1, maxParticles: 6,
    bursts: [{ time: 0, count: 2 }], lifetime: [2.6, 3.2], speed: [0.02, 0.06], size: [0.85, 1.15], rotation: [-8, 8],
    shape: { type: 'circle', radius: 0.9 }, space: 'world', velocity: [0.14, 0.38, 0],
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: COLUMN_A, blend: 'alpha', intensity: 1, material: 'soot' },
  },
  {
    // Snuff smoke: each candle leaves a thin wisp that climbs and widens for seconds after it goes out.
    id: 'snuff', sub: true, anchor: 'source', loop: false, rate: 0, maxParticles: 6 * 3,
    bursts: [{ time: 0, count: 1 }], lifetime: [1.6, 2.2], speed: [0, 0.05], size: [0.6, 1.15], rotation: [-8, 8],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0.16, 0.42, 0.04],
    noise: { strength: 0.12, frequency: 0.6, scrollSpeed: 0.3, octaves: 1 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.3]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: COLUMN_B, blend: 'alpha', intensity: 1, material: 'soot' },
  },
  // ---- candles ----
  {
    // Pools of light on the ground under each candle.
    id: 'pool', sub: true, anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 6, bursts: [{ time: 0, count: 1 }],
    lifetime: CANDLE_LIFE, size: 0.75, rotation: [0, 360], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.04, 1.1], [0.1, 1], [0.95, 1], [1, 0.4]],
    render: flat('soft_circle', 'additive', -2, undefined, 1),
  },
  {
    // Candle flames: two tongues of the generated fire clip per candle, each on its own frame, size and lean, on the
    // element's ramp; they flicker, and gutter out a little apart.
    id: 'flame', sub: true, anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 14, bursts: [{ time: 0, count: 2 }],
    lifetime: [CANDLE_LIFE - 0.14, CANDLE_LIFE], size: [0.28, 0.5], rotation: [-9, 9], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    sizeOverLifetime: [[0, 0.2], [0.04, 1.1], [0.08, 1], [0.3, 1.06], [0.55, 0.94], [0.8, 1.04], [0.94, 0.9], [1, 0.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.1, material: 'candle' },
  },
  // ---- secondaries ----
  {
    // Nature: a few leaves lifted off the circle, tumbling up and drifting back down.
    id: 'leaves', phase: 'hold', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0, count: 3 }, { time: 0.6, count: 2 }, { time: 1.3, count: 2 }, { time: 2.0, count: 2 }],
    lifetime: [1.8, 2.3], speed: [0.1, 0.3], size: [0.17, 0.23], rotation: [0, 360],
    shape: { type: 'circle', radius: 1.3 }, space: 'world', velocity: [0.15, 1.3, 0], gravity: 1.2,
    noise: { strength: 0.4, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 18, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
  },
  {
    // Embers (fire) or spores (nature) rising off the circle on the heat, wandering and winking out.
    id: 'motes', phase: 'hold', anchor: 'source', loop: true, rate: 9, maxParticles: 30, bursts: [{ time: 0, count: 5 }],
    lifetime: [1.2, 1.8], speed: [0.02, 0.12], size: [0.045, 0.07], shape: { type: 'circle', radius: 1.45 }, space: 'world',
    velocity: [0.08, 0.5, 0], gravity: -0.03, noise: { strength: 0.5, frequency: 1.3, scrollSpeed: 0.5, octaves: 2 },
    sizeOverLifetime: [[0, 0.7], [0.1, 1], [0.8, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Heat haze: one large, subtle shimmer over the circle while it holds.
    id: 'haze', phase: 'hold', anchor: 'source', ...once(0), lifetime: OUT - HOLD + 0.3, size: 2.8, shape: { type: 'point' },
    space: 'local', velocity: [0, 0.12, 0], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze', order: 1 },
  },
  // ---- carriers (hidden): light each candle in turn, then snuff it ----
  ...CANDLES.flatMap((_, k) => [
    seed(`seed_pool${k}`, LIGHT0 + k * LIGHT_STEP - CARRY_S, k, 0.01, ['pool']),
    seed(`seed_flame${k}`, LIGHT0 + k * LIGHT_STEP - CARRY_S, k, FLAME_Y, ['flame']),
    seed(`seed_snuff${k}`, SNUFF0 + k * SNUFF_STEP - CARRY_S + 0.05, k, FLAME_Y + 0.12, ['snuff']),
  ]),
];

/** Static colour per emitter (alpha shape); element looks override the ones in LOOKS. */
const COLORS: Record<string, Gradient> = {
  veins_a: white([0, 0], [0.12, 0.8], [0.3, 0.5], [0.5, 0.85], [0.72, 0.45], [0.88, 0.6], [1, 0]),
  veins_b: white([0, 0], [0.15, 0.5], [0.35, 0.8], [0.55, 0.4], [0.75, 0.7], [1, 0]),
  dust: white([0, 0], [0.15, 0.24], [0.55, 0.16], [1, 0]),
  incense: white([0, 0], [0.2, 0.26], [0.6, 0.2], [1, 0]),
  snuff: white([0, 0], [0.12, 0.34], [0.5, 0.26], [1, 0]),
  flame: white([0, 0], [0.03, 1], [0.2, 0.9], [0.4, 1], [0.6, 0.88], [0.8, 0.98], [0.95, 0.85], [1, 0]),
  haze: white([0, 0], [0.2, 0.7], [0.8, 0.7], [1, 0]),
};
const colorOf = (id: string): Gradient => ELEMENTS.fire![id] ?? COLORS[id] ?? none;

/** Clip brightness -> glyph light: the clip's filled disc (luma ~0.4) sinks to a dim ember/moss glow, its lines (~0.8)
 * burn mid-bright, the densest knots and the centre go near white. Muted (defensive). */
const GLYPH_RAMP: Record<string, Gradient> = {
  fire: g([0, '#000000', 1], [0.3, '#100302', 1], [0.45, '#300c05', 1], [0.6, '#6a260e', 1], [0.78, '#b8561e', 1], [0.9, '#e49a56', 1], [1, '#fff0d8', 1]),
  nature: g([0, '#000000', 1], [0.3, '#030a03', 1], [0.45, '#0e2a10', 1], [0.6, '#285822', 1], [0.78, '#5a9a40', 1], [0.9, '#a8d486', 1], [1, '#eefce0', 1]),
};
/** The glyph material: lines wobble (uv distortion), then a noise erosion eats into them (threshold `from` -> `to` over
 * age) with a soft burnt edge, so the rings break and burn unevenly. */
const glyphMaterial = (el: string, from: number, to: number) => ({ nodes: [
  { node: 'flipbook' as const, blend: true }, { node: 'distortion' as const, strength: 0.022, scale: 2.4, scroll: [0.02, -0.03] as [number, number] },
  { node: 'noise' as const, scale: 1.5, scroll: [0.05, 0.03] as [number, number], octaves: 2 as const, seed: 11 },
  { node: 'ramp' as const, input: 'luma' as const, gradient: GLYPH_RAMP[el]! },
  { node: 'dissolve' as const, from, to, edge: 0.3, edgeColor: '#000000' }, { node: 'soft' as const, distance: 0.1 },
] });

/** Smoke brightness -> dark soot greys (sky_strike/meteor SOOT): never pale. */
const SOOT: Gradient = g([0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]);
/** Dust brightness -> brown earth dust (sky_strike/meteor DUST). */
const DUST: Gradient = g([0, '#16120f', 1], [0.45, '#2c261f', 1], [1, '#564a3e', 1]);

export default defineEffect({
  id: 'magic_circle/ritual',
  style: 'realistic',
  taxonomy: { role: 'magic_circle', attach: ['area'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HOLD },
    { name: 'hold', start: HOLD, end: OUT },
    { name: 'dissipation', start: OUT, end: END },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    ...Object.fromEntries(GLYPH_ELEMENTS.flatMap((el) => [[`rune_in_${el}`, glyphMaterial(el, 0.9, 0.32)], [`rune_${el}`, glyphMaterial(el, 0.32, 0.46)]])),
    veins: { nodes: [{ node: 'distortion', strength: 0.01, scale: 1.4, scroll: [0.01, 0.015] }, { node: 'ramp', input: 'luma', gradient: 'element' }] },
    candle: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.03, scale: 3.5, scroll: [0, -0.4] }, { node: 'ramp', input: 'luma', gradient: 'element' }, { node: 'soft', distance: 0.15 }] },
    // Ground patch: a soft disc whose uvs are warped by slow noise, so its edge is irregular and soft (no polygon, no holes).
    scorch: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.3, scroll: [0.005, 0.008] }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: colorOf(e.id) }) as Emitter),
  lights: [
    { id: 'kindle', anchor: 'source', phase: 'anticipation', color: 'element', intensity: [[0, 0], [1, 0.7]], range: 4 },
    { id: 'hold', anchor: 'source', phase: 'hold', color: 'element', intensity: [[0, 0.7], [0.2, 0.6], [0.45, 0.75], [0.7, 0.58], [1, 0.68]], range: 4 },
    { id: 'fade', anchor: 'source', phase: 'dissipation', color: 'element', intensity: [[0, 0.68], [0.35, 0.15], [1, 0]], range: 4 },
  ],
});
