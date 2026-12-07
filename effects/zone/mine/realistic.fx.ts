// zone/mine, realistic (fire, ice, nature, poison, water): a small armed mine half-buried in the ground, with a tell.
// A squat grimy casing (dome mesh, noise-mapped dull metal and dirt, cold rim light) with a sensor stub sits in a
// scorched patch of ground that marks its trigger area: one code-drawn sheet (tools/textures/procedural/
// zone_ground_sheets.py) with a black char heart, cracks, blast streaks, grit and a dark sooty scorched edge that
// breaks into flecks, the same burnt earth for every element; the element's colour sits only in the cracks (a second
// sheet: embers, frost, moss, acid, wet), the light, the wisp and the flecks; no disc, no ring. Its tell: armed idle with a faint steady sensor glow, then a sharp double blink, each
// blink throwing a short glow on the scorch and a low puff of dust, then it settles; while smoke billows up off the casing in soft lobes (procedural
// smoke-plume clip; soot, cold vapour, spores, toxic gas) and a few flecks spit up and fall back under gravity (sparks,
// ice chips, spores, acid drips, droplets). Intro: the mine is pushed up out of the ground with a small kick of dirt and
// the scorch soaks out; outro: the light dies, the mine sinks back and the scorch fades. Persistent layers are swapped
// every cycle for an identical copy (translucent ones fade over a short tail), so the loop has no seam. Defensive
// tier: small device, muted colours. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Procedural volumetric plume (tools/textures/procedural/burst_atlases.py): billowing lobes lit from above that swell,
 * climb and thin out; one 8 x 8 one-shot clip per particle, white (the material's luma ramp gives the hue). */
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Procedural dust/debris burst (same script): radial dust jets and angular chips that settle into a haze; one-shot. */
const DEBRIS = { file: 'textures/procedural/debris_burst.png' } as const;
/** One-shot clip: the whole 8 x 8 atlas once per particle life, from its first frame. */
const ONE_SHOT = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1, startFrame: 0 };
/** Code-drawn scorched ground (tools/textures/procedural/zone_ground_sheets.py): char heart, cracks, blast streaks,
 * grit and a ragged soot fringe that breaks into flecks; grey, tinted by the element. */
const SCORCH = { file: 'textures/procedural/zone_mine_scorch.png' } as const;
/** The scorch's crack lines alone (same script, same layout): the only part of the ground the element tints. */
const CRACKS = { file: 'textures/procedural/zone_mine_cracks.png' } as const;
/** Scorched earth, the same for every element (the element shows in the cracks, the light and the wisp). */
const EARTH: [string, number] = ['#9a8670', 0.97];
/** Casing tint over its grey skin. */
const METAL = '#9a9088';
/** Ground copies swap every cycle for an identical one; the old one fades over this tail (s), so there is no seam. */
const TAIL = 0.08;

const INTRO = 0.6;
/** One loop cycle: armed idle (a faint steady sensor glow), then the tell, a sharp double blink at BLINKS with a light
 * pulse on the ground and a kick of dust, then it settles back to idle. */
const P = 3.0;
const BLINKS = [1.15, 1.55];
const LOOP_END = INTRO + P;
const OUT = 1.2;
const END = LOOP_END + OUT;
/** Trigger-area radius (m). */
const R = 1.0;

type G = [t: number, color: string, a: number][];
const g = (keys: G): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const none = g([[0, '#000000', 0], [1, '#000000', 0]]);
const solid = (c: string) => g([[0, c, 1], [1, c, 1]]);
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
/** Elements with a wisp; each gets its own wisp layer whose material ramp carries the hue. */
const WISPS = ['fire', 'ice', 'nature', 'poison'] as const;
/** Ground loop copies: full for the cycle, then a short fade while the next identical copy is already there. */
const swapped = (c: string, a: number) => g([[0, c, a], [P / (P + TAIL), c, a], [1, c, 0]]);
/** Ground intro copies: soak in over the intro, then hand over to the first loop copy the same way. */
const rise = (c: string, a: number) => g([[0, c, 0], [0.7 * INTRO / (INTRO + TAIL), c, a], [INTRO / (INTRO + TAIL), c, a], [1, c, 0]]);

type Look = {
  /** Rim light, sensor stub. */
  rim: string; stub: string;
  /** Crack tint (embers, frost, moss, acid, wet) and alpha. */
  cracks: [string, number];
  /** Sensor light: hot core and bloom. */
  led: string; bloom: string;
  wisp: G | null;
  flecks: G;
  /** Additive flecks (sparks) or alpha ones (chips, drips). */
  hotFlecks: boolean;
};

const LOOKS: Record<string, Look> = {
  fire: {
    rim: '#c08a60', stub: '#2a2220', cracks: ['#c2501a', 0.7],
    led: '#ffd8a0', bloom: '#ee5a14',
    wisp: [[0, '#5a4c44', 0], [0.2, '#5e5450', 0.4], [0.7, '#6a6260', 0.22], [1, '#706c6a', 0]],
    flecks: [[0, '#fff2c8', 1], [0.3, '#ffb23a', 1], [0.75, '#ee5a14', 0.9], [1, '#a3200c', 0]], hotFlecks: true,
  },
  ice: {
    rim: '#c8e8f4', stub: '#2e3c48', cracks: ['#a8cce0', 0.45],
    led: '#f2fcff', bloom: '#5ec4e6',
    wisp: [[0, '#d0e4ee', 0], [0.2, '#c4d8e2', 0.24], [0.7, '#b4cad6', 0.13], [1, '#c0d6e2', 0]],
    flecks: [[0, '#f2fcff', 1], [0.5, '#b5ebf7', 1], [0.85, '#8ac8e0', 0.9], [1, '#8ac8e0', 0]], hotFlecks: false,
  },
  nature: {
    rim: '#b4c890', stub: '#2a2a1e', cracks: ['#5e8034', 0.6],
    led: '#f0ffd8', bloom: '#8cc850',
    wisp: [[0, '#b0c490', 0], [0.2, '#b0c490', 0.25], [0.7, '#a4b48a', 0.14], [1, '#a4b48a', 0]],
    flecks: [[0, '#f0ffd8', 1], [0.5, '#d8ecb0', 1], [0.85, '#b4e68a', 0.8], [1, '#b4e68a', 0]], hotFlecks: false,
  },
  poison: {
    rim: '#c8dc80', stub: '#262a1c', cracks: ['#86a032', 0.6],
    led: '#fafde0', bloom: '#a8d830',
    wisp: [[0, '#8a9a52', 0], [0.2, '#8a9a5a', 0.4], [0.7, '#94a06e', 0.22], [1, '#94a06e', 0]],
    flecks: [[0, '#d2f060', 1], [0.5, '#a8c84a', 1], [0.85, '#6a8a2a', 0.9], [1, '#6a8a2a', 0]], hotFlecks: false,
  },
  water: {
    rim: '#b8dcf0', stub: '#262e38', cracks: ['#2e6496', 0.6],
    led: '#eefaff', bloom: '#3a90e6',
    wisp: null,
    flecks: [[0, '#eefaff', 1], [0.5, '#b8def4', 1], [0.85, '#8ed0f7', 0.9], [1, '#8ed0f7', 0]], hotFlecks: false,
  },
};

const blinkLed = (l: Look) => g([[0, l.led, 0], [0.08, l.led, 1], [0.35, l.bloom, 0.8], [1, l.bloom, 0]]);
const look = (l: Look, el: string): Record<string, Gradient> => ({
  stain_in: rise(...EARTH), stain: swapped(...EARTH),
  cracks_in: rise(...l.cracks), cracks: swapped(...l.cracks),
  pulse: g([[0, l.bloom, 0], [0.06, l.bloom, 0.55], [0.4, l.bloom, 0.2], [1, l.bloom, 0]]),
  dust: white([[0, '', 0], [0.1, '', 0.55], [1, '', 0]]),
  // The casing takes its grimy metal from its skin and one neutral tint; only the rim light and the sensor carry hue.
  casing_in: solid(METAL), casing: solid(METAL), casing_out: solid(METAL),
  rim_in: solid(l.rim), rim: solid(l.rim), rim_out: g([[0, l.rim, 1], [1, l.rim, 0]]),
  stub: solid(l.stub), stub_in: solid(l.stub),
  dirt: white([[0, '', 0], [0.15, '', 0.4], [1, '', 0]]),
  led: blinkLed(l), bloom: g([[0, l.bloom, 0], [0.08, l.bloom, 0.75], [1, l.bloom, 0]]),
  tip_idle: none, tip_blink: none,
  idle: g([[0, l.bloom, 0.3], [1, l.bloom, 0.3]]),
  ...Object.fromEntries(WISPS.map((k) => [`wisp_${k}`, k === el && l.wisp ? white(l.wisp) : hide])),
  sparks: l.hotFlecks ? g(l.flecks) : none,
  chips: l.hotFlecks ? none : g(l.flecks),
  stain_out: g([[0, EARTH[0], EARTH[1]], [1, EARTH[0], 0]]),
  cracks_out: g([[0, l.cracks[0], l.cracks[1]], [1, l.cracks[0], 0]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, look(l, k)]));

const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], speed: 0 });
/** Opaque layers: one copy per cycle living a few frames into the next, swapped for an identical one. */
const swap = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, maxParticles: 2, lifetime: P + 0.05 };
const blinks = { loop: true, rate: 0, bursts: BLINKS.map((time) => ({ time, count: 1 })), speed: 0 };
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const mesh = (m: NonNullable<Emitter['render']['mesh']>, blend: 'alpha' | 'additive' = 'alpha', material?: string) => ({
  size: 1, textureSheet: FLAT, rotation3d: [0, 23, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend, intensity: 1, ...(material ? { material } : {}) },
});
/** The casing: the dome mesh skinned with code-drawn grimy metal (same script): grime blotches, rust streaks, a dirt
 * band at its foot, scratches; one neutral tint for every element. */
const CASING = { file: 'textures/procedural/zone_mine_casing.png' } as const;
const DOME = { procedural: 'dome' as const, radius: 0.2, segments: 28 };
const shell = {
  size: 1, rotation3d: [0, 23, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: DOME, texture: CASING, blend: 'alpha' as const, intensity: 1 },
};
const RIM = { procedural: 'dome' as const, radius: 0.205, segments: 28 };
/** The sensor stub stands on the dome's top; the light sits on its tip at TIP m. */
const STUB = { procedural: 'cone' as const, radiusBottom: 0.032, radiusTop: 0.026, height: 0.27, segments: 12 };
const TIP = 0.28;
/** Seed life (s): a seed rises to the sensor tip in this time, dies and starts the light there. */
const SEED = 0.05;
const lift = {
  anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, speed: 0, size: 0.001,
  lifetime: SEED, velocity: [0, TIP / SEED, 0] as [number, number, number], sizeOverLifetime: [[0, 0], [1, 0]] as [number, number][],
  render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
};
const tipSub = { anchor: 'source' as const, space: 'world' as const, shape: { type: 'point' as const }, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0 };
const ground = (order: number, texture: typeof SCORCH | typeof CRACKS = SCORCH) =>
  ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order, material: 'stain' });
/** Ground layers: an intro copy, a loop copy swapped every cycle, an outro copy. */
const groundIn = { ...once(), maxParticles: 1, lifetime: INTRO + TAIL };
const groundLoop = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, maxParticles: 2, lifetime: P + TAIL };
/** The mine rising out of the ground (intro) or sinking back (outro). */
const RISE: [number, number][] = [[0, 0.1], [0.7, 1.06], [1, 1]];
const SINK: [number, number][] = [[0, 1], [0.6, 0.6], [1, 0]];
const SOAK: [number, number][] = [[0, 0.45], [INTRO / (INTRO + TAIL), 1], [1, 1]];

// Draw order: the scorched ground (-2), the blink glow over them (-1), then the mine, its light,
// the wisp and the flecks (0, light on top at 1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Trigger area: a scorched, cracked patch of ground (code-drawn sheet): a dark burnt heart round the mine, blast
  // streaks and cracks, a ragged edge breaking into flecks.
  { id: 'stain_in', phase: 'intro', ...at, ...groundIn, size: R * 2.4, rotation: 17, sizeOverLifetime: SOAK, render: ground(-2) },
  { id: 'stain', phase: 'loop', ...at, ...groundLoop, size: R * 2.4, rotation: 17, render: ground(-2) },
  // The cracks in it, tinted by the element: embers, frost, moss, acid, water (same transform as the scorch).
  { id: 'cracks_in', phase: 'intro', ...at, ...groundIn, size: R * 2.4, rotation: 17, sizeOverLifetime: SOAK, render: ground(-2, CRACKS) },
  { id: 'cracks', phase: 'loop', ...at, ...groundLoop, size: R * 2.4, rotation: 17, render: ground(-2, CRACKS) },
  {
    // Each blink throws a soft glow on the ground round the mine.
    id: 'pulse', phase: 'loop', ...at, ...blinks, maxParticles: 3, lifetime: 0.6, size: R * 1.2,
    sizeOverLifetime: [[0, 0.7], [1, 1]], render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  // The mine: the sensor stub (drawn first, so the casing hides its foot), the casing and a cold rim light round it;
  // pushed up in the intro.
  { id: 'stub_in', phase: 'intro', ...at, ...once(), maxParticles: 1, lifetime: INTRO + 0.03, sizeOverLifetime: [[0, 0], [0.5, 0], [1, 1]], ...mesh(STUB) },
  { id: 'casing_in', phase: 'intro', ...at, ...once(), maxParticles: 1, lifetime: INTRO + 0.03, sizeOverLifetime: RISE, ...shell },
  { id: 'rim_in', phase: 'intro', ...at, ...once(), maxParticles: 1, lifetime: INTRO + 0.03, sizeOverLifetime: RISE, ...mesh(RIM, 'additive', 'rim') },
  { id: 'stub', phase: 'loop', ...at, ...swap, ...mesh(STUB) },
  { id: 'casing', phase: 'loop', ...at, ...swap, ...shell },
  { id: 'rim', phase: 'loop', ...at, ...swap, ...mesh(RIM, 'additive', 'rim') },
  // The tell: seeds shoot up to the sensor tip and start the light there (a point shape sits on the ground).
  { id: 'tip_idle', phase: 'loop', ...lift, ...swap, subEmitters: [{ trigger: 'death', emitter: 'idle' }] },
  {
    id: 'tip_blink', phase: 'loop', ...lift, ...blinks, maxParticles: 3,
    subEmitters: [
      { trigger: 'death', emitter: 'bloom' }, { trigger: 'death', emitter: 'led' },
      { trigger: 'death', emitter: 'sparks' }, { trigger: 'death', emitter: 'chips' },
    ],
  },
  {
    // Idle: the sensor glows faintly between blinks.
    id: 'idle', sub: true, ...tipSub, maxParticles: 2, lifetime: P + 0.05 - SEED, size: 0.09,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5, order: 1 },
  },
  {
    // Each blink: a hot pinpoint in a soft bloom.
    id: 'bloom', sub: true, ...tipSub, maxParticles: 3, lifetime: 0.45, size: 0.5,
    sizeOverLifetime: [[0, 0.6], [0.1, 1], [1, 0.8]], render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  },
  {
    id: 'led', sub: true, ...tipSub, maxParticles: 3, lifetime: 0.3, size: 0.12,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // Fire: on each blink, short hot sparks spit up off the sensor, arc over and skip on the ground.
    id: 'sparks', sub: true, anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.02 }, loop: false,
    rate: 0, bursts: [{ time: 0, count: 8 }], maxParticles: 30, speed: [0.5, 1.2], lifetime: [0.35, 0.7],
    size: [0.02, 0.035], velocity: [0.15, 1.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // Other elements: on each blink a few chips, spores, drips or droplets pop up and fall back.
    id: 'chips', sub: true, anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.02 }, loop: false,
    rate: 0, bursts: [{ time: 0, count: 5 }], maxParticles: 24, speed: [0.4, 0.9], lifetime: [0.45, 0.8],
    size: [0.025, 0.04], rotation: [0, 360], velocity: [0.1, 1.3, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.4 },
    render: { mode: 'stretched', stretch: 0.025, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // The tell kicks up a low puff of dust off the scorch round the casing (debris-burst clip, once per blink).
    id: 'dust', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.12 }, loop: true, rate: 0,
    bursts: BLINKS.map((time) => ({ time, count: 1 })), maxParticles: 3, speed: [0.05, 0.12], lifetime: [0.8, 0.9],
    size: [0.55, 0.65], rotation: [-8, 8], velocity: [0, 0.12, 0], sizeOverLifetime: [[0, 0.7], [1, 1.15]],
    textureSheet: ONE_SHOT,
    render: { mode: 'billboard', texture: DEBRIS, blend: 'alpha', intensity: 1, material: 'dirt' },
  },
  // A thin wisp leaking from the casing (procedural plume clip, played once per puff): soot, cold vapour, spores or toxic gas; one layer per
  // element, its material ramp mapping the clip's brightness onto that element's colour.
  ...WISPS.map((k): Omit<Emitter, 'colorOverLifetime'> => ({
    id: `wisp_${k}`, phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.1 }, loop: true,
    rate: 2.2, bursts: [{ time: 0, count: 2 }], maxParticles: 10, speed: [0.02, 0.05], lifetime: [2.4, 3], size: [0.6, 0.75],
    rotation: [-10, 10], velocity: [0.1, 0.3, 0.03], sizeOverLifetime: [[0, 0.55], [1, 1.25]], noise: { strength: 0.15, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
    textureSheet: ONE_SHOT,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: `smoke_${k}` },
  })),
  {
    // Intro: a small kick of dirt as the mine is pushed up (procedural debris-burst clip, played once).
    id: 'dirt', phase: 'intro', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.15 }, loop: false, rate: 0,
    bursts: [{ time: 0.05, count: 2 }], maxParticles: 2, speed: [0.05, 0.15], lifetime: [0.9, 1.2], size: [0.6, 0.75],
    rotation: [-8, 8], velocity: [0, 0.15, 0], sizeOverLifetime: [[0, 0.8], [1, 1.1]],
    textureSheet: ONE_SHOT,
    render: { mode: 'billboard', texture: DEBRIS, blend: 'alpha', intensity: 1, material: 'dirt' },
  },
  // Outro: the light dies, the mine sinks back into the ground, the stain fades.
  { id: 'casing_out', phase: 'outro', ...at, ...once(), maxParticles: 1, lifetime: OUT * 0.8, sizeOverLifetime: SINK, ...shell },
  { id: 'rim_out', phase: 'outro', ...at, ...once(), maxParticles: 1, lifetime: OUT * 0.8, sizeOverLifetime: SINK, ...mesh(RIM, 'additive', 'rim') },
  { id: 'stain_out', phase: 'outro', ...at, ...once(), maxParticles: 1, lifetime: OUT, size: R * 2.4, rotation: 17, render: ground(-2) },
  { id: 'cracks_out', phase: 'outro', ...at, ...once(), maxParticles: 1, lifetime: OUT, size: R * 2.4, rotation: 17, render: ground(-2, CRACKS) },
];

export default defineEffect({
  id: 'zone/mine',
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
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Stain: a soft patch whose edge warps slowly and irregularly (no ring).
    stain: { nodes: [{ node: 'distortion', strength: 0.015, scale: 1.5, scroll: [0, 0] }] },
    // Rim light: only the casing's silhouette edge catches the light.
    rim: { nodes: [{ node: 'fresnel', power: 5, bias: 0 }] },
    // The plume clip's brightness mapped onto each wisp's colour, and onto dry earth for the intro kick of dirt.
    ...Object.fromEntries(WISPS.map((k) => [`smoke_${k}`, { nodes: [
      { node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: tintRamp(peak(LOOKS[k]!.wisp!)) }, { node: 'soft', distance: 0.3 },
    ] }])),
    dirt: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: tintRamp('#5a4a3c') }, { node: 'soft', distance: 0.3 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire![e.id]! }) as Emitter),
  // No scene light: in the rig it lit a ground disc a metre below the mine (a floating round glow); the blink lights the
  // scorch through the additive `pulse` instead.
});
