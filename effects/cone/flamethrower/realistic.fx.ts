// cone/flamethrower, realistic (fire, ice, poison, water, wind): a pressurised jet from a nozzle. Intro: the valve
// opens with a short flare at the nozzle and the first slug of jet shoots out; loop: a tight, fast rod of velocity-
// stretched tongues (a white-hot needle core inside it) runs almost straight from the nozzle and only blooms at the far
// end, where it breaks up into a burst of turbulent billows that cool and roll; a small flickering flare holds at the
// nozzle. Where cone/breath is broad and slow from the mouth, this is narrow and fast until the reach. Each element is
// its own matter, not recoloured fire:
// - fire: blackbody tongues (white-yellow core, orange, deep red), a sooty bloom, burning fuel drops falling out of the
//   jet, embers, thick dark smoke rolling up off the reach, a heat-haze quad along the jet;
// - ice: a cryogenic jet (white vapour core, blue-grey body), a cold vapour bloom that sinks, ice chips falling;
// - poison: a jet of acid (yellow-green core, olive mist bloom), acid drips falling, a low toxic fog at the reach;
// - water: a pressure-washer stream (white water rod), a spray bloom at the reach, heavy droplets arcing down and
//   splashing, a fine mist;
// - wind: an air-cannon jet, almost clear, with tight streak lines and a dust burst at the reach.
// A layer that belongs to another element is fully transparent. Outro: the valve shuts: the last slug flies on and
// blooms, and the residue lingers. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'fire' | 'ice' | 'poison' | 'water' | 'wind';
const ELS: El[] = ['fire', 'ice', 'poison', 'water', 'wind'];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

// Fire: taxonomy/element.yaml fire ramp_realistic (dark to light); the others start from their element ramps.
const F = ['#120604', '#6a1c0a', '#d2501a', '#f2a040', '#ffe6b0'] as const;

/** Bloom gradient: hidden while the billow rides inside the jet, then shown from about 55 % of its life. */
const bloom = (k: [color: string, a: number][]): Gradient =>
  g([0, k[0]![0], 0], [0.52, k[0]![0], 0], [0.62, k[0]![0], k[0]![1]], [0.76, k[1]![0], k[1]![1]], [0.9, k[2]![0], k[2]![1]], [1, k[2]![0], 0]);
/** Residue gradient: hidden until the reach, then lingering. */
const linger = (c: [string, string], a: number): Gradient =>
  g([0, c[0], 0], [0.36, c[0], 0], [0.48, c[0], a], [0.78, c[1], a * 0.7], [1, c[1], 0]);

const LOOKS: Record<El, Record<string, Gradient>> = {
  fire: {
    residue: linger(['#3a322e', '#4a4440'], 0.62),
    haze: g([0, '#ffffff', 0], [0.3, '#ffffff', 0.8], [0.7, '#ffffff', 0.6], [1, '#ffffff', 0]),
    bloom: bloom([['#f0a048', 0.72], ['#c25a1e', 0.62], ['#4a2e24', 0.32]]),
    jet: g([0, '#fff2d0', 0], [0.06, '#fff2d0', 0.9], [0.35, F[3], 0.9], [0.65, '#e06a22', 0.8], [0.9, F[1], 0.5], [1, F[1], 0]),
    drops: g([0, '#ffe0a0', 1], [0.3, F[3], 1], [0.7, F[2], 0.9], [1, F[1], 0]),
    needle: g([0, '#ffffff', 0], [0.08, '#fff8e8', 1], [0.6, '#ffe6b0', 0.9], [1, F[3], 0]),
    flare: g([0, '#fff6e0', 0.8], [0.4, '#ffd88a', 0.6], [1, F[3], 0]),
    embers: g([0, '#fff2c8', 0], [0.08, '#fff2c8', 1], [0.35, '#ffb23a', 1], [0.75, '#d2501a', 0.85], [1, '#6a1c0a', 0]),
  },
  ice: {
    residue: linger(['#8eaec0', '#86a4b6'], 0.45),
    bloom: bloom([['#a8cce0', 0.85], ['#5288aa', 0.78], ['#3e6684', 0.45]]),
    jet: g([0, '#f8feff', 0], [0.06, '#f8feff', 0.9], [0.35, '#c8e6f2', 0.88], [0.65, '#7aaac6', 0.75], [1, '#4f7a96', 0]),
    drops: g([0, '#d0f0fa', 1], [0.3, '#5ec4e6', 1], [0.8, '#2a6f9c', 0.95], [1, '#2a6f9c', 0]),
    needle: g([0, '#ffffff', 0], [0.08, '#ffffff', 1], [0.6, '#e6f8fd', 0.9], [1, '#b5ebf7', 0]),
    flare: g([0, '#ffffff', 0.9], [0.4, '#d8f2fa', 0.7], [1, '#b5ebf7', 0]),
    sheath: bloom([['#3a5e78', 0.5], ['#30526c', 0.5], ['#2e4a60', 0.3]]),
    rod: g([0, '#3a5e78', 0], [0.1, '#3a5e78', 0.4], [0.5, '#34586e', 0.5], [0.85, '#2e4a60', 0.35], [1, '#2e4a60', 0]),
  },
  poison: {
    residue: linger(['#5a6a2e', '#56622e'], 0.5),
    bloom: bloom([['#b8d060', 0.75], ['#7a9a34', 0.72], ['#4e5e2a', 0.4]]),
    jet: g([0, '#f4fac8', 0], [0.06, '#f0f8b8', 0.9], [0.35, '#c4dc5a', 0.88], [0.65, '#86a830', 0.78], [1, '#4e6a22', 0]),
    drops: g([0, '#d2f060', 1], [0.3, '#8cd41f', 1], [0.8, '#3f7a14', 0.95], [1, '#3f7a14', 0]),
    needle: g([0, '#fafde0', 0], [0.08, '#fafde0', 1], [0.6, '#e4f49a', 0.9], [1, '#c2e050', 0]),
    flare: g([0, '#fafde0', 0.9], [0.4, '#e4f49a', 0.7], [1, '#c2e050', 0]),
  },
  water: {
    residue: linger(['#9abed6', '#90b4cc'], 0.3),
    bloom: bloom([['#a8d0ee', 0.82], ['#4482bc', 0.72], ['#2e5e90', 0.42]]),
    jet: g([0, '#f4fcff', 0], [0.06, '#f4fcff', 0.92], [0.35, '#c8ecfc', 0.9], [0.65, '#6aa8d8', 0.8], [1, '#2f6aa6', 0]),
    drops: g([0, '#eefaff', 1], [0.25, '#a8dcf8', 1], [0.7, '#2f8fe6', 0.95], [1, '#1650b0', 0]),
    needle: g([0, '#ffffff', 0], [0.08, '#ffffff', 1], [0.6, '#eefaff', 0.9], [1, '#8ed0f7', 0]),
    flare: g([0, '#ffffff', 0.85], [0.4, '#d8f0fc', 0.6], [1, '#8ed0f7', 0]),
    sheath: bloom([['#2a5682', 0.7], ['#244e78', 0.66], ['#22466a', 0.4]]),
    rod: g([0, '#2a5682', 0], [0.1, '#2a5682', 0.48], [0.5, '#244e78', 0.58], [0.85, '#22466a', 0.35], [1, '#22466a', 0]),
  },
  wind: {
    residue: linger(['#857f72', '#8a857a'], 0.42),
    bloom: bloom([['#a8bcb4', 0.58], ['#6a7a70', 0.52], ['#5e5e52', 0.32]]),
    jet: g([0, '#f6fffd', 0], [0.06, '#e8f8f4', 0.55], [0.4, '#a8d8d6', 0.45], [0.75, '#5a9a9e', 0.35], [1, '#3a6e72', 0]),
    drops: g([0, '#8a7a56', 1], [0.5, '#6a5e40', 1], [0.85, '#4a4630', 0.9], [1, '#4a4630', 0]),
    needle: g([0, '#ffffff', 0], [0.08, '#f6fffd', 0.85], [0.6, '#cdf1ee', 0.6], [1, '#8fd3d4', 0]),
    flare: g([0, '#f6fffd', 0.6], [0.4, '#cdf1ee', 0.4], [1, '#8fd3d4', 0]),
    sheath: bloom([['#3a5e60', 0.45], ['#36585a', 0.42], ['#3e5a5a', 0.26]]),
    rod: g([0, '#3a5e60', 0], [0.1, '#3a5e60', 0.32], [0.5, '#36585a', 0.42], [0.85, '#3e5a5a', 0.3], [1, '#3e5a5a', 0]),
    gusts: g([0, '#f6fffd', 0], [0.1, '#dcf4f0', 0.9], [0.5, '#7fbcbe', 0.85], [0.85, '#3e7a7e', 0.6], [1, '#3a6e72', 0]),
  },
};

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 3.3;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Jet speed (m/s) and life: fast and short, the jet reaches about JET x LIFE. */
const JET = 5.0;
const LIFE = 0.36;

type Layer = Omit<Emitter, 'colorOverLifetime'> & { look: string };
const cloud = (order?: number) => ({ mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1, material: 'cloud', ...(order ? { order } : {}) });
const flow = (o: Partial<Layer>) => ({
  phase: 'loop' as const, ...at, loop: true, bursts: [], rotation: [0, 360] as [number, number],
  shape: { type: 'sphere' as const, radius: 0.02 }, velocity: [JET, 0, 0] as [number, number, number], ...o,
});

// Draw order: residue and haze under the jet (-1); bloom billows, then the jet tongues and drops (alpha, back to
// front); needle core, nozzle flare and embers additive on top (1).
const emitters: Layer[] = [
  {
    // Residue: born in the jet, hidden until the reach, then rolling up (smoke) or sinking (vapour) and lingering.
    ...flow({}), id: 'residue', look: 'residue', maxParticles: 30, rate: 12,
    lifetime: [2.2, 2.5], speed: [0.1, 0.25], size: [0.7, 0.88], velocity: [0.55, 0.42, 0],
    noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.55]], render: cloud(-1),
  },
  {
    // Heat haze (fire): one long subtle refraction quad over the jet.
    id: 'haze', look: 'haze', phase: 'loop', ...at, loop: true, maxParticles: 3, rate: 1.5, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.4, speed: 0, size: 1.6, shape: { type: 'point' }, velocity: [0.9, 0.05, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Bloom: billows that ride hidden inside the jet and burst into view only at the far end, spreading and rolling.
    ...flow({}), id: 'bloom', look: 'bloom', maxParticles: 64, rate: 100, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.5, 0.56], speed: [0.35, 0.65], size: [0.75, 0.9], velocity: [JET * 0.5, 0.12, 0],
    noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.7, octaves: 2 },
    sizeOverLifetime: [[0, 0.3], [0.55, 0.62], [0.75, 0.95], [1, 1.15]], render: cloud(),
  },
  {
    // Jet: the pressurised rod: velocity-stretched tongues, thin at the nozzle and thickening down the jet, almost no
    // spread until the reach.
    ...flow({}), id: 'jet', look: 'jet', maxParticles: 60, rate: 140, bursts: [{ time: 0, count: 6 }], rotation: undefined,
    lifetime: [LIFE - 0.03, LIFE + 0.03], speed: [0.15, 0.45], size: [0.26, 0.32],
    sizeOverLifetime: [[0, 0.3], [0.45, 0.75], [0.8, 1.2], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'tongue' },
  },
  {
    // Gusts (wind): tight, fast air streaks along the jet that fan out a little at the reach.
    ...flow({}), id: 'gusts', look: 'gusts', maxParticles: 24, rate: 44, rotation: undefined,
    lifetime: [0.3, 0.36], speed: [0.2, 0.5], size: [0.022, 0.032], velocity: [JET * 1.05, 0, 0],
    noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.6, octaves: 1 },
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Drops: burning fuel, ice chips, acid or water falling out of the jet near the reach, arcing down and splashing.
    ...flow({}), id: 'drops', look: 'drops', maxParticles: 44, rate: 40, rotation: undefined,
    lifetime: [0.5, 0.7], speed: [0.3, 0.7], size: [0.03, 0.045], velocity: [JET * 0.45, 0.3, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Needle: the brightest part, a hot (or cold) pressurised core in the first half of the jet.
    ...flow({}), id: 'needle', look: 'needle', maxParticles: 30, rate: 110, bursts: [{ time: 0, count: 3 }], rotation: undefined,
    lifetime: [0.16, 0.2], speed: [0, 0.08], size: [0.07, 0.09], shape: { type: 'point' }, velocity: [JET * 1.05, 0, 0],
    sizeOverLifetime: [[0, 0.35], [0.4, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  },
  {
    // Nozzle flare: a small flickering flare at the nozzle, stretched along the jet.
    ...flow({}), id: 'flare', look: 'flare', maxParticles: 8, rate: 40, rotation: undefined,
    lifetime: [0.06, 0.1], speed: [0, 0.05], size: [0.1, 0.16], shape: { type: 'point' }, velocity: [1.6, 0, 0],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 1.3, order: 1 },
  },
  {
    // Intro: the valve opens with a flare a little bigger than the loop's.
    id: 'ignite', look: 'flare', phase: 'intro', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1,
    bursts: [{ time: 0, count: 1 }], lifetime: 0.14, size: 0.4, shape: { type: 'point' }, velocity: [1.5, 0, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.15, texture: 'soft_circle', blend: 'additive', intensity: 1.5, order: 1 },
  },
  {
    // Embers (fire): sparks thrown out of the bloom, riding the heat up and cooling.
    ...flow({}), id: 'embers', look: 'embers', maxParticles: 30, rate: 26, rotation: undefined,
    lifetime: [0.6, 0.85], speed: [0.8, 1.6], size: [0.02, 0.035], velocity: [JET * 0.5, 0.5, 0], gravity: -0.8,
    noise: { strength: 0.9, frequency: 2, scrollSpeed: 1, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
  // Sheaths go last, so the other layers keep their spawn order.
  {
    // Bloom sheath (ice, water, wind): a darker, lower-value veil just behind the pale bloom, a little wider than it,
    // so the vapour keeps a darker edge and its silhouette on a light ground while the bloom stays pale.
    ...flow({}), id: 'bloom_sheath', look: 'sheath', maxParticles: 48, rate: 70, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.5, 0.56], speed: [0.35, 0.65], size: [0.88, 1.02], velocity: [JET * 0.5, 0.12, 0],
    noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.7, octaves: 2 },
    sizeOverLifetime: [[0, 0.3], [0.55, 0.62], [0.75, 0.95], [1, 1.15]], render: cloud(-1),
  },
  {
    // Rod sheath (ice, water, wind): a darker, wider tongue under the pale jet, so the rod keeps its line on light.
    ...flow({}), id: 'rod_sheath', look: 'rod', maxParticles: 44, rate: 100, bursts: [{ time: 0, count: 4 }], rotation: undefined,
    lifetime: [LIFE - 0.03, LIFE + 0.03], speed: [0.15, 0.45], size: [0.34, 0.4],
    sizeOverLifetime: [[0, 0.3], [0.45, 0.75], [0.8, 1.2], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'tongue', order: -1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, LOOKS[el][e.look] ?? HIDDEN]));
const ELEMENTS = Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }]));

export default defineEffect({
  id: 'cone/flamethrower',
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
      { node: 'distortion', strength: 0.05, scale: 0.6, scroll: [0.1, 0.12] },
      { node: 'noise', scale: 0.45, scroll: [0.05, 0.08], octaves: 2, seed: 9 },
      { node: 'dissolve', from: 0, to: 0.2, edge: 0.03, edgeColor: '#5a5450' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Tongue: ragged, flickering edges along the stretched jet sprites.
    tongue: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.6, scroll: [1.2, 0] },
      { node: 'soft', distance: 0.2 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0.6, 0.3], source: 'noise' }] },
  },
  emitters: emitters.map(({ look, ...e }) => ({ ...e, colorOverLifetime: LOOKS.fire[look] ?? HIDDEN }) as Emitter),
  lights: [
    { id: 'ignite', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.3, 3], [1, 2.6]], range: 4.5 },
    { id: 'jet', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2.6], [0.15, 2.2], [0.3, 2.8], [0.5, 2.3], [0.7, 2.9], [0.85, 2.4], [1, 2.6]], range: 4.5 },
    { id: 'cutoff', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.6], [0.3, 0.8], [1, 0]], range: 4.5 },
  ],
});
