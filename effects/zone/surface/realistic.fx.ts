// zone/surface, realistic (fire, ice, nature, poison, water): a broad stretch of ground coated with the element, wider
// and thinner than zone/puddle (a pool) and with no device like zone/mine. The coat is mottled, not one fill: a faint
// base tint under dozens of small irregular patches (slowly warping edges) scattered over the whole area, so the
// boundary reads as the ragged edge of a coating, never as a ring. Over it the surface
// lives: fire is smouldering ground (ember glows breathing in the char, short flame licks, embers, drifting soot);
// ice is a frost sheet (glints twinkling in the crust); nature is a mossy carpet (pollen
// glints, spores drifting low); poison is an acid film (fizzing glints, a sickly gas sheet creeping sideways); water
// is a shallow film (glints and small drip ripples from the generated ripple clip). The coat spreads out in the
// intro, is renewed each cycle with long cross-fades (the patches shift slowly, like a living surface) and fades in
// the outro. Patches and surface events sit in the ground plane: invisible seeds slide out along uneven ground rays
// and start them where they die (a circle shape would scatter them in the vertical XY plane). Defensive tier: medium
// size, muted colours, soft edges. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const SMOKE = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const RIPPLE = { file: 'textures/flipbooks/k6lite/ring_ripple_r5_s702.png' } as const;
/** The k6lite atlases: 64 frames at 28.981 fps (their provenance). */
const FPS = 28.981;

const INTRO = 0.7;
/** One loop cycle: the coat is renewed once per cycle. */
const P = 3.2;
const LOOP_END = INTRO + P;
const END = LOOP_END + P / 2;
/** Coated radius (m). */
const R = 1.75;

type G = [t: number, color: string, a: number][];
const g = (keys: G): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const none = g([[0, '#000000', 0], [1, '#000000', 0]]);
/** Atlas layers keep a white tint (the clip carries the shading); `hide` is a white tint at zero alpha. */
const white = (keys: G): Gradient => keys.map(([t, , a]) => ({ t, color: '#ffffff', a }));
const hide = white([[0, '', 0], [1, '', 0]]);
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const enc = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
/** A ramp by luma that gives a grey clip the look of a flat tint `c` (luma t -> c scaled by t in linear light). */
const tintRamp = (c: string): Gradient => [0, 0.25, 0.5, 0.75, 1].map((t) => ({
  t, a: 1,
  color: `#${[1, 3, 5].map((i) => Math.round(enc(lin(parseInt(c.slice(i, i + 2), 16) / 255) * t) * 255).toString(16).padStart(2, '0')).join('')}`,
}));
/** The colour at a gradient's densest key: the hue its tint ramp takes. */
const peak = (keys: G) => keys.reduce((a, k) => (k[2] > a[2] ? k : a))[1];
/** Elements with mist over the coat; each gets its own mist layer whose material ramp carries the hue. */
const MISTS = ['fire', 'poison'] as const;
/** Loop copies live 1.5 P: fade in over the first third, hold, fade out over the last; one is born every P. */
const held = (c: string, a: number) => g([[0, c, 0], [1 / 3, c, a], [2 / 3, c, a], [1, c, 0]]);
/** Intro copies: spread in over the intro, hold, then fade while the first loop copy fades in. */
const spread = (c: string, a: number) => g([[0, c, 0], [INTRO / (INTRO + P / 2), c, a], [1, c, 0]]);

type Look = {
  /** Base tint, coat patches (two tones), rim patches (colour, alpha). */
  base: [string, number]; patchA: [string, number]; patchB: [string, number];
  /** Surface twinkles (additive). */
  glints: G;
  /** Low mist / gas / soot creeping over the coat (alpha). */
  mist: G | null;
  motes: G | null;
  ripples: G | null;
  fire: boolean;
};

const LOOKS: Record<string, Look> = {
  fire: {
    // Char with ash: a warm ember-lit base (reads on dark), dark char patches (read on light), pale ash patches.
    base: ['#3e1c10', 0.75], patchA: ['#140c0a', 0.7], patchB: ['#7a5444', 0.6],
    glints: [[0, '#ffb23a', 0], [0.15, '#ffb23a', 0.9], [0.6, '#ee5a14', 0.6], [1, '#a3200c', 0]],
    // Thin soot haze only, so the flipbook puffs never read as round balls.
    mist: [[0, '#4e4440', 0], [0.25, '#56504c', 0.12], [0.7, '#625c58', 0.07], [1, '#6a6664', 0]],
    motes: [[0, '#fff2c8', 0], [0.1, '#ffb23a', 1], [0.6, '#ee5a14', 0.9], [1, '#a3200c', 0]],
    ripples: null, fire: true,
  },
  ice: {
    base: ['#5e86a2', 0.85], patchA: ['#b8d4e2', 0.6], patchB: ['#3e6888', 0.85],
    glints: [[0, '#f2fcff', 0], [0.12, '#f2fcff', 1], [0.3, '#b5ebf7', 0.25], [0.5, '#f2fcff', 0.9], [1, '#5ec4e6', 0]],
    mist: null,
    motes: null, ripples: null, fire: false,
  },
  nature: {
    base: ['#34422a', 0.6], patchA: ['#4e6034', 0.6], patchB: ['#262e1c', 0.55],
    glints: [[0, '#f0ffd8', 0], [0.15, '#d8ecb0', 0.7], [0.6, '#b4e68a', 0.4], [1, '#5ab83a', 0]],
    mist: null,
    motes: [[0, '#f0ffd8', 0], [0.2, '#e0f0b8', 0.9], [0.7, '#b4e68a', 0.6], [1, '#8ab860', 0]],
    ripples: null, fire: false,
  },
  poison: {
    base: ['#4a5424', 0.55], patchA: ['#6a7832', 0.6], patchB: ['#30381a', 0.55],
    glints: [[0, '#fafde0', 0], [0.15, '#d2f060', 0.8], [0.6, '#a8c84a', 0.4], [1, '#6a8a2a', 0]],
    mist: [[0, '#9aaa66', 0], [0.2, '#9aaa66', 0.26], [0.7, '#a4b07a', 0.16], [1, '#a4b07a', 0]],
    motes: null, ripples: null, fire: false,
  },
  water: {
    base: ['#2e4a60', 0.5], patchA: ['#5a7e9a', 0.55], patchB: ['#203448', 0.5],
    glints: [[0, '#eefaff', 0], [0.12, '#eefaff', 1], [0.3, '#8ed0f7', 0.2], [0.5, '#eefaff', 0.8], [1, '#8ed0f7', 0]],
    mist: null, motes: null,
    ripples: [[0, '#d8eefa', 0], [0.1, '#d8eefa', 0.35], [1, '#d8eefa', 0]], fire: false,
  },
  neutral: {
    // Tint fallback: a cool slate film, dark outline patches, a mid body and light cores, so it reads on both grounds.
    base: ['#4a5868', 0.8], patchA: ['#9aaabb', 0.65], patchB: ['#28323e', 0.65],
    glints: [[0, '#f4f8ff', 0], [0.12, '#f4f8ff', 1], [0.4, '#c4d2e2', 0.4], [1, '#8a9cb0', 0]],
    mist: null, motes: null, ripples: null, fire: false,
  },
};

/** Coat rays (deg): uneven, so the patches never line up. */
const RAYS = Array.from({ length: 30 }, (_, k) => Math.round((k * 137.508 + 9) % 360));
/** Surface-event rays (deg). */
const SPOTS = [17, 71, 126, 178, 233, 287, 334];
/** Seed life (s): seeds slide at full speed for at most this long, then die and start what they carry. */
const SEED = 0.45;

const look = (l: Look, el: string): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    base_in: spread(...l.base), base: held(...l.base),
    patch_a_in: spread(...l.patchA), patch_a: held(...l.patchA),
    patch_b_in: spread(...l.patchB), patch_b: held(...l.patchB),
    glints: g(l.glints),
    embers_glow: l.fire ? g([[0, '#d2501a', 0], [0.3, '#ee5a14', 0.55], [0.6, '#d2501a', 0.35], [1, '#a3200c', 0]]) : none,
    flames: l.fire ? g([[0, '#ffffff', 0], [0.2, '#ffffff', 0.8], [0.7, '#ffffff', 0.6], [1, '#ffffff', 0]]) : hide,
    ripples: l.ripples ? white(l.ripples) : hide,
    ...Object.fromEntries(MISTS.map((k) => [`mist_${k}`, k === el && l.mist ? white(l.mist) : hide])),
    motes: l.motes ? g(l.motes) : none,
    fade_out: g([[0, l.base[0], l.base[1]], [1, l.base[0], 0]]),
  };
  for (const k of RAYS.keys()) { out[`coat_in_${k}`] = none; out[`coat_${k}`] = none; }
  for (const k of SPOTS.keys()) out[`spot_${k}`] = none;
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, look(l, k)]));

const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0 };
const SPREAD: [number, number][] = [[0, 0.3], [INTRO / (INTRO + P / 2), 1], [1, 1]];
const HOLD: [number, number][] = [[0, 0.95], [1 / 3, 1], [2 / 3, 1], [1, 0.92]];
const ground = (texture: 'disc' | 'soft_circle', order: number) =>
  ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order, material: 'coat' });
/** An invisible seed that slides at most `dist` m along ground angle `deg` and starts its subs where it dies. */
const seed = (deg: number, dist: number, life: [number, number]) => {
  const a = (deg * Math.PI) / 180;
  const v = dist / life[1];
  return {
    anchor: 'source' as const, space: 'world' as const, shape: { type: 'sphere' as const, radius: 0.001 }, speed: 0,
    size: 0.001, lifetime: life, velocity: [v * Math.cos(a), 0, v * Math.sin(a)] as [number, number, number],
    sizeOverLifetime: [[0, 0], [1, 0]] as [number, number][],
    render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  };
};
const coatSub = (id: string, size: [number, number], intro: boolean, texture: 'disc' | 'soft_circle') => ({
  id: intro ? `${id}_in` : id, sub: true, anchor: 'source' as const, space: 'world' as const, shape: { type: 'point' as const },
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, maxParticles: 160, size, rotation: [0, 360] as [number, number],
  lifetime: intro ? INTRO + P / 2 : 1.5 * P, sizeOverLifetime: intro ? SPREAD : HOLD, render: ground(texture, -2),
});
const plain = { mode: 'horizontal' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1, order: -2 };
const subs = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: the base tint and the coat patches on the ground (-2), ember glows and ripples on the surface (-1),
// flames, mist and motes above (0), glints on top (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  { id: 'base_in', phase: 'intro', ...at, ...once, maxParticles: 1, lifetime: INTRO + P / 2, size: R * 2.3, rotation: 30, sizeOverLifetime: SPREAD, render: plain },
  { id: 'base', phase: 'loop', ...at, ...once, loop: true, maxParticles: 2, lifetime: 1.5 * P, size: R * 2.3, rotation: 30, sizeOverLifetime: HOLD, render: plain },
  // Coat seeds: two patches per ray per cycle, each at a random spot along it.
  ...RAYS.flatMap((deg, k) => [
    { id: `coat_in_${k}`, phase: 'intro' as const, ...seed(deg, R * 0.88, [0.01, SEED]), loop: false, rate: 0,
      bursts: [{ time: 0, count: 2 }], maxParticles: 2, subEmitters: subs(k % 2 ? 'patch_a_in' : 'patch_b_in') },
    { id: `coat_${k}`, phase: 'loop' as const, ...seed(deg, R * 0.88, [0.01, SEED]), loop: true, rate: 0,
      bursts: [{ time: 0, count: 2 }], maxParticles: 4, subEmitters: subs(k % 2 ? 'patch_a' : 'patch_b') },
  ]),
  coatSub('patch_a', [0.55, 0.9], true, 'soft_circle'),
  coatSub('patch_a', [0.55, 0.9], false, 'soft_circle'),
  coatSub('patch_b', [0.45, 0.8], true, 'soft_circle'),
  coatSub('patch_b', [0.45, 0.8], false, 'soft_circle'),
  // Surface events: seeds along uneven rays, dying at random distances, start a glint, an ember glow, a flame lick or
  // a drip ripple there.
  ...SPOTS.map((deg, k) => ({
    id: `spot_${k}`, phase: 'loop' as const, ...seed(deg, R * 0.8, [0.03, SEED]), loop: true, rate: 2.2,
    bursts: [{ time: (k * 0.29) % 1, count: 1 }], maxParticles: 6, subEmitters: subs('glints', 'embers_glow', 'flames', 'ripples'),
  })),
  {
    // Fire: ember glows breathing in the char.
    id: 'embers_glow', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 24, speed: 0, lifetime: [1.2, 1.8], size: [0.35, 0.6], rotation: [0, 360],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: -1, material: 'coat' },
  },
  {
    // Water: a drip rings out on the film (generated ripple clip, mapped to grey and tinted).
    id: 'ripples', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0.3, count: 1 }], maxParticles: 24, speed: 0, lifetime: 1.2, size: [0.45, 0.7], rotation: [0, 360],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'horizontal', texture: RIPPLE, blend: 'alpha', intensity: 1, order: -1, material: 'ripple' },
  },
  {
    // Fire: a short flame lick off the smouldering ground, only now and then (generated torch clip, own colour).
    id: 'flames', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0.2, count: 1 }], maxParticles: 24, speed: 0, lifetime: [0.6, 0.9], size: [0.2, 0.38],
    velocity: [0, 0.05, 0], sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.1, material: 'flame' },
  },
  // Low soot or gas creeping sideways over the coat (generated puff clip); one layer per element, its material ramp
  // mapping the clip's brightness onto that element's colour.
  ...MISTS.map((k): Omit<Emitter, 'colorOverLifetime'> => ({
    id: `mist_${k}`, phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.6 }, loop: true,
    rate: 1.5, bursts: [{ time: 0, count: 1 }], maxParticles: 8, speed: [0.02, 0.06], lifetime: [3.2, 4], size: [1.3, 1.8],
    rotation: [0, 360], velocity: [0.16, 0.05, 0.05], sizeOverLifetime: [[0, 0.5], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SMOKE, blend: 'alpha', intensity: 1, material: `smoke_${k}` },
  })),
  {
    // Motes: embers rising off the fire, or pollen and spores drifting low over the moss.
    id: 'motes', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.7 }, loop: true,
    rate: 10, bursts: [{ time: 0, count: 6 }], maxParticles: 24, speed: [0, 0.1], lifetime: [1.2, 2], size: [0.022, 0.04],
    velocity: [0.12, 0.3, 0], noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // Glints twinkling in the coat (frost crystals, wet sheen, fizz, pollen, embers).
    id: 'glints', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 24, speed: 0, lifetime: [0.5, 0.9], size: [0.05, 0.09],
    velocity: [0, 0.02, 0], render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // Outro: the base tint lingers a moment as the coat fades.
    id: 'fade_out', phase: 'outro', ...at, ...once, maxParticles: 1, lifetime: P / 2, size: R * 2.3, rotation: 30,
    sizeOverLifetime: [[0, 1], [1, 0.9]], render: plain,
  },
];

export default defineEffect({
  id: 'zone/surface',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Coat: a patch whose edge warps slowly and irregularly (no ring, no clean circle).
    coat: { nodes: [{ node: 'distortion', strength: 0.06, scale: 1.1, scroll: [0.01, 0.015] }] },
    ripple: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: [{ t: 0, color: '#9a9a9a', a: 1 }, { t: 1, color: '#ffffff', a: 1 }] }] },
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'soft', distance: 0.2 }] },
    ...Object.fromEntries(MISTS.map((k) => [`smoke_${k}`, { nodes: [
      { node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: tintRamp(peak(LOOKS[k]!.mist!)) }, { node: 'soft', distance: 0.5 },
    ] }])),
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.ice![e.id]! }) as Emitter),
  lights: [
    { id: 'spread', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 0.45]], range: 4 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.45], [0.35, 0.55], [0.7, 0.4], [1, 0.45]], range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.45], [1, 0]], range: 4 },
  ],
});
