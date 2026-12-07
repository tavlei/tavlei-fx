// cone/spray, realistic (fire, ice, poison, water, wind; damage): a pressurised spray from the caster that fills a
// wedge in front of it; its width is the reach. Value structure, front to back: a hot nozzle jet (the brightest value,
// additive over an element-coloured alpha jet so it also reads on light ground), an element-coloured body of generated
// puffs (Kandinsky 6 Lite clip textures/flipbooks/k6lite/smoke_puff_s21.png, kept white; its material maps the puff's
// brightness onto the element ramp, so the body carries the hue and a lit value range; fire uses the generated flame
// loop fire_torch_a_s702 on its side instead), a dense jet of velocity-stretched streaks in a dark and a bright band,
// heavy drops that fall out of the stream and bounce once (water, poison, ice), and a darker residue smoke that rolls
// out past the body and lingers (one white layer per tone group, coloured by its material: soot, cold vapour, green
// gas, dust). Heat haze for fire. Timing: a short gather at the nozzle (anticipation), a peak burst as the jet opens,
// the held stream, then the stream stops, the last streaks fly on and the residue thins. Forward is local +X (aimed at
// `to`). Every flavour layer is shared by all elements and shown only where it belongs (zero alpha elsewhere). Numbers
// are art, tuned by eye on the renders; none is a target.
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
  const residue = w([[0, 0], [0.15, 0.75], [0.45, 0.55], [0.72, 0.12], [0.8, 0]]);
  const out: G = {
    // Residue smoke: white; dimmed vertex colour makes its material pick the dark end of the element ramp.
    smoke: residue,
    // Element body (not fire): white, its material maps the puff's brightness onto the element ramp.
    body: fire ? off(w([[0, 0], [1, 0]])) : w([[0, 0], [0.08, 0.95], [0.45, 0.85], [0.68, 0.3], [0.78, 0]]),
    // Flame core (fire only): the clip keeps its own blackbody colour.
    flame: pick(el, ['fire'], w([[0, 0], [0.08, 0.9], [0.6, 0.75], [1, 0]])),
    // Streaks: a dark band (reads on light ground) and a bright band on top.
    streaks_dark: g([[0, p[1], 0], [0.08, p[1], 1], [0.7, p[0], 0.85], [1, p[0], 0]]),
    streaks: g(fire
      ? [[0, p[4], 0], [0.06, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8], [1, p[1], 0]]
      : [[0, p[4], 0], [0.06, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]]),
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

const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
const TURB = { strength: 0.9, frequency: 1.1, scrollSpeed: 1.2, octaves: 2 as const };

type E = Omit<Emitter, 'colorOverLifetime'>;
/** Loop layers; each gets an intro copy and an outro copy (a short tail, then stop). */
const loop: E[] = [
  {
    // Residue smoke: big slow puffs that roll out past the body, widen, rise a little and linger. Intensity below 1
    // dims the white so the luma ramp lands on the element's dark stops (soot, deep blue, dark green).
    id: 'smoke', ...at, loop: true, maxParticles: 50, rate: 22, bursts: [],
    lifetime: [1.1, 1.4], speed: [SPREAD * 0.3, SPREAD * 0.45], size: [0.45, 0.56], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [FWD * 0.3, 0.22, 0], noise: { ...TURB, strength: 0.35 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1.1], [1, 1.5]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 0.42, material: 'body' },
  },
  {
    // Element body: puffs leave the nozzle fast, widen into the wedge and slow (not fire: the flame does it).
    id: 'body', ...at, loop: true, maxParticles: 70, rate: 64, bursts: [],
    lifetime: [0.6, 0.75], speed: [SPREAD * 0.45, SPREAD * 0.7], size: [0.42, 0.52], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [FWD * 0.85, 0.05, 0], noise: { ...TURB, strength: 0.4 },
    sizeOverLifetime: [[0, 0.25], [0.4, 0.9], [1, 1.5]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'body' },
  },
  {
    // Flame core (fire): the flame loop laid on its side, tongues forward, a few overlapping along the stream.
    id: 'flame', ...at, loop: true, maxParticles: 60, rate: 70, bursts: [],
    lifetime: [0.42, 0.52], speed: [SPREAD * 0.3, SPREAD * 0.6], size: [0.5, 0.62], rotation: [-100, -80],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [FWD * 0.85, 0.1, 0], noise: { ...TURB, strength: 0.35 },
    sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [1, 1.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 28.981, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.25 },
  },
  {
    // Streaks, dark band: the jet's body, velocity-stretched, varied length.
    id: 'streaks_dark', ...at, loop: true, maxParticles: 130, rate: 170, bursts: [],
    lifetime: [0.36, 0.48], speed: [SPREAD * 0.3, SPREAD], size: [0.11, 0.15],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [FWD * 1.05, 0, 0], gravity: 1.2, noise: { ...TURB, strength: 0.5 },
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Streaks, bright band: embers / chips / droplets / gas specks / wind lines, drawn over the dark band.
    id: 'streaks', ...at, loop: true, maxParticles: 170, rate: 220, bursts: [],
    lifetime: [0.32, 0.46], speed: [SPREAD * 0.2, SPREAD * 1.05], size: [0.07, 0.11],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [FWD * 1.15, 0, 0], gravity: 1.2, noise: { ...TURB, strength: 0.5 },
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.055, texture: 'spark', blend: 'additive', intensity: 1.6 },
  },
  {
    // Heavy drops: fall out of the stream in arcs, hit the ground, bounce once and die (water, poison, ice).
    id: 'drops', ...at, loop: true, maxParticles: 60, rate: 34, bursts: [],
    lifetime: [0.7, 0.9], speed: [SPREAD * 0.3, SPREAD * 0.8], size: [0.08, 0.12],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [FWD * 0.75, 0.5, 0], gravity: 4.5,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0.4 },
    sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Nozzle jet, alpha: a tight element-coloured stream that opens into the wedge.
    id: 'jet', ...at, loop: true, maxParticles: 70, rate: 150, bursts: [],
    lifetime: [0.24, 0.32], speed: [SPREAD * 0.1, SPREAD * 0.3], size: [0.14, 0.18],
    shape: { type: 'point' }, velocity: [FWD * 1.1, 0, 0], noise: { ...TURB, strength: 0.25 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 2.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Nozzle core, additive: the hottest value sits at the caster and tapers out (no round orb).
    id: 'core', ...at, loop: true, maxParticles: 60, rate: 170, bursts: [],
    lifetime: [0.18, 0.24], speed: [SPREAD * 0.1, SPREAD * 0.25], size: [0.14, 0.18],
    shape: { type: 'point' }, velocity: [FWD * 1.1, 0, 0], noise: { ...TURB, strength: 0.2 },
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.8]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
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
  { ...e, id: `${e.id}_out`, phase: 'outro' as const, loop: false, rate: e.rate * 0.15, bursts: [] },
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
