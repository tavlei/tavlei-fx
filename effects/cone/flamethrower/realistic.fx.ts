// cone/flamethrower, realistic (fire, ice, poison, water, wind): a pressurised jet from a nozzle, built on the generated
// sideways stream loop (Kandinsky 6 Lite video -> 8x8 flipbook, textures/flipbooks/k6lite/flame_stream_r6_s801.png:
// a turbulent stream that flows from the cell's left edge to a torn tip on the right, kept white; every frame plays at
// the clip's own fps from a random start). Each jet tongue is one stream sprite stretched along its velocity (head =
// the torn tip, its thick root trailing back towards the nozzle); tongues leave the nozzle small and fast and swell as
// they fly, so the jet is tight at the nozzle and only opens up at the reach. The colour comes from the material: the
// clip's brightness picks the element's ramp (the atlas is never tinted). A short-lived hot core (white-hot for fire)
// sits in the first third of the jet and cools along it; where the tongues die, a carrier spawns the bloom (the burst
// atlas for fire, the smoke atlas for vapour, mist and spray) and the residue (smoke atlas), so the jet blooms only at
// its far end. Where cone/breath is broad and slow from the mouth, this is narrow and fast until the reach.
// - fire: blackbody tongues (white-yellow core, orange, deep red), a sooty fire bloom, burning fuel drops, embers,
//   grey-brown smoke rolling up off the reach, a heat-haze quad;
// - ice: a cryogenic vapour jet (white core, blue-grey body) with ice crystals thrown out, cold vapour that sinks;
// - poison: a toxic mist jet (yellow-green core, olive body) with acid droplets, a low toxic fog at the reach;
// - water: a pressure-washer spray jet (white core, blue body) with spray droplets arcing down, a fine mist;
// - wind: an almost clear air jet with tight streak lines, grit carried and a dust burst at the reach.
// A layer that belongs to another element is fully transparent. Forward is local +X (aimed at `to`). Numbers are art,
// tuned by eye on the renders; none is a target.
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
const BURST = { file: 'textures/flipbooks/k6lite/fire_burst_r6_s801.png' } as const;
const SMOKE = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
/** The stream loop: 64 frames at its own fps, each tongue from a random frame (a loop, so any start is seamless). */
const STREAM_SHEET = { cols: 8, rows: 8, mode: 'fps' as const, fps: 29, startFrame: [0, 63] as [number, number] };
/** One-shot atlases: every frame once over the particle's life. */
const ONCE = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

/** Soot and residue: a neutral grey-brown ramp (smoke is darker and less saturated than the jet). */
const SOOT = ramp([0, '#1c1814'], [0.3, '#2e2824'], [0.6, '#463e38'], [1, '#6a6058']);
/** Per element: the luma ramp of the jet body (dark edge, body, hot core), each with a clear value range. Fire is a
 * blackbody: deep red edges, orange body, white-yellow core. */
const BODY: Record<El, Gradient> = {
  fire: ramp([0, '#2e1610'], [0.14, '#5a1c0e'], [0.28, '#9a2e10'], [0.42, '#d0561a'], [0.56, '#ee8a2e'], [0.7, '#fbbe5e'], [0.84, '#ffe8b4'], [1, '#fffaf0']),
  ice: ramp([0, '#1a3044'], [0.25, '#2e5a7a'], [0.5, '#6c9ec0'], [0.7, '#b8dcee'], [0.85, '#e6f6fc'], [1, '#fbfeff']),
  poison: ramp([0, '#1e2810'], [0.25, '#3c521a'], [0.5, '#76962e'], [0.7, '#b6d064'], [0.85, '#e2f0a8'], [1, '#f8fce6']),
  water: ramp([0, '#102844'], [0.25, '#23508a'], [0.5, '#4e8ec8'], [0.7, '#9ccaee'], [0.85, '#dcf0fc'], [1, '#f8fcff']),
  wind: ramp([0, '#34342c'], [0.3, '#5c5e52'], [0.55, '#8e9488'], [0.75, '#c2c8be'], [1, '#f0f4ee']),
};
/** Hot core (additive): only the brightest part of the stream adds light, near white. */
const CORE = ramp([0, '#000000'], [0.45, '#140e08'], [0.7, '#806450'], [0.88, '#e8dccc'], [1, '#fffcf4']);
/** Fire bloom: rolling flame that cools to dull red and grey-brown soot (no near-black). */
const BLOOM = ramp([0, '#4a3a32'], [0.2, '#5e3a2a'], [0.38, '#9a4a22'], [0.55, '#d4782e'], [0.72, '#f6b45a'], [0.88, '#ffe2a8'], [1, '#fff6e0']);
const MATTER: El[] = ['ice', 'poison', 'water', 'wind'];

const INTRO = 0.15;
const LOOP_END = 2.15;
const END = 3.3;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Jet speed (m/s) and tongue life: fast and short, the jet reaches about JET x LIFE. */
const JET = 4.4;
const LIFE = 0.35;

type Layer = Omit<Emitter, 'colorOverLifetime'> & { looks: Partial<Record<El, Gradient>> };
const flow = (o: Partial<Layer>) => ({
  phase: 'loop' as const, ...at, loop: true, bursts: [], shape: { type: 'sphere' as const, radius: 0.02 }, ...o,
});
/** A stream tongue: stretched along its flight with no extra stretch, so its quad is square and the clip keeps its
 * own proportions (a stream about three times longer than thick). */
const tongue = (material: string, order?: number) => ({
  mode: 'stretched' as const, stretch: 0, texture: STREAM, blend: 'alpha' as const, intensity: 1, material, ...(order ? { order } : {}),
});

// Alpha of the atlas layers per element (white tint; wind is an almost clear air jet).
const A: Record<El, number> = { fire: 1, ice: 0.95, poison: 0.95, water: 0.95, wind: 0.8 };
const only = (els: El[], gr: (el: El) => Gradient): Partial<Record<El, Gradient>> => Object.fromEntries(els.map((el) => [el, gr(el)]));

const emitters: Layer[] = [
  {
    // Soot (fire, spawned where the jet dies): grey-brown smoke rolling up and back off the reach. The smoke atlas
    // plays once and ends in its own fade.
    sub: true, id: 'residue', ...at, loop: false, rate: 0, maxParticles: 24, bursts: [{ time: 0, count: 1 }],
    lifetime: [1.9, 2.2], speed: [0.05, 0.15], size: [0.5, 0.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 },
    velocity: [-0.05, 0.32, 0], sizeOverLifetime: [[0, 0.6], [0.5, 1.05], [1, 1.3]], textureSheet: ONCE,
    looks: { fire: w([0, 0], [0.2, 0.62], [0.7, 0.42], [1, 0]) },
    render: { mode: 'billboard', texture: SMOKE, blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
  },
  {
    // Fire bloom (spawned where the jet dies): the jet opening up into a rolling fire plume, drawn out along the
    // flow, that cools to dull red and soot.
    sub: true, id: 'bloom_fire', ...at, loop: false, rate: 0, maxParticles: 30, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.55, 0.7], speed: [0.2, 0.5], size: [0.55, 0.68], rotation: [0, 360], shape: { type: 'cone', angle: 25, radius: 0.04 },
    velocity: [0.45, 0.18, 0], sizeOverLifetime: [[0, 0.55], [0.35, 1], [1, 1.2]], textureSheet: ONCE,
    looks: { fire: w([0, 0], [0.08, 0.7], [0.6, 0.55], [1, 0]) },
    render: { mode: 'stretched', stretch: 0.45, texture: BURST, blend: 'alpha', intensity: 1, material: 'bloom' },
  },
  ...MATTER.map((el): Layer => ({
    // Mist bloom (spawned where the jet dies): frost vapour, toxic mist, spray or dust opening up at the reach: wide,
    // slow stream tongues fanned out along the flow (same atlas and ramp as the element's jet, one batch).
    sub: true, id: `bloom_${el}`, ...at, loop: false, rate: 0, maxParticles: 30, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.4, 0.5], speed: [0.2, 0.4], size: [0.8, 0.9], shape: { type: 'cone', angle: 30, radius: 0.04 },
    velocity: [0.6, -0.04, 0], sizeOverLifetime: [[0, 0.7], [0.5, 1], [1, 1.2]], textureSheet: STREAM_SHEET,
    looks: { [el]: w([0, 0], [0.15, 0.55 * A[el]], [0.55, 0.4 * A[el]], [1, 0]) },
    render: tongue(`body_${el}`),
  })),
  ...ELS.map((el): Layer => ({
    // Jet body: stream tongues that leave the nozzle small and swell as they fly, so the jet stays tight and opens
    // only at the reach. Each element has its own copy, for its own ramp.
    ...flow({}), id: `jet_${el}`, maxParticles: 30, rate: 44, bursts: [{ time: 0, count: 4 }],
    lifetime: [LIFE - 0.03, LIFE + 0.03], speed: [0, 0.3], size: [1.1, 1.2], velocity: [JET, 0, 0],
    sizeOverLifetime: [[0, 0.22], [0.4, 0.6], [0.8, 0.95], [1, 1.1]], textureSheet: STREAM_SHEET,
    looks: { [el]: w([0, 0], [0.1, A[el]], [0.7, 0.9 * A[el]], [1, 0]) },
    render: tongue(`body_${el}`),
  })),
  {
    // Hot core: short, young tongues added in the first third of the jet: the brightest value, cooling into the body.
    ...flow({}), id: 'core', maxParticles: 16, rate: 44, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.16, 0.2], speed: [0, 0.12], size: [0.5, 0.56], velocity: [JET * 1.05, 0, 0],
    sizeOverLifetime: [[0, 0.35], [0.5, 0.75], [1, 1]], textureSheet: STREAM_SHEET,
    looks: only(ELS, (el) => w([0, 0], [0.12, (el === 'wind' ? 0.5 : 0.85) * A[el]], [0.6, 0.6 * A[el]], [1, 0])),
    render: { ...tongue('core', 1), blend: 'additive' as const, intensity: 1.3 },
  },
];

emitters.push(
  {
    // Carrier: an unseen slug riding the jet; where it dies (the reach) it spawns the bloom and the residue.
    ...flow({}), id: 'carrier', maxParticles: 10, rate: 11, bursts: [], lifetime: [LIFE - 0.02, LIFE + 0.04], speed: [0, 0.4],
    size: 0.05, velocity: [JET * 0.98, 0.05, 0], looks: {},
    subEmitters: ['bloom_fire', ...MATTER.map((el) => `bloom_${el}`), 'residue'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    // Streak texture: it batches with the drops (it draws nothing anyway).
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Heat haze (fire): one long subtle refraction quad over the jet.
    id: 'haze', phase: 'loop', ...at, loop: true, maxParticles: 3, rate: 1.5, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.4, speed: 0, size: 1.6, shape: { type: 'point' }, velocity: [0.9, 0.05, 0],
    looks: { fire: g([0, '#ffffff', 0], [0.3, '#ffffff', 0.8], [0.7, '#ffffff', 0.6], [1, '#ffffff', 0]) },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Gusts (wind): tight, fast air streaks along the jet that fan out a little at the reach.
    ...flow({}), id: 'gusts', maxParticles: 36, rate: 70,
    lifetime: [0.3, 0.36], speed: [0.2, 0.5], size: [0.03, 0.045], velocity: [JET * 1.05, 0, 0],
    noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.6, octaves: 1 },
    looks: { wind: g([0, '#cdf1ee', 0], [0.1, '#8fd3d4', 0.9], [0.5, '#4a8f94', 0.9], [0.85, '#2e5e62', 0.7], [1, '#2e5e62', 0]) },
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Drops: burning fuel, ice crystals, acid droplets, spray droplets or grit falling out of the jet near the reach,
    // arcing down and bouncing once on the ground.
    ...flow({}), id: 'drops', maxParticles: 50, rate: 46,
    lifetime: [0.55, 0.75], speed: [0.4, 0.9], size: [0.026, 0.042], velocity: [JET * 0.5, 0.35, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.6 },
    looks: {
      fire: g([0, '#ffe0a0', 1], [0.3, '#f2a040', 1], [0.7, '#d2501a', 0.9], [1, '#6a1c0a', 0]),
      ice: g([0, '#f2fcff', 1], [0.3, '#b5ebf7', 1], [0.8, '#2a6f9c', 0.95], [1, '#2a6f9c', 0]),
      poison: g([0, '#d2f060', 1], [0.3, '#8cd41f', 1], [0.8, '#3f7a14', 0.95], [1, '#3f7a14', 0]),
      water: g([0, '#eefaff', 1], [0.25, '#a8dcf8', 1], [0.7, '#2f8fe6', 0.95], [1, '#1650b0', 0]),
      wind: g([0, '#8a7a56', 1], [0.5, '#6a5e40', 1], [0.85, '#4a4630', 0.9], [1, '#4a4630', 0]),
    },
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the valve opens with a spit of fuel, crystals, droplets or grit before the jet settles.
    id: 'spit', phase: 'intro', ...at, loop: false, rate: 0, maxParticles: 14, bursts: [{ time: 0, count: 12 }],
    lifetime: [0.3, 0.45], speed: [0.4, 1.2], size: [0.025, 0.04], shape: { type: 'cone', angle: 14, radius: 0.02 },
    velocity: [JET * 0.7, 0.2, 0], gravity: 6,
    looks: {
      fire: g([0, '#fff2c8', 1], [0.4, '#ffb23a', 1], [1, '#a3200c', 0]),
      ice: g([0, '#f2fcff', 1], [0.5, '#5ec4e6', 1], [1, '#2a6f9c', 0]),
      poison: g([0, '#fafde0', 1], [0.5, '#8cd41f', 1], [1, '#3f7a14', 0]),
      water: g([0, '#eefaff', 1], [0.5, '#2f8fe6', 1], [1, '#1650b0', 0]),
      wind: g([0, '#c8bca0', 1], [0.5, '#7a6a40', 1], [1, '#4a4628', 0]),
    },
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Embers (fire): sparks thrown out of the bloom, riding the heat up and cooling.
    ...flow({}), id: 'embers', maxParticles: 30, rate: 26,
    lifetime: [0.5, 0.7], speed: [0.5, 1.1], size: [0.02, 0.035], velocity: [JET * 0.35, 0.5, 0], gravity: -0.8,
    noise: { strength: 0.9, frequency: 2, scrollSpeed: 1, octaves: 2 },
    looks: { fire: g([0, '#fff2c8', 0], [0.08, '#fff2c8', 1], [0.35, '#ffb23a', 1], [0.75, '#d2501a', 0.85], [1, '#6a1c0a', 0]) },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
);

const gradientsFor = (el: El): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, e.looks[el] ?? HIDDEN]));
const ELEMENTS = Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }]));

/** Atlas material: the clip's brightness picks the ramp; soft edges against geometry. */
const clip = (gr: Gradient | 'element', soft = 0.3): MaterialStack => ({
  nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: gr }, { node: 'soft', distance: soft }],
});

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
    // The stream: the clip's brightness picks the element's ramp (dark edge, body, hot core).
    ...Object.fromEntries(ELS.map((el) => [`body_${el}`, clip(BODY[el], 0.2)])),
    core: clip(CORE, 0.2),
    bloom: clip(BLOOM, 0.4),
    soot: clip(SOOT, 0.4),
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0.6, 0.3], source: 'noise' }] },
  },
  emitters: emitters.map(({ looks, ...e }) => ({ ...e, colorOverLifetime: looks.fire ?? HIDDEN }) as Emitter),
  lights: [
    { id: 'ignite', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 1.2]], range: 2.4 },
    { id: 'jet', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1.2], [0.15, 1.0], [0.3, 1.3], [0.5, 1.05], [0.7, 1.35], [0.85, 1.1], [1, 1.2]], range: 2.4 },
    { id: 'cutoff', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.2], [0.3, 0.4], [1, 0]], range: 2.4 },
  ],
});
