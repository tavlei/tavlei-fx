// cone/breath, realistic (fire, ice, poison, water, wind): a creature's exhalation. Intro: a first cough of breath
// rolls out of the mouth; loop: a broad, slow stream of soft billows that leave the mouth small and dense, then swell,
// spread and roll (turbulent noise) as they travel, so the stream fans into a wide wedge whose far end is a loose,
// thinning cloud. The breath slows by spreading: the billows grow about four times wider over their life while they
// drift forward at walking pace, and the far end hands over to lingering residue. Each element is its own matter, not
// recoloured fire:
// - fire: blackbody billows (white-yellow at the mouth, orange, deep red, soot brown), a hot glow in the throat, embers
//   riding the heat up, grey-brown smoke rising off the reach, a heat-haze quad;
// - ice: cold vapour (white at the mouth, blue-grey in the body), heavy frost fog that sinks and spreads below the
//   stream, snow crystals drifting down, a few ice chips falling under gravity;
// - poison: sickly yellow-green gas thickening to olive, a dense toxic fog that sinks and pools, acid drips falling;
// - water: a fine white mist with a spray of droplets thrown out that arc down under gravity and splash on the ground;
// - wind: an almost clear air mass carrying long curved gust streaks, dust motes and leaf bits tumbling, a dust haze.
// A layer that belongs to another element is fully transparent. Outro: the stream stops; the last billows roll on and
// the residue lingers and fades. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'fire' | 'ice' | 'poison' | 'water' | 'wind';
const ELS: El[] = ['fire', 'ice', 'poison', 'water', 'wind'];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

// Fire: taxonomy/element.yaml fire ramp_realistic (dark to light); the others start from their element ramps.
const F = ['#120604', '#6a1c0a', '#d2501a', '#f2a040', '#ffe6b0'] as const;

/** Per element, per look: the gradient, or absent (hidden). */
const LOOKS: Record<El, Record<string, Gradient>> = {
  fire: {
    residue: g([0, '#4a3e38', 0], [0.4, '#4a3e38', 0], [0.55, '#4e4440', 0.5], [0.78, '#58504c', 0.36], [1, '#625c58', 0]),
    // Fire uses its own stretched flame tongues and throat jet (below) instead of the round body billows and core.
    flame: g([0, F[4], 0], [0.08, '#fff0c8', 0.55], [0.22, F[3], 0.62], [0.4, '#d8641e', 0.44], [0.58, '#8a3416', 0.26], [0.76, '#4a3028', 0.13], [1, '#3e302c', 0]),
    tongue: g([0, '#fff8e8', 0], [0.12, '#fff8e8', 0.9], [0.5, F[4], 0.7], [1, F[3], 0]),
    glow: g([0, '#fff2d0', 0], [0.15, '#ffe0a0', 0.8], [0.6, F[3], 0.4], [1, F[2], 0]),
    embers: g([0, '#fff2c8', 0], [0.08, '#fff2c8', 1], [0.35, '#ffb23a', 1], [0.75, '#d2501a', 0.85], [1, '#6a1c0a', 0]),
    haze: g([0, '#ffffff', 0], [0.3, '#ffffff', 0.8], [0.7, '#ffffff', 0.6], [1, '#ffffff', 0]),
    exhale: g([0, F[4], 0.8], [0.2, F[3], 0.7], [0.45, F[2], 0.3], [0.7, '#5e2a18', 0.1], [1, '#3e2c26', 0]),
  },
  ice: {
    residue: g([0, '#8eaec0', 0], [0.4, '#8eaec0', 0], [0.55, '#8eaec0', 0.45], [0.78, '#86a4b6', 0.32], [1, '#8aa6b6', 0]),
    body: g([0, '#d8eef6', 0], [0.2, '#d8eef6', 0.55], [0.3, '#c8e6f2', 0.8], [0.45, '#6a9cba', 0.74], [0.7, '#4a7896', 0.52], [1, '#4a6c82', 0]),
    core: g([0, '#ffffff', 0], [0.1, '#f8feff', 0.95], [0.5, '#d8f2fa', 0.8], [1, '#b5ebf7', 0]),
    flecks: g([0, '#f2fcff', 0], [0.1, '#f2fcff', 1], [0.6, '#b5ebf7', 0.9], [1, '#5ec4e6', 0]),
    drops: g([0, '#d0f0fa', 1], [0.3, '#5ec4e6', 1], [0.8, '#2a6f9c', 0.95], [1, '#2a6f9c', 0]),
    exhale: g([0, '#f8feff', 0.95], [0.3, '#c8e6f2', 0.85], [0.7, '#7aa4bc', 0.5], [1, '#5a7c92', 0]),
    sheath: g([0, '#3a5c74', 0], [0.12, '#3a5c74', 0.3], [0.35, '#3a5c74', 0.55], [0.7, '#36546a', 0.42], [1, '#3a5468', 0]),
  },
  poison: {
    residue: g([0, '#5a6a2e', 0], [0.4, '#5a6a2e', 0], [0.55, '#5a6a2e', 0.55], [0.78, '#56622e', 0.4], [1, '#5a6238', 0]),
    body: g([0, '#d4e888', 0], [0.2, '#c8dc78', 0.55], [0.3, '#b0c858', 0.82], [0.48, '#7a9a34', 0.74], [0.68, '#5a7a24', 0.6], [1, '#4a5a2a', 0]),
    core: g([0, '#fafde0', 0], [0.1, '#f4fac8', 0.95], [0.5, '#d2f060', 0.8], [1, '#a8d040', 0]),
    drops: g([0, '#d2f060', 1], [0.3, '#8cd41f', 1], [0.8, '#3f7a14', 0.95], [1, '#3f7a14', 0]),
    exhale: g([0, '#f4fac8', 0.95], [0.3, '#c2e050', 0.85], [0.7, '#6a8a2a', 0.55], [1, '#4a5a2a', 0]),
  },
  water: {
    residue: g([0, '#9abed6', 0], [0.4, '#9abed6', 0], [0.55, '#9abed6', 0.32], [0.78, '#90b4cc', 0.2], [1, '#90b4cc', 0]),
    body: g([0, '#c8e6f8', 0], [0.2, '#c8e6f8', 0.45], [0.3, '#8abce4', 0.6], [0.5, '#4a84bc', 0.5], [0.75, '#30669c', 0.32], [1, '#3a6a98', 0]),
    core: g([0, '#ffffff', 0], [0.1, '#f4fcff', 0.9], [0.5, '#c8ecfc', 0.75], [1, '#8ed0f7', 0]),
    spray: g([0, '#eefaff', 0], [0.06, '#eefaff', 1], [0.3, '#a8dcf8', 1], [0.7, '#2f8fe6', 0.95], [1, '#1650b0', 0]),
    exhale: g([0, '#f4fcff', 0.9], [0.3, '#b8e2f8', 0.75], [0.7, '#5a98cc', 0.4], [1, '#3a6a98', 0]),
    sheath: g([0, '#285684', 0], [0.12, '#285684', 0.3], [0.35, '#285684', 0.52], [0.7, '#24507a', 0.38], [1, '#2a5070', 0]),
  },
  wind: {
    residue: g([0, '#857f72', 0], [0.4, '#857f72', 0], [0.55, '#857f72', 0.4], [0.78, '#8a857a', 0.25], [1, '#8e8a80', 0]),
    body: g([0, '#c8e4e0', 0], [0.18, '#b8d8d4', 0.32], [0.4, '#7aa29e', 0.28], [0.7, '#5a7a78', 0.18], [1, '#6a8884', 0]),
    core: g([0, '#ffffff', 0], [0.15, '#f6fffd', 0.55], [1, '#cdf1ee', 0]),
    gusts: g([0, '#f6fffd', 0], [0.12, '#e4f8f4', 0.95], [0.5, '#8fd3d4', 0.85], [0.85, '#4a8f94', 0.6], [1, '#3a6e72', 0]),
    debris: g([0, '#7a6a40', 1], [0.5, '#5e5a32', 1], [0.85, '#4a4628', 0.9], [1, '#4a4628', 0]),
    flecks: g([0, '#c8bca0', 0], [0.1, '#b8ac90', 0.9], [0.7, '#a09478', 0.7], [1, '#a09478', 0]),
    exhale: g([0, '#f6fffd', 0.6], [0.4, '#a8d0cc', 0.35], [1, '#7a9894', 0]),
    sheath: g([0, '#3a5e60', 0], [0.12, '#3a5e60', 0.3], [0.35, '#3a5e60', 0.5], [0.7, '#36585a', 0.38], [1, '#3e5a5a', 0]),
  },
};

const INTRO = 0.25;
const LOOP_END = 2.25;
const END = 3.4;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Forward drift of the breath (m/s): slow, so the stream reads as exhaled, not pumped. */
const FWD = 1.5;
/** Billow life: the stream reaches about FWD x LIFE plus its spread. */
const LIFE = 0.92;
/** Billow growth: small and dense at the mouth, about five times wider at the reach. */
const GROW: [number, number][] = [[0, 0.22], [0.3, 0.58], [0.65, 1.0], [1, 1.28]];

type Layer = Omit<Emitter, 'colorOverLifetime'> & { look: string };
const cloud = (order?: number) => ({ mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1, material: 'cloud', ...(order ? { order } : {}) });
const flow = (o: Partial<Layer>) => ({
  phase: 'loop' as const, ...at, loop: true, bursts: [], rotation: [0, 360] as [number, number],
  shape: { type: 'sphere' as const, radius: 0.06 }, velocity: [FWD, 0, 0] as [number, number, number], ...o,
});

// Draw order: residue (smoke, sinking fog) under the stream (-1); the billows and the mouth core in one alpha batch,
// back to front; streaks and drops; additive glow and embers on top.
const emitters: Layer[] = [
  {
    // Residue: born in the stream, hidden until the reach, then lingering behind it: grey-brown smoke rising (fire),
    // sinking frost fog (ice), pooling toxic fog (poison), settling mist (water), a dust haze (wind).
    ...flow({}), id: 'residue', look: 'residue', maxParticles: 30, rate: 11,
    lifetime: [2.2, 2.5], speed: [0.05, 0.15], size: [0.8, 0.95], velocity: [0.42, 0.3, 0],
    noise: { strength: 0.2, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.6], [0.45, 1], [1, 1.5]], render: cloud(-1),
  },
  {
    // Heat haze (fire): one large subtle refraction quad over the near half of the stream.
    id: 'haze', look: 'haze', phase: 'loop', ...at, loop: true, maxParticles: 3, rate: 1.5, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.4, speed: 0, size: 1.9, shape: { type: 'point' }, velocity: [0.6, 0.1, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Body: the bulk of the breath. Small and dense at the mouth, swelling about four times and rolling as it drifts,
    // so the stream fans into a broad wedge and its far end loosens into thin cloud.
    ...flow({}), id: 'body', look: 'body', maxParticles: 96, rate: 84, bursts: [{ time: 0, count: 10 }],
    lifetime: [LIFE - 0.08, LIFE + 0.04], speed: [0.32, 0.56], size: [0.6, 0.7], shape: { type: 'sphere', radius: 0.04 },
    noise: { strength: 0.4, frequency: 1.1, scrollSpeed: 0.6, octaves: 2 },
    sizeOverLifetime: GROW, render: cloud(),
  },
  {
    // Core: dense, brightest breath right at the mouth: the hottest (or coldest) value of the stream.
    ...flow({}), id: 'core', look: 'core', maxParticles: 18, rate: 34, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.3, 0.36], speed: [0.15, 0.3], size: [0.4, 0.46], shape: { type: 'sphere', radius: 0.03 }, velocity: [FWD * 1.05, 0, 0],
    sizeOverLifetime: [[0, 0.45], [0.4, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Intro: the first cough of breath rolls out of the mouth as the stream starts.
    id: 'exhale', look: 'exhale', phase: 'intro', ...at, loop: false, rate: 0, maxParticles: 7, bursts: [{ time: 0.02, count: 6 }],
    lifetime: [0.55, 0.7], speed: [0.3, 0.6], size: [0.5, 0.62], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [1.6, 0.05, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.85], [1, 1.3]], render: cloud(),
  },
  {
    // Gusts (wind): long, curved air streaks, bent by turbulence, thrown along the wedge.
    ...flow({}), id: 'gusts', look: 'gusts', maxParticles: 22, rate: 16, rotation: undefined,
    lifetime: [0.5, 0.62], speed: [0.4, 0.8], size: [0.03, 0.045], velocity: [FWD * 1.4, 0.05, 0],
    noise: { strength: 0.6, frequency: 1.0, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [0.8, 0.9], [1, 0.3]],
    trail: { lifetime: 0.35, width: [[0, 0.2], [0.3, 1], [1, 0.1]], colorOverTrail: g([0, '#ffffff', 1], [0.6, '#ffffff', 0.7], [1, '#ffffff', 0]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flecks (ice snow crystals, wind dust motes): small, light, carried by the breath and drifting down.
    ...flow({}), id: 'flecks', look: 'flecks', maxParticles: 34, rate: 26, rotation: undefined,
    lifetime: [0.6, 0.85], speed: [0.5, 0.9], size: [0.022, 0.035], velocity: [FWD * 1.05, 0.1, 0], gravity: 0.7,
    noise: { strength: 0.7, frequency: 1.8, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Drops (water droplets, acid drips, ice chips): thrown out of the stream, arcing down under gravity and splashing.
    ...flow({}), id: 'drops', look: 'drops', maxParticles: 40, rate: 30, rotation: undefined,
    lifetime: [0.5, 0.72], speed: [0.6, 1.1], size: [0.028, 0.045], velocity: [FWD * 1.3, 0.55, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Spray (water): a dense spray of droplets flung out of the mist, arcing down under gravity and splashing.
    ...flow({}), id: 'spray', look: 'spray', maxParticles: 90, rate: 80, rotation: undefined,
    lifetime: [0.5, 0.7], speed: [0.7, 1.2], size: [0.03, 0.05], velocity: [FWD * 1.3, 0.75, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Debris (wind): leaf bits and grit tumbling through the gust, falling slowly.
    ...flow({}), id: 'debris', look: 'debris', maxParticles: 14, rate: 9, rotation: undefined,
    lifetime: [0.6, 0.8], speed: [0.6, 1.0], size: [0.035, 0.05], velocity: [FWD * 1.25, 0.4, 0], gravity: 2.2,
    noise: { strength: 1.0, frequency: 1.5, scrollSpeed: 1, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.02, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Glow (fire): the white-hot throat, additive, kept small so the billows carry the shape.
    ...flow({}), id: 'glow', look: 'glow', maxParticles: 14, rate: 26, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.26, 0.32], speed: [0.02, 0.08], size: [0.2, 0.24], shape: { type: 'point' }, velocity: [FWD * 1.2, 0, 0],
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.1]], rotation: undefined,
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'additive', intensity: 0.9, order: 1 },
  },
  {
    // Embers (fire): short hot streaks blown out along the wedge, riding the heat up and cooling.
    ...flow({}), id: 'embers', look: 'embers', maxParticles: 30, rate: 22, rotation: undefined,
    lifetime: [0.5, 0.75], speed: [0.6, 1.1], size: [0.02, 0.035], velocity: [FWD * 1.3, 0.3, 0], gravity: -0.8,
    noise: { strength: 0.9, frequency: 2, scrollSpeed: 1, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
  // Fire's flame and throat jet go last, so the other elements' layers keep their spawn order.
  {
    // Flame (fire): velocity-stretched tongues that leave the mouth thin and hot, spread inside a forward wedge, swell
    // and cool to deep red and soot as they travel, so the far end thins out instead of piling into a lump.
    ...flow({}), id: 'flame', look: 'flame', maxParticles: 80, rate: 72, bursts: [{ time: 0, count: 8 }], rotation: undefined,
    lifetime: [LIFE - 0.06, LIFE + 0.06], speed: [0.5, 0.95], size: [0.44, 0.54], shape: { type: 'sphere', radius: 0.03 },
    velocity: [FWD * 1.15, 0.12, 0], noise: { strength: 0.25, frequency: 1.0, scrollSpeed: 0.6, octaves: 2 },
    sizeOverLifetime: [[0, 0.2], [0.3, 0.7], [0.7, 1.25], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // Tongue (fire): the white-hot jet right at the mouth, stretched along the stream: the brightest value.
    ...flow({}), id: 'tongue', look: 'tongue', maxParticles: 16, rate: 40, bursts: [{ time: 0, count: 3 }], rotation: undefined,
    lifetime: [0.24, 0.3], speed: [0.02, 0.06], size: [0.22, 0.26], shape: { type: 'point' }, velocity: [FWD * 1.3, 0, 0],
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.2]],
    render: { mode: 'stretched', stretch: 0.22, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  // Sheath goes last, so the other layers keep their spawn order.
  {
    // Sheath (ice, water, wind): a darker, lower-value veil just behind the pale body, a little wider than it, so the
    // vapour keeps a darker edge and its silhouette on a light ground while the body stays pale.
    ...flow({}), id: 'sheath', look: 'sheath', maxParticles: 60, rate: 52, bursts: [{ time: 0, count: 6 }],
    lifetime: [LIFE - 0.08, LIFE + 0.04], speed: [0.32, 0.56], size: [0.72, 0.84], shape: { type: 'sphere', radius: 0.04 },
    noise: { strength: 0.4, frequency: 1.1, scrollSpeed: 0.6, octaves: 2 },
    sizeOverLifetime: GROW, render: cloud(-1),
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, LOOKS[el][e.look] ?? HIDDEN]));
const ELEMENTS = Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }]));

export default defineEffect({
  id: 'cone/breath',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: ELEMENTS,
  materials: {
    // Soft billow: warped, noise-eroded edges that break up as it ages; depth-faded.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.035, scale: 0.6, scroll: [0.1, 0.12] },
      { node: 'noise', scale: 0.45, scroll: [0.05, 0.08], octaves: 2, seed: 7 },
      { node: 'dissolve', from: 0, to: 0.2, edge: 0.03, edgeColor: '#5a5450' },
      { node: 'soft', distance: 0.4 },
    ] },
    soft: { nodes: [{ node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0.3, 0.4], source: 'noise' }] },
  },
  emitters: emitters.map(({ look: _look, ...e }) => ({ ...e, colorOverLifetime: LOOKS.fire[_look] ?? HIDDEN }) as Emitter),
  lights: [
    { id: 'kindle', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 2.2]], range: 4 },
    { id: 'breath', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2.2], [0.2, 1.9], [0.4, 2.4], [0.6, 2], [0.8, 2.3], [1, 2.2]], range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.2], [0.5, 0.6], [1, 0]], range: 4 },
  ],
});
