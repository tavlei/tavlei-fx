// zone/surface, realistic (fire, ice, nature, poison, water): a broad stretch of ground coated with the element, wider
// and thinner than zone/puddle (a pool with a wet edge and depth) and with no device like zone/mine. The coat is one
// code-drawn sheet (tools/textures/procedural/zone_ground_sheets.py): a wide ragged outline with holes eaten into it
// (more towards the rim), mottled and streaked inside, so it reads as a thin coating over the ground, never as a disc,
// a ring or a dot pattern. Over it the surface lives: fire is smouldering char (glowing crack veins breathing in it,
// flames catching at varied spots, sizes and times (the generated torch clip on a blackbody ramp), embers, thin soot columns from the
// generated smoke-column clip); ice is a frost sheet (glints twinkling in the crust); nature is a mossy carpet (pollen
// glints, spores drifting low); poison is an acid film (fizzing glints, a low sickly gas sheet creeping sideways);
// water is a shallow wet film (glints, drips splashing up in small droplets). The coat spreads out in the intro, is
// swapped every cycle for an identical copy (the old one fades over a short tail, so the loop has no seam) and fades in
// the outro. Surface events sit at spots in the ground plane: invisible seeds slide out along uneven ground rays and
// start them where they die. Defensive tier: medium size, muted colours. Elevated rig view. Numbers are art, tuned by
// eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const COLUMN = { file: 'textures/flipbooks/k6lite/smoke_column_r5_s704.png' } as const;
const COAT = { file: 'textures/procedural/zone_surface_coat.png' } as const;
const VEINS = { file: 'textures/procedural/zone_surface_veins.png' } as const;
const MIST = { file: 'textures/procedural/zone_mist_wisps.png' } as const;
/** The k6lite clips: 64 frames at 28.981 fps (their provenance), seamless loops. */
const FPS = 28.981;

const INTRO = 0.7;
/** One loop cycle: the coat copy is swapped once per cycle. */
const P = 3.2;
const LOOP_END = INTRO + P;
const END = LOOP_END + P / 2;
/** Coated radius (m). */
const R = 1.75;
const COAT_SIZE = R * 2.3;
const COAT_TURN = 30;
/** A loop copy fades over this tail (s) while the next identical copy is already there: no seam, no dip. */
const TAIL = 0.08;
/** Glowing veins (fire): a white tint; the material's ramp maps the sheet's heat (dull red hairlines, orange cracks,
 * yellow-white wide fissures). */
const VEIN = '#ffffff';

type G = [t: number, color: string, a: number][];
const g = (keys: G): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const none = g([[0, '#000000', 0], [1, '#000000', 0]]);
/** Atlas layers keep a white tint (the clip carries the shading); `hide` is a white tint at zero alpha. */
const white = (keys: G): Gradient => keys.map(([t, , a]) => ({ t, color: '#ffffff', a }));
const hide = white([[0, '', 0], [1, '', 0]]);
const swapped = (c: string, a: number) => g([[0, c, a], [P / (P + TAIL), c, a], [1, c, 0]]);
const spread = (c: string, a: number) => g([[0, c, 0], [0.8 * INTRO / (INTRO + TAIL), c, a], [INTRO / (INTRO + TAIL), c, a], [1, c, 0]]);
const fadeOut = (c: string, a: number) => g([[0, c, a], [1, c, 0]]);

type Look = {
  /** Coat tint (multiplies the sheet's grey) and alpha. */
  coat: [string, number];
  /** Surface twinkles (additive). */
  glints: G;
  /** Low gas sheet creeping over the coat (coloured), or null. */
  mist: G | null;
  motes: G | null;
  drips: G | null;
  fire: boolean;
};

const LOOKS: Record<string, Look> = {
  fire: {
    // Char: dark burnt ground, with glowing veins and embers on top.
    coat: ['#342a26', 0.97],
    glints: [[0, '#ffb23a', 0], [0.15, '#ffb23a', 0.9], [0.6, '#ee5a14', 0.6], [1, '#a3200c', 0]],
    mist: null,
    motes: [[0, '#fff2c8', 0], [0.1, '#ffb23a', 1], [0.6, '#ee5a14', 0.9], [1, '#a3200c', 0]],
    drips: null, fire: true,
  },
  ice: {
    coat: ['#a8d0ee', 0.92],
    glints: [[0, '#f2fcff', 0], [0.12, '#f2fcff', 1], [0.3, '#b5ebf7', 0.25], [0.5, '#f2fcff', 0.9], [1, '#5ec4e6', 0]],
    mist: null, motes: null, drips: null, fire: false,
  },
  nature: {
    coat: ['#5e9632', 0.92],
    glints: [[0, '#f0ffd8', 0], [0.15, '#d8ecb0', 0.7], [0.6, '#b4e68a', 0.4], [1, '#5ab83a', 0]],
    mist: null,
    motes: [[0, '#f0ffd8', 0], [0.2, '#e0f0b8', 0.9], [0.7, '#b4e68a', 0.6], [1, '#8ab860', 0]],
    drips: null, fire: false,
  },
  poison: {
    coat: ['#94b82a', 0.9],
    glints: [[0, '#fafde0', 0], [0.15, '#d2f060', 0.8], [0.6, '#a8c84a', 0.4], [1, '#6a8a2a', 0]],
    mist: [[0, '#a8b86a', 0], [0.25, '#a8b86a', 0.4], [0.7, '#b0bc80', 0.28], [1, '#b0bc80', 0]],
    motes: null, drips: null, fire: false,
  },
  water: {
    coat: ['#4a90c8', 0.8],
    glints: [[0, '#eefaff', 0], [0.12, '#eefaff', 1], [0.3, '#8ed0f7', 0.2], [0.5, '#eefaff', 0.8], [1, '#8ed0f7', 0]],
    mist: null, motes: null,
    drips: [[0, '#eefaff', 0.9], [0.7, '#c8e6f6', 0.9], [1, '#c8e6f6', 0]], fire: false,
  },
  neutral: {
    // Tint fallback: a cool slate film, so it reads on both grounds.
    coat: ['#8a98a8', 0.85],
    glints: [[0, '#f4f8ff', 0], [0.12, '#f4f8ff', 1], [0.4, '#c4d2e2', 0.4], [1, '#8a9cb0', 0]],
    mist: null, motes: null, drips: null, fire: false,
  },
};

/** Surface-event rays (deg): uneven, so the events never form a pattern. */
const SPOTS = [17, 71, 126, 178, 233, 287, 334];
/** Fire: rays where the char still burns [ground angle (deg), farthest distance (m), rate (/s)]: uneven angles, reach
 * and rates, so the flames catch at varied spots and times and their count keeps changing. */
const LICKS: [number, number, number][] = [[12, 1.2, 0.9], [58, 0.8, 0.5], [101, 1.25, 0.7], [149, 0.6, 1.1], [203, 1.1, 0.6], [247, 0.9, 0.8], [311, 1.3, 0.55]];
/** Seed life (s): seeds slide at full speed for at most this long, then die and start what they carry. */
const SEED = 0.45;

const look = (l: Look): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    coat_in: spread(...l.coat), coat: swapped(...l.coat), coat_out: fadeOut(...l.coat),
    // Fire: the crack veins pulse (two copies half a cycle apart at different turns, each throbbing twice over its life
    // with uneven peaks), so the glow wanders and breathes rather than holding still.
    veins_a: l.fire ? g([[0, VEIN, 0], [0.25, VEIN, 0.95], [0.45, VEIN, 0.4], [0.7, VEIN, 0.75], [1, VEIN, 0]]) : none,
    veins_b: l.fire ? g([[0, VEIN, 0], [0.3, VEIN, 0.7], [0.5, VEIN, 0.35], [0.75, VEIN, 0.95], [1, VEIN, 0]]) : none,
    veins_in: l.fire ? g([[0, VEIN, 0], [INTRO / (INTRO + P / 2), VEIN, 0.9], [1, VEIN, 0]]) : none,
    glints: g(l.glints),
    flames: l.fire ? white([[0, '', 0], [0.2, '', 0.9], [0.7, '', 0.75], [1, '', 0]]) : hide,
    soot: l.fire ? white([[0, '', 0], [0.15, '', 0.32], [0.6, '', 0.22], [1, '', 0]]) : hide,
    drips: l.drips ? g(l.drips) : none,
    mist: l.mist ? g(l.mist) : none,
    motes: l.motes ? g(l.motes) : none,
  };
  for (const k of SPOTS.keys()) out[`spot_${k}`] = none;
  for (const k of LICKS.keys()) out[`lick_${k}`] = none;
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, look(l)]));

const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0 };
const SPREAD: [number, number][] = [[0, 0.35], [INTRO / (INTRO + TAIL), 1], [1, 1]];
const coatRender = { mode: 'horizontal' as const, texture: COAT, blend: 'alpha' as const, intensity: 1, order: -2, material: 'coat' };
const veinRender = { mode: 'horizontal' as const, texture: VEINS, blend: 'additive' as const, intensity: 1.2, order: -1, material: 'veins' };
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
const subs = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: the coat on the ground (-2), the glowing veins in it (-1), flames, mist, soot and motes above (0),
// glints on top (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  { id: 'coat_in', phase: 'intro', ...at, ...once, maxParticles: 1, lifetime: INTRO + TAIL, size: COAT_SIZE, rotation: COAT_TURN, sizeOverLifetime: SPREAD, render: coatRender },
  { id: 'coat', phase: 'loop', ...at, ...once, loop: true, maxParticles: 2, lifetime: P + TAIL, size: COAT_SIZE, rotation: COAT_TURN, render: coatRender },
  { id: 'coat_out', phase: 'outro', ...at, ...once, maxParticles: 1, lifetime: P / 2, size: COAT_SIZE, rotation: COAT_TURN, sizeOverLifetime: [[0, 1], [1, 0.92]], render: coatRender },
  // Fire: glowing crack veins in the char; two copies at their own turns, half a cycle apart, each living a whole cycle
  // and swelling then fading, so the glow wanders and breathes; the intro copy stands in for the second one.
  { id: 'veins_in', phase: 'intro', ...at, ...once, maxParticles: 1, lifetime: INTRO + P / 2, size: R * 1.9, rotation: 200, render: veinRender },
  { id: 'veins_a', phase: 'loop', ...at, ...once, loop: true, maxParticles: 2, lifetime: P, size: R * 1.9, rotation: 70, render: veinRender },
  {
    id: 'veins_b', phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: P / 2, count: 1 }], speed: 0, maxParticles: 2,
    lifetime: P, size: R * 1.9, rotation: 200, render: veinRender,
  },
  // Surface events: seeds along uneven rays, dying at random distances, start a glint, a flame lick or a drip there.
  ...SPOTS.map((deg, k) => ({
    id: `spot_${k}`, phase: 'loop' as const, ...seed(deg, R * 0.7, [0.03, SEED]), loop: true, rate: 2.2,
    bursts: [{ time: (k * 0.29) % 1, count: 1 }], maxParticles: 6, subEmitters: subs('glints', 'drips'),
  })),
  // Fire: three spots where the char still burns; each keeps a small knot of overlapping flame tongues going.
  ...LICKS.map(([deg, d, rate], k) => ({
    id: `lick_${k}`, phase: 'loop' as const, ...seed(deg, d, [0.12, SEED]), loop: true, rate,
    bursts: [{ time: (k * 0.47) % 1.4, count: 1 }], maxParticles: 3, subEmitters: subs('flames'),
  })),
  {
    // Fire: a flame tongue in one of the burning knots (generated torch clip on a blackbody ramp).
    id: 'flames', sub: true, anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.12 }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 30, speed: 0, lifetime: [0.6, 1.4], size: [0.3, 0.75], rotation: [-6, 6],
    velocity: [0, 0.06, 0], sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0.6]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.15, material: 'flame' },
  },
  {
    // Water: a drip lands on the film and a few droplets splash up and fall back.
    id: 'drips', sub: true, anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.02 }, loop: false, rate: 0,
    bursts: [{ time: 0.3, count: 4 }], maxParticles: 40, speed: [0.2, 0.45], lifetime: [0.3, 0.45], size: [0.02, 0.035],
    velocity: [0, 0.9, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Fire: thin soot rising off the char in curling columns (generated smoke-column clip, mapped onto soot greys).
    id: 'soot', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.55 }, loop: true,
    rate: 1, bursts: [{ time: 0, count: 2 }], maxParticles: 6, speed: [0.02, 0.06], lifetime: [2.6, 3.2], size: [0.6, 0.8],
    rotation: [-8, 8], velocity: [0.1, 0.45, 0], sizeOverLifetime: [[0, 0.6], [1, 1.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: COLUMN, blend: 'alpha', intensity: 1, material: 'soot' },
  },
  {
    // Poison: a low gas sheet creeping sideways over the film (code-drawn streaky wisps).
    id: 'mist', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.5 }, loop: true,
    rate: 1.2, bursts: [{ time: 0, count: 3 }], maxParticles: 6, speed: [0.01, 0.04], lifetime: [3.2, 4], size: [1.4, 1.9],
    rotation: [-12, 12], velocity: [0.16, 0.05, 0.05], sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: MIST, blend: 'alpha', intensity: 1, order: 0, material: 'mist' },
  },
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
];

/** Fire tongue ramp by clip brightness: dark red tips, orange body, yellow-white root (blackbody, a little desaturated). */
const BLACKBODY = g([[0, '#1a0504', 1], [0.3, '#4e1006', 1], [0.48, '#8e220a', 1], [0.6, '#c84212', 1], [0.68, '#ea7a1e', 1], [0.75, '#fbb446', 1], [0.81, '#ffe2a0', 1], [1, '#fff8ec', 1]]);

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
    // Coat: the sheet's edge creeps very slightly, like a living surface.
    coat: { nodes: [{ node: 'distortion', strength: 0.01, scale: 1.4, scroll: [0.01, 0.015] }] },
    // Veins: the coat's creep, then the sheet's heat mapped onto glow colours (hot wide fissures, dim hairlines).
    veins: { nodes: [{ node: 'distortion', strength: 0.01, scale: 1.4, scroll: [0.01, 0.015] }, { node: 'ramp', input: 'luma', gradient: g([[0, '#3a0802', 1], [0.3, '#7a1a06', 1], [0.5, '#c43c0e', 1], [0.7, '#ee7a1e', 1], [0.88, '#ffb44a', 1], [1, '#ffdc90', 1]]) }] },
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.035, scale: 3.5, scroll: [0, -0.4] }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.2 }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([[0, '#0c0a0a', 1], [0.5, '#2e2826', 1], [1, '#5a5048', 1]]) }, { node: 'soft', distance: 0.4 }] },
    mist: { nodes: [{ node: 'distortion', strength: 0.05, scale: 1.5, scroll: [0.05, 0.02] }, { node: 'soft', distance: 0.5 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.ice![e.id]! }) as Emitter),
  lights: [
    { id: 'spread', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 0.45]], range: 4 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.45], [0.35, 0.55], [0.7, 0.4], [1, 0.45]], range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.45], [1, 0]], range: 4 },
  ],
});
