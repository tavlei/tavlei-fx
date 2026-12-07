// cone/spray, realistic (fire, ice, poison, water, wind; damage): a pressurised spray from the caster that fills a
// wedge in front of it; its width is the reach. The read is a cone of streaks: a hot nozzle jet (the brightest
// value, additive over an element-coloured alpha jet so it also reads on light ground), a gas body of long soft
// velocity-stretched wisps that fan out and darken downstream (fire runs blackbody: white-yellow, orange, dull red,
// soot), a dense jet of tapered velocity-stretched streaks in a dark and a bright band, heavy drops that fall out of the
// stream and bounce once (water, poison, ice), and a faint residue smoke past the wedge (procedural plume clip
// textures/procedural/smoke_plume.png, played once per puff, kept white; its material maps the puff's brightness onto the dark end
// of the element ramp). Heat haze for fire. Timing: a short gather at the nozzle (anticipation), a peak burst as the
// jet opens, the held stream at an even density, then the stream thins, the last streaks fly on and the residue fades.
// Forward is local +X (aimed at `to`). Every flavour layer is shared by all elements and shown only where it belongs
// (zero alpha elsewhere). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};
/** Anticipation (nozzle gathers), then the peak burst opens the loop. */
const INTRO = 0.2;
const PEAK = 0.15;
const LOOP_END = 2.25;
const END = 3.6;
/** Forward speed (m/s) and the spread speed that sets the wedge's half-angle (about atan(SPREAD / FWD)). */
const FWD = 3.0;
const SPREAD = 1.1;

type G = Record<string, Gradient>;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const off = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, a: 0 }));
const pick = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : off(gr));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));

const look = (el: string): G => {
  const p = RAMPS[el]!;
  const fire = el === 'fire';
  const residue = w([[0, 0], [0.2, 0.42], [0.5, 0.3], [0.8, 0.08], [1, 0]]);
  const out: G = {
    // Residue smoke: white; dimmed vertex colour makes its material pick the dark end of the element ramp.
    smoke: residue,
    // Gas body: long soft velocity-stretched wisps that fan out into the wedge. Fire runs blackbody (white-yellow at
    // the nozzle, orange, dull red, soot at the far end); other elements run light to dark along their ramp.
    body: g(fire
      ? [[0, '#fff2c8', 0], [0.06, '#ffd27a', 0.75], [0.25, '#f07a1e', 0.7], [0.55, '#a3300e', 0.5], [0.8, '#3a1a10', 0.3], [1, '#1c1210', 0]]
      : [[0, p[4], 0], [0.06, p[3], 0.7], [0.35, p[2], 0.6], [0.7, p[1], 0.4], [1, p[0], 0]]),
    // Streaks: a dark band (reads on light ground) and a bright band on top.
    streaks_dark: g(fire
      ? [[0, '#a3200c', 0], [0.06, '#c8401a', 1], [0.5, '#7a1a0c', 0.85], [1, '#3a0a08', 0]]
      : [[0, p[1], 0], [0.06, p[1], 1], [0.6, p[0], 0.85], [1, p[0], 0]]),
    streaks: g(fire
      ? [[0, p[4], 0], [0.05, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8], [1, p[1], 0]]
      : [[0, p[4], 0], [0.05, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]]),
    // Heavy drops / chips that fall out of the stream.
    drops: pick(el, ['water', 'poison', 'ice'], g([[0, p[3], 0], [0.08, p[2], 1], [0.7, p[1], 1], [1, p[1], 0]])),
    // Nozzle jet, alpha: element colour, dense at the caster, so the jet holds its shape on light ground.
    jet: g([[0, p[3], 0], [0.08, p[3], 0.9], [0.4, p[2], 0.6], [1, p[1], 0]]),
    // Nozzle core, additive: the brightest value, right at the caster.
    core: g([[0, p[4], 0], [0.06, p[4], 1], [0.35, p[3], 0.6], [1, p[2], 0]]),
    // Heat haze (fire only): refraction strength scales with alpha.
    haze: pick(el, ['fire'], w([[0, 0], [0.3, 0.6], [1, 0]])),
  };
  for (const k of Object.keys(out)) for (const s of ['in', 'out']) out[`${k}_${s}`] = out[k]!;
  return out;
};
const ELEMENTS = Object.fromEntries(Object.keys(RAMPS).map((k) => [k, look(k)]));
const BASE = ELEMENTS.fire!;

/** Procedural volumetric plume (tools/textures/procedural/burst_atlases.py): soft billowing lobes lit from above,
 * thinning out; one 8 x 8 one-shot clip per particle, white (the material's luma ramp gives the hue). */
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
const TURB = { strength: 0.9, frequency: 1.1, scrollSpeed: 1.2, octaves: 2 as const };

type E = Omit<Emitter, 'colorOverLifetime'>;
/** Loop layers; each gets an intro copy and an outro copy (the stream stops, the last particles fly on). */
const loop: E[] = [
  {
    // Residue smoke: puffs that roll out past the wedge, widen, rise a little and linger. Intensity below 1 dims the
    // white so the luma ramp lands on the element's dark stops (soot, deep blue, dark green).
    id: 'smoke', ...at, loop: true, maxParticles: 40, rate: 12, bursts: [],
    lifetime: [1.0, 1.3], speed: [SPREAD * 0.2, SPREAD * 0.35], size: [0.8, 0.95], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [FWD * 0.32, 0.18, 0], noise: { ...TURB, strength: 0.3 },
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.25]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1, startFrame: 0 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 0.38, material: 'body', order: -2 },
  },
  {
    // Gas body: many long soft wisps stretched along their velocity, thin at the nozzle, widening downstream.
    id: 'body', ...at, loop: true, maxParticles: 160, rate: 190, bursts: [],
    lifetime: [0.5, 0.65], speed: [SPREAD * 0.35, SPREAD * 0.8], size: [0.09, 0.13],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [FWD * 1.0, 0.05, 0], noise: { ...TURB, strength: 0.35 },
    sizeOverLifetime: [[0, 0.4], [0.4, 1.4], [1, 2.6]],
    render: { mode: 'stretched', stretch: 0.11, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Streaks, dark band: the jet's body, long and tapered, varied length.
    id: 'streaks_dark', ...at, loop: true, maxParticles: 200, rate: 300, bursts: [],
    lifetime: [0.4, 0.5], speed: [SPREAD * 0.2, SPREAD * 0.9], size: [0.07, 0.1],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [FWD * 1.1, 0, 0], gravity: 0.8, noise: { ...TURB, strength: 0.3 },
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Streaks, bright band: embers / chips / droplets / gas specks / wind lines, drawn over the dark band.
    id: 'streaks', ...at, loop: true, maxParticles: 260, rate: 420, bursts: [],
    lifetime: [0.35, 0.46], speed: [SPREAD * 0.1, SPREAD * 0.9], size: [0.035, 0.06],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [FWD * 1.15, 0, 0], gravity: 0.8, noise: { ...TURB, strength: 0.3 },
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'additive', intensity: 1.7 },
  },
  {
    // Heavy drops: fall out of the stream in arcs, hit the ground, bounce once and die (water, poison, ice).
    id: 'drops', ...at, loop: true, maxParticles: 60, rate: 34, bursts: [],
    lifetime: [0.6, 0.75], speed: [SPREAD * 0.3, SPREAD * 0.6], size: [0.06, 0.09],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [FWD * 0.6, 0.5, 0], gravity: 4.5,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0.4 },
    sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Nozzle jet, alpha: a tight element-coloured stream that opens into the wedge.
    id: 'jet', ...at, loop: true, maxParticles: 70, rate: 150, bursts: [],
    lifetime: [0.2, 0.28], speed: [SPREAD * 0.05, SPREAD * 0.2], size: [0.1, 0.13],
    shape: { type: 'point' }, velocity: [FWD * 1.2, 0, 0], noise: { ...TURB, strength: 0.2 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 2.2]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Nozzle core, additive: the hottest value sits at the caster and tapers out (no round orb).
    id: 'core', ...at, loop: true, maxParticles: 60, rate: 170, bursts: [],
    lifetime: [0.15, 0.2], speed: [SPREAD * 0.05, SPREAD * 0.15], size: [0.09, 0.12],
    shape: { type: 'point' }, velocity: [FWD * 1.2, 0, 0], noise: { ...TURB, strength: 0.15 },
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
  },
  {
    // Heat haze (fire): a few large soft quads that bend the scene behind the flame.
    id: 'haze', ...at, loop: true, maxParticles: 8, rate: 6, bursts: [],
    lifetime: [0.8, 1], speed: [0.2, 0.4], size: [1.3, 1.6],
    shape: { type: 'point' }, velocity: [FWD * 0.4, 0.3, 0],
    sizeOverLifetime: [[0, 0.5], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze' },
  },
];

/** The nozzle gathers before the jet opens: the hot core alone, small and growing (anticipation). */
const GATHER = new Set(['core', 'jet']);
const intro = (e: E): E => GATHER.has(e.id)
  ? { ...e, id: `${e.id}_in`, phase: 'intro', rate: e.rate * 0.35, speed: [0, 0.15], velocity: [FWD * 0.25, 0, 0],
      sizeOverLifetime: [[0, 0.3], [1, 1.3]], bursts: [] }
  // Everything else waits, then opens with a peak burst a little bigger and faster than the held stream.
  : { ...e, id: `${e.id}_in`, phase: 'intro', rate: 0, maxParticles: e.maxParticles + Math.round(e.rate * 0.25),
      velocity: e.velocity ? [e.velocity[0] * 1.05, e.velocity[1], e.velocity[2]] : undefined,
      bursts: [{ time: PEAK, count: Math.max(1, Math.round(e.rate * 0.22)) }] };

const emitters: E[] = loop.flatMap((e) => [
  intro(e),
  { ...e, phase: 'loop' as const },
  { ...e, id: `${e.id}_out`, phase: 'outro' as const, loop: false, rate: e.rate * 0.4, bursts: [] },
]);

export default defineEffect({
  id: 'cone/spray',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 2,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  materials: {
    // Body: the puff's brightness picks the element ramp (shadowed side dark, lit side bright).
    body: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: 'element' }, { node: 'soft', distance: 0.3 }] },
    haze: { nodes: [{ node: 'refraction', strength: 0.012, scale: 3, scroll: [0.4, 0.8], source: 'noise' }] },
  },
  emitters: emitters.map((e) => {
    const out = { ...e, colorOverLifetime: BASE[e.id]! } as Emitter;
    if (out.velocity === undefined) delete out.velocity;
    return out;
  }),
});
