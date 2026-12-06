// cone/breath, realistic (fire, ice, poison, water, wind): a creature's exhalation, built on the generated sideways
// stream loop (Kandinsky 6 Lite video -> 8x8 flipbook, textures/flipbooks/k6lite/flame_stream_r6_s801.png: a turbulent
// stream that flows from the cell's left edge to a torn tip on the right, kept white; every frame plays, slowed down,
// from a random start). Each breath tongue is one stream sprite stretched along its flight (head = the torn tip, its
// thick root trailing back towards the mouth). Unlike the flamethrower's tight, fast jet, the breath is a broad, slow
// exhale: tongues leave the mouth small, fan out inside a wide wedge and swell about five times as they drift, so the
// stream widens and seems to slow as it spreads; a slower outer plume of broader tongues fans wider still and loosens
// into cloud at the far end. The colour comes from the material: the clip's brightness picks the element's ramp (the
// atlas is never tinted). A short-lived hot core sits at the mouth and cools along the stream.
// - fire: blackbody breath (white-yellow at the mouth, orange, deep red), embers riding the heat up, grey-brown soot
//   rolling up off the reach, a heat-haze quad;
// - ice: a frost vapour exhale (white at the mouth, blue-grey body) carrying ice crystals that drift down;
// - poison: a toxic mist exhale (yellow-green core, olive body) with acid droplets falling out of it;
// - water: a spray exhale (white core, blue body) with spray droplets arcing down and bouncing;
// - wind: an almost clear gust with curved streaks, dust motes and grit carried.
// A layer that belongs to another element is fully transparent. Outro: the stream stops; the last tongues drift on and
// fade. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type El = 'fire' | 'ice' | 'poison' | 'water' | 'wind';
const ELS: El[] = ['fire', 'ice', 'poison', 'water', 'wind'];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** White gradient (atlas layers keep a white tint) from [t, alpha] keys. */
const w = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HIDDEN: Gradient = w([0, 0], [1, 0]);
/** Luma ramp: [luma, colour] keys, dark to light. */
const ramp = (...keys: [t: number, color: string][]): Gradient => keys.map(([t, color]) => ({ t, color, a: 1 }));

const STREAM = { file: 'textures/flipbooks/k6lite/flame_stream_r6_s801.png' } as const;
const SMOKE = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
/** The stream loop: all 64 frames, slowed to a lazy roll; each tongue from a random frame (a loop: any start is seamless). */
const STREAM_SHEET = { cols: 8, rows: 8, mode: 'fps' as const, fps: 18, startFrame: [0, 63] as [number, number] };
/** One-shot atlas: every frame once over the particle's life. */
const ONCE = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };
/** Soot: a neutral grey-brown ramp (smoke darker and less saturated than the breath). */
const SOOT = ramp([0, '#181513'], [0.3, '#2a2522'], [0.6, '#3e3833'], [1, '#625a52']);

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 3.4;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Forward drift of the breath (m/s) and tongue life: slow, so it reads as exhaled, not pumped. */
const FWD = 2.0;
const LIFE = 0.72;
/** Alpha of the atlas layers per element (white tint; wind is an almost clear gust). */
const A: Record<El, number> = { fire: 1, ice: 0.92, poison: 0.92, water: 0.9, wind: 0.62 };

type Layer = Omit<Emitter, 'colorOverLifetime'> & { looks: Partial<Record<El, Gradient>> };
const only = (els: El[], gr: (el: El) => Gradient): Partial<Record<El, Gradient>> => Object.fromEntries(els.map((el) => [el, gr(el)]));
const flow = (o: Partial<Layer>) => ({
  phase: 'loop' as const, ...at, loop: true, bursts: [], shape: { type: 'sphere' as const, radius: 0.04 }, ...o,
});
/** A stream tongue: stretched along its flight with no extra stretch, so the quad is square and the clip keeps its
 * own proportions. */
const tongue = (material: string, order?: number) => ({
  mode: 'stretched' as const, stretch: 0, texture: STREAM, blend: 'alpha' as const, intensity: 1, material, ...(order ? { order } : {}),
});

const emitters: Layer[] = [
  {
    // Soot (fire, spawned where the carrier dies at the reach): grey-brown smoke rolling up off the far end.
    sub: true, id: 'residue', ...at, loop: false, rate: 0, maxParticles: 20, bursts: [{ time: 0, count: 1 }],
    lifetime: [1.8, 2.1], speed: [0.05, 0.15], size: [0.65, 0.75], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    velocity: [-0.08, 0.3, 0], sizeOverLifetime: [[0, 0.6], [0.5, 1.05], [1, 1.3]], textureSheet: ONCE,
    looks: { fire: w([0, 0], [0.2, 0.55], [0.7, 0.38], [1, 0]) },
    render: { mode: 'billboard', texture: SMOKE, blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
  },
  {
    // Carrier: an unseen slug drifting to the reach; where it dies it spawns the soot.
    ...flow({}), id: 'carrier', maxParticles: 8, rate: 3, lifetime: [0.7, 0.8], speed: [0, 0.2], size: 0.05,
    velocity: [FWD * 0.85, 0.15, 0], looks: {},
    subEmitters: [{ trigger: 'death', emitter: 'residue' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Heat haze (fire): one large subtle refraction quad over the near half of the stream.
    id: 'haze', phase: 'loop', ...at, loop: true, maxParticles: 3, rate: 1.5, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.4, speed: 0, size: 1.7, shape: { type: 'point' }, velocity: [0.6, 0.1, 0],
    looks: { fire: g([0, '#ffffff', 0], [0.3, '#ffffff', 0.8], [0.7, '#ffffff', 0.6], [1, '#ffffff', 0]) },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Plume: the outer, slower envelope of the exhale: broad stream tongues fanned wider than the body, swelling to
    // a loose cloud at the far end, so the wedge widens and the breath seems to slow as it spreads.
    ...flow({}), id: 'plume', maxParticles: 44, rate: 34, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.9, 1.05], speed: [0.3, 0.7], size: [1.45, 1.65],
    shape: { type: 'cone', angle: 24, radius: 0.05 }, velocity: [FWD * 0.7, 0.06, 0],
    sizeOverLifetime: [[0, 0.15], [0.35, 0.55], [0.7, 0.9], [1, 1.1]], textureSheet: STREAM_SHEET,
    looks: only(ELS, (el) => w([0, 0], [0.2, 0.5 * A[el]], [0.6, 0.42 * A[el]], [1, 0])),
    render: tongue('stream', -1),
  },
  {
    // Breath body: stream tongues that leave the mouth small, fan out inside a wide wedge and swell as they drift, so
    // the exhale widens and seems to slow down as it spreads.
    ...flow({}), id: 'stream', maxParticles: 70, rate: 72, bursts: [{ time: 0, count: 6 }],
    lifetime: [LIFE - 0.06, LIFE + 0.06], speed: [0.3, 0.9], size: [1.15, 1.3],
    shape: { type: 'cone', angle: 16, radius: 0.04 }, velocity: [FWD, 0.05, 0],
    sizeOverLifetime: [[0, 0.18], [0.35, 0.6], [0.7, 0.95], [1, 1.15]], textureSheet: STREAM_SHEET,
    looks: only(ELS, (el) => w([0, 0], [0.1, 0.85 * A[el]], [0.6, 0.65 * A[el]], [1, 0])),
    render: tongue('stream'),
  },
  {
    // Intro: the first cough of breath rolls out of the mouth as the stream starts.
    id: 'cough', phase: 'intro', ...at, loop: false, rate: 0, maxParticles: 8, bursts: [{ time: 0.02, count: 6 }],
    lifetime: [0.5, 0.6], speed: [0.3, 0.7], size: [0.75, 0.85], shape: { type: 'cone', angle: 14, radius: 0.04 },
    velocity: [FWD, 0.05, 0], sizeOverLifetime: [[0, 0.2], [0.4, 0.65], [1, 1]], textureSheet: STREAM_SHEET,
    looks: only(ELS, (el) => w([0, 0], [0.1, 0.85 * A[el]], [0.6, 0.6 * A[el]], [1, 0])),
    render: tongue('stream'),
  },
  {
    // Gusts (wind): long, curved air streaks, bent by turbulence, thrown along the wedge.
    ...flow({}), id: 'gusts', maxParticles: 26, rate: 20,
    lifetime: [0.5, 0.6], speed: [0.3, 0.6], size: [0.035, 0.05], velocity: [FWD * 0.95, 0.05, 0],
    noise: { strength: 0.6, frequency: 1.0, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [0.8, 0.9], [1, 0.3]],
    trail: { lifetime: 0.35, width: [[0, 0.2], [0.3, 1], [1, 0.1]], colorOverTrail: g([0, '#ffffff', 1], [0.6, '#ffffff', 0.7], [1, '#ffffff', 0]), minVertexDistance: 0 },
    looks: { wind: g([0, '#cdf1ee', 0], [0.12, '#8fd3d4', 0.95], [0.5, '#4a8f94', 0.9], [0.85, '#2e5e62', 0.65], [1, '#2e5e62', 0]) },
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flecks (ice crystals, wind dust motes): small, light, carried by the breath and drifting down.
    ...flow({}), id: 'flecks', maxParticles: 40, rate: 32,
    lifetime: [0.7, 0.9], speed: [0.4, 0.8], size: [0.024, 0.036], velocity: [FWD * 0.75, 0.1, 0], gravity: 0.8,
    shape: { type: 'cone', angle: 18, radius: 0.05 }, noise: { strength: 0.7, frequency: 1.8, scrollSpeed: 0.8, octaves: 2 },
    looks: {
      ice: g([0, '#f2fcff', 0], [0.1, '#f2fcff', 1], [0.6, '#8ed8f0', 0.95], [1, '#2a6f9c', 0]),
      wind: g([0, '#c8bca0', 0], [0.1, '#a09070', 0.9], [0.7, '#7a6a50', 0.75], [1, '#7a6a50', 0]),
    },
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Drops (acid droplets, spray droplets, ice chips, grit): thrown out of the breath, arcing down under gravity
    // and bouncing once on the ground.
    ...flow({}), id: 'drops', maxParticles: 60, rate: 50,
    lifetime: [0.55, 0.75], speed: [0.6, 1.1], size: [0.026, 0.042], velocity: [FWD * 0.9, 0.5, 0], gravity: 6.5,
    shape: { type: 'cone', angle: 18, radius: 0.05 }, collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.6 },
    looks: {
      ice: g([0, '#d0f0fa', 1], [0.3, '#5ec4e6', 1], [0.8, '#2a6f9c', 0.95], [1, '#2a6f9c', 0]),
      poison: g([0, '#d2f060', 1], [0.3, '#8cd41f', 1], [0.8, '#3f7a14', 0.95], [1, '#3f7a14', 0]),
      water: g([0, '#eefaff', 1], [0.25, '#a8dcf8', 1], [0.7, '#2f8fe6', 0.95], [1, '#1650b0', 0]),
      wind: g([0, '#7a6a40', 1], [0.5, '#5e5a32', 1], [0.85, '#4a4628', 0.9], [1, '#4a4628', 0]),
    },
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: short, young tongues at the mouth: the brightest value of the breath, cooling into the body.
    ...flow({}), id: 'core', maxParticles: 18, rate: 40, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.22, 0.28], speed: [0.05, 0.25], size: [0.5, 0.58], velocity: [FWD * 1.1, 0.02, 0],
    shape: { type: 'cone', angle: 8, radius: 0.03 }, sizeOverLifetime: [[0, 0.3], [0.5, 0.7], [1, 1]], textureSheet: STREAM_SHEET,
    looks: only(ELS, (el) => w([0, 0], [0.12, 0.75 * A[el]], [0.6, 0.5 * A[el]], [1, 0])),
    render: { ...tongue('stream', 1), blend: 'additive' as const, intensity: 1.2 },
  },
  {
    // Embers (fire): short hot streaks blown out along the wedge, riding the heat up and cooling.
    ...flow({}), id: 'embers', maxParticles: 30, rate: 22,
    lifetime: [0.45, 0.6], speed: [0.4, 0.8], size: [0.02, 0.035], velocity: [FWD * 0.65, 0.35, 0], gravity: -0.8,
    shape: { type: 'cone', angle: 20, radius: 0.05 }, noise: { strength: 0.9, frequency: 2, scrollSpeed: 1, octaves: 2 },
    looks: { fire: g([0, '#fff2c8', 0], [0.08, '#fff2c8', 1], [0.35, '#ffb23a', 1], [0.75, '#d2501a', 0.85], [1, '#6a1c0a', 0]) },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, e.looks[el] ?? HIDDEN]));
const ELEMENTS = Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }]));

/** Atlas material: the clip's brightness picks the ramp; soft edges against geometry. */
const clip = (gr: Gradient | 'element', soft: number): MaterialStack => ({
  nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: gr }, { node: 'soft', distance: soft }],
});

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
    // The stream: the clip's brightness picks the element's ramp (dark edge, body, hot core).
    stream: clip('element', 0.25),
    soot: clip(SOOT, 0.4),
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0.3, 0.4], source: 'noise' }] },
  },
  emitters: emitters.map(({ looks, ...e }) => ({ ...e, colorOverLifetime: looks.fire ?? HIDDEN }) as Emitter),
  lights: [
    { id: 'kindle', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 1.2]], range: 2.4 },
    { id: 'breath', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1.2], [0.2, 1.05], [0.4, 1.3], [0.6, 1.1], [0.8, 1.25], [1, 1.2]], range: 2.4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.2], [0.5, 0.35], [1, 0]], range: 2.4 },
  ],
});
